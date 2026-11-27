from flask import Blueprint, jsonify
from models import Loan
from auth import role_required, current_user

loans_bp = Blueprint("student_loans", __name__, url_prefix="/api/loans")


@loans_bp.route("/mine", methods=["GET"])
@role_required("student")
def my_loans():
    user = current_user()
    loans = Loan.query.filter_by(user_id=user.id).order_by(Loan.created_at.desc()).all()
    total_due = sum(l.remaining for l in loans if l.status == "En cours")
    return jsonify({
        "loans": [l.to_dict() for l in loans],
        "totalDue": total_due,
    })