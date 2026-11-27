import secrets
from flask import Blueprint, request, jsonify
from models import db, Product, Order, OrderItem, OrderHistory, Loan
from auth import role_required, current_user

orders_bp = Blueprint("orders", __name__, url_prefix="/api/orders")


@orders_bp.route("", methods=["POST"])
@role_required("student")
def create_order():
    data = request.get_json() or {}
    items = data.get("items") or []
    if not items:
        return jsonify({"error": "Panier vide"}), 400

    user = current_user()
    ln = (data.get("customerLastName") or user.last_name).strip()
    fn = (data.get("customerFirstName") or user.first_name).strip()
    ph = (data.get("customerPhone") or user.phone).strip()
    if not (ln and fn and ph):
        return jsonify({"error": "Nom, prénom et téléphone obligatoires"}), 400

    pm = data.get("paymentMethod")
    if pm not in ("OM", "MTN", "Cash", "Loan"):
        return jsonify({"error": "Moyen de paiement invalide"}), 400

    order_items, total = [], 0
    for it in items:
        p = Product.query.get(it.get("productId"))
        if not p or not p.available:
            return jsonify({"error": f"Produit indisponible : {it.get('productId')}"}), 400
        qty = int(it.get("quantity") or 0)
        if qty <= 0:
            return jsonify({"error": "Quantité invalide"}), 400
        sub = p.price * qty
        total += sub
        order_items.append({"product_id": p.id, "product_name": p.name,
                            "unit_price": p.price, "quantity": qty, "subtotal": sub})

    number = "IF-" + secrets.token_hex(3).upper()
    while Order.query.filter_by(number=number).first():
        number = "IF-" + secrets.token_hex(3).upper()

    initial_payment_status = "Emprunt en cours" if pm == "Loan" else "À payer"

    order = Order(number=number, user_id=user.id,
                  customer_last_name=ln, customer_first_name=fn,
                  customer_phone=ph, total=total, status="Nouvelle",
                  payment_method=pm, payment_status=initial_payment_status)
    db.session.add(order)
    db.session.flush()

    for oi in order_items:
        db.session.add(OrderItem(order_id=order.id, **oi))

    if pm == "Loan":
        db.session.add(Loan(
            user_id=user.id,
            order_id=order.id,
            amount=total,
            status="En cours",
            note=f"Emprunt sur commande {order.number}",
        ))

    db.session.add(OrderHistory(order_id=order.id, event="ORDER_CREATED",
                                new_status="Nouvelle",
                                actor=f"{user.first_name} {user.last_name}"))
    db.session.commit()
    return jsonify(order.to_dict()), 201


@orders_bp.route("/mine", methods=["GET"])
@role_required("student")
def my_orders():
    user = current_user()
    orders = Order.query.filter_by(user_id=user.id).order_by(Order.created_at.desc()).all()
    return jsonify([o.to_dict() for o in orders])


@orders_bp.route("/<int:order_id>/convert-to-loan", methods=["PATCH"])
@role_required("student")
def convert_to_loan(order_id):
    order = Order.query.get_or_404(order_id)
    user = current_user()

    if order.user_id != user.id:
        return jsonify({"error": "Commande introuvable"}), 404
    if order.payment_status in ("Payé", "Remboursé"):
        return jsonify({"error": "Cette commande est déjà réglée"}), 400
    if order.payment_status == "Emprunt en cours":
        return jsonify({"error": "Cette commande est déjà un emprunt"}), 400

    data = request.get_json() or {}
    note = (data.get("note") or "").strip()

    order.payment_method = "Loan"
    order.payment_status = "Emprunt en cours"

    loan = Loan(
        user_id=user.id,
        order_id=order.id,
        amount=order.total,
        status="En cours",
        note=note or f"Emprunt sur commande {order.number}",
    )
    db.session.add(loan)

    db.session.add(OrderHistory(
        order_id=order.id, event="CONVERTED_TO_LOAN",
        old_status="À payer", new_status="Emprunt en cours",
        actor=f"{user.first_name} {user.last_name}",
        note=note or f"Emprunt sur commande {order.number}",
    ))
    db.session.commit()
    return jsonify(order.to_dict()), 200