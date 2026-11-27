from datetime import datetime
from flask import Blueprint, request, jsonify
from sqlalchemy import func
from models import db, Category, Product, Order, OrderHistory, Loan, User
from auth import role_required, current_user

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


def _log(order, event, actor, old=None, new=None, note=None):
    db.session.add(OrderHistory(order_id=order.id, event=event,
                                old_status=old, new_status=new,
                                actor=actor, note=note))


# ===================== STATS =====================
@admin_bp.route("/stats", methods=["GET"])
@role_required("manager")
def dashboard_stats():
    now = datetime.utcnow()
    today_start = datetime(now.year, now.month, now.day)

    orders_today = Order.query.filter(Order.created_at >= today_start).all()
    orders_all = Order.query.all()

    revenue_today = db.session.query(func.coalesce(func.sum(Order.payment_amount), 0)) \
        .filter(Order.payment_status == "Payé", Order.created_at >= today_start).scalar()
    revenue_total = db.session.query(func.coalesce(func.sum(Order.payment_amount), 0)) \
        .filter(Order.payment_status == "Payé").scalar()

    plats_today = sum(1 for o in orders_today if o.status in ("Prête", "Terminée"))
    plats_total = sum(1 for o in orders_all if o.status in ("Prête", "Terminée"))

    statuses = ["Nouvelle", "En préparation", "Prête", "Terminée", "Annulée"]
    by_status = {s: sum(1 for o in orders_today if o.status == s) for s in statuses}

    pending_payments = Order.query.filter(
        Order.payment_status.in_(["À payer", "En attente de vérification"])
    ).count()

    loans_active = Loan.query.filter_by(status="En cours").all()
    loans_total = sum(l.remaining for l in loans_active)

    return jsonify({
        "today": {
            "orders": len(orders_today),
            "revenue": int(revenue_today or 0),
            "plats": plats_today,
            "byStatus": by_status,
        },
        "all": {
            "orders": len(orders_all),
            "revenue": int(revenue_total or 0),
            "plats": plats_total,
        },
        "pendingPayments": pending_payments,
        "loans": {
            "active": len(loans_active),
            "totalDue": loans_total,
        },
    })


# ===================== COMMANDES =====================
@admin_bp.route("/orders", methods=["GET"])
@role_required("manager")
def admin_orders():
    q = (request.args.get("q") or "").strip().lower()
    status = request.args.get("status")
    query = Order.query.order_by(Order.created_at.asc())
    if status and status != "all":
        query = query.filter_by(status=status)
    orders = query.all()
    if q:
        orders = [o for o in orders if q in o.number.lower()
                  or q in f"{o.customer_first_name} {o.customer_last_name}".lower()
                  or q in o.customer_phone.lower()]
    return jsonify([o.to_dict() for o in orders])


@admin_bp.route("/orders/<int:order_id>/status", methods=["PATCH"])
@role_required("manager")
def update_status(order_id):
    order = Order.query.get_or_404(order_id)
    new = (request.get_json() or {}).get("status")
    if new not in {"Nouvelle", "En préparation", "Prête", "Terminée", "Annulée"}:
        return jsonify({"error": "Statut invalide"}), 400
    if new == "Terminée" and order.payment_status not in ("Payé", "Remboursé"):
        return jsonify({"error": "Le paiement doit être confirmé avant la clôture"}), 400
    actor = current_user()
    old = order.status
    order.status = new
    _log(order, "STATUS_CHANGED", f"{actor.first_name} {actor.last_name}", old, new)
    db.session.commit()
    return jsonify(order.to_dict())


@admin_bp.route("/orders/<int:order_id>/payment", methods=["PATCH"])
@role_required("manager")
def update_payment(order_id):
    order = Order.query.get_or_404(order_id)
    data = request.get_json() or {}
    ps, ref, amount = data.get("paymentStatus"), data.get("reference"), data.get("amount")
    if ps not in {"À payer", "En attente de vérification", "Payé", "Échec / rejeté", "Remboursé"}:
        return jsonify({"error": "Statut paiement invalide"}), 400

    if order.payment_method == "Cash" and ps == "Payé":
        if amount is None or int(amount) != order.total:
            return jsonify({"error": "Montant encaissé incorrect"}), 400
        order.payment_amount = int(amount)

    if order.payment_method in ("OM", "MTN") and ps == "Payé":
        if not ref:
            return jsonify({"error": "Référence requise"}), 400
        dup = Order.query.filter(Order.id != order.id,
                                 Order.payment_reference == ref,
                                 Order.payment_status == "Payé").first()
        if dup:
            return jsonify({"error": "Référence déjà utilisée"}), 409
        order.payment_reference = ref
        order.payment_amount = order.total

    old = order.payment_status
    order.payment_status = ps
    actor = current_user()
    _log(order, "PAYMENT_UPDATED", f"{actor.first_name} {actor.last_name}", old, ps, ref)
    db.session.commit()
    return jsonify(order.to_dict())


@admin_bp.route("/orders/<int:order_id>/payment/refund", methods=["PATCH"])
@role_required("manager")
def refund_payment(order_id):
    order = Order.query.get_or_404(order_id)
    data = request.get_json() or {}
    reason = (data.get("reason") or "").strip()
    if not reason:
        return jsonify({"error": "Motif de l'annulation obligatoire"}), 400
    if order.payment_status == "Remboursé":
        return jsonify({"error": "Paiement déjà remboursé"}), 400

    old = order.payment_status
    order.payment_status = "Remboursé" if old == "Payé" else "Échec / rejeté"
    actor = current_user()
    _log(order, "PAYMENT_REFUNDED", f"{actor.first_name} {actor.last_name}",
         old=old, new=order.payment_status, note=reason)
    db.session.commit()
    return jsonify(order.to_dict())


@admin_bp.route("/orders/<int:order_id>/cancel", methods=["PATCH"])
@role_required("manager")
def cancel(order_id):
    order = Order.query.get_or_404(order_id)
    reason = ((request.get_json() or {}).get("reason") or "").strip()
    if not reason:
        return jsonify({"error": "Motif obligatoire"}), 400
    if order.status in ("Terminée", "Annulée"):
        return jsonify({"error": "Commande déjà clôturée"}), 400
    actor = current_user()
    old = order.status
    order.status, order.cancel_reason = "Annulée", reason
    _log(order, "ORDER_CANCELLED", f"{actor.first_name} {actor.last_name}", old, "Annulée", reason)
    db.session.commit()
    return jsonify(order.to_dict())


# ===================== EMPRUNTS =====================
@admin_bp.route("/loans", methods=["GET"])
@role_required("manager")
def admin_loans():
    loans = Loan.query.order_by(Loan.created_at.desc()).all()
    return jsonify([l.to_dict() for l in loans])


@admin_bp.route("/loans/<int:loan_id>/settle", methods=["PATCH"])
@role_required("manager")
def admin_settle_loan(loan_id):
    loan = Loan.query.get_or_404(loan_id)
    if loan.status != "En cours":
        return jsonify({"error": "Emprunt déjà soldé ou annulé"}), 400

    data = request.get_json() or {}
    amount = data.get("amount")

    if amount is not None:
        try:
            amount = int(amount)
        except (TypeError, ValueError):
            return jsonify({"error": "Montant invalide"}), 400
        if amount <= 0 or amount > loan.remaining:
            return jsonify({"error": "Montant invalide"}), 400
        loan.amount_paid = (loan.amount_paid or 0) + amount
    else:
        loan.amount_paid = loan.amount

    if loan.amount_paid >= loan.amount:
        loan.status = "Soldé"
        loan.settled_at = datetime.utcnow()
        if loan.order_id:
            order = Order.query.get(loan.order_id)
            if order and order.payment_status == "Emprunt en cours":
                order.payment_status = "Payé"
                order.payment_amount = loan.amount
                actor = current_user()
                _log(order, "LOAN_SETTLED", f"{actor.first_name} {actor.last_name}",
                     "Emprunt en cours", "Payé", f"Emprunt #{loan.id} soldé")

    db.session.commit()
    return jsonify(loan.to_dict())


# ===================== PRODUITS =====================
@admin_bp.route("/products", methods=["GET"])
@role_required("manager")
def list_products():
    return jsonify([p.to_dict() for p in Product.query.all()])


@admin_bp.route("/products", methods=["POST"])
@role_required("manager")
def create_product():
    data = request.get_json() or {}
    cat = Category.query.get(data.get("categoryId"))
    if not cat:
        return jsonify({"error": "Catégorie invalide"}), 400
    try:
        price = int(data.get("price") or 0)
    except (TypeError, ValueError):
        return jsonify({"error": "Prix invalide"}), 400
    name = (data.get("name") or "").strip()
    if not name or price <= 0:
        return jsonify({"error": "Nom et prix requis"}), 400
    p = Product(category_id=cat.id, name=name, price=price,
                available=bool(data.get("available", True)))
    db.session.add(p)
    db.session.commit()
    return jsonify(p.to_dict()), 201


@admin_bp.route("/products/<int:pid>", methods=["PATCH"])
@role_required("manager")
def update_product(pid):
    p = Product.query.get_or_404(pid)
    data = request.get_json() or {}
    if "name" in data and data["name"].strip():
        p.name = data["name"].strip()
    if "price" in data:
        try:
            p.price = int(data["price"])
        except (TypeError, ValueError):
            return jsonify({"error": "Prix invalide"}), 400
    if "available" in data:
        p.available = bool(data["available"])
    db.session.commit()
    return jsonify(p.to_dict())


@admin_bp.route("/categories", methods=["GET"])
@role_required("manager")
def list_categories():
    return jsonify([{"id": c.id, "name": c.name, "active": c.active}
                    for c in Category.query.order_by(Category.order_index).all()])


# ===================== UTILISATEURS =====================
@admin_bp.route("/users", methods=["GET"])
@role_required("manager")
def list_users():
    users = User.query.order_by(User.role, User.last_name).all()
    return jsonify([u.to_dict() for u in users])


@admin_bp.route("/users", methods=["POST"])
@role_required("manager")
def create_user():
    data = request.get_json() or {}
    required = ["login", "password", "lastName", "firstName", "phone", "role"]
    if not all(data.get(k) for k in required):
        return jsonify({"error": "Tous les champs sont obligatoires."}), 400

    if data["role"] not in ("student", "cook", "manager"):
        return jsonify({"error": "Rôle invalide."}), 400

    login_ = data["login"].strip().lower()
    if User.query.filter_by(login=login_).first():
        return jsonify({"error": "Cet identifiant existe déjà."}), 409

    user = User(
        login=login_,
        last_name=data["lastName"].strip(),
        first_name=data["firstName"].strip(),
        phone=data["phone"].strip(),
        role=data["role"],
        active=True,
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return jsonify(user.to_dict()), 201


@admin_bp.route("/users/<int:user_id>/toggle", methods=["PATCH"])
@role_required("manager")
def toggle_user(user_id):
    user = User.query.get_or_404(user_id)
    if user.login == "neon_jb":
        return jsonify({"error": "Impossible de désactiver le compte admin principal."}), 400
    user.active = not user.active
    db.session.commit()
    return jsonify(user.to_dict())


@admin_bp.route("/users/<int:user_id>/reset-password", methods=["PATCH"])
@role_required("manager")
def reset_user_password(user_id):
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    new_pwd = data.get("newPassword") or ""
    if len(new_pwd) < 8:
        return jsonify({"error": "Minimum 8 caractères."}), 400
    user.set_password(new_pwd)
    db.session.commit()
    return jsonify({"message": f"Mot de passe de {user.login} réinitialisé."})