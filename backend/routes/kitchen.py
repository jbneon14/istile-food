from datetime import datetime
from flask import Blueprint, request, jsonify
from models import db, Order, OrderHistory, Loan
from auth import role_required, current_user

kitchen_bp = Blueprint("kitchen", __name__, url_prefix="/api/kitchen")


@kitchen_bp.route("/orders", methods=["GET"])
@role_required("cook", "manager")
def kitchen_orders():
    orders = Order.query.filter(Order.status.in_(["Nouvelle", "En préparation"])) \
        .order_by(Order.created_at.asc()).all()
    return jsonify([o.to_dict() for o in orders])


@kitchen_bp.route("/orders/<int:order_id>/status", methods=["PATCH"])
@role_required("cook", "manager")
def kitchen_update_status(order_id):
    order = Order.query.get_or_404(order_id)
    new_status = (request.get_json() or {}).get("status")
    transitions = {"Nouvelle": "En préparation", "En préparation": "Prête"}
    if new_status != transitions.get(order.status):
        return jsonify({"error": f"Transition invalide : {order.status} → {new_status}"}), 400

    actor = current_user()
    old = order.status
    order.status = new_status
    db.session.add(OrderHistory(order_id=order.id, event="KITCHEN_STATUS",
                                old_status=old, new_status=new_status,
                                actor=f"{actor.first_name} {actor.last_name}"))
    db.session.commit()
    return jsonify(order.to_dict())


@kitchen_bp.route("/loans", methods=["GET"])
@role_required("cook", "manager")
def kitchen_loans():
    loans = Loan.query.filter_by(status="En cours").order_by(Loan.created_at.asc()).all()
    return jsonify([l.to_dict() for l in loans])


@kitchen_bp.route("/loans/<int:loan_id>/settle", methods=["PATCH"])
@role_required("cook", "manager")
def settle_loan(loan_id):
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
            return jsonify({"error": "Montant invalide (dépasse le restant dû)"}), 400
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
                db.session.add(OrderHistory(
                    order_id=order.id, event="LOAN_SETTLED",
                    old_status="Emprunt en cours", new_status="Payé",
                    actor=f"{actor.first_name} {actor.last_name}",
                    note=f"Emprunt #{loan.id} soldé",
                ))

    db.session.commit()
    return jsonify(loan.to_dict())