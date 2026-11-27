from flask import Blueprint, jsonify
from models import Category, Product

menu_bp = Blueprint("menu", __name__, url_prefix="/api")


@menu_bp.route("/menu", methods=["GET"])
def get_menu():
    cats = Category.query.filter_by(active=True).order_by(Category.order_index).all()
    products = Product.query.filter_by(available=True).all()
    by_cat = {}
    for p in products:
        by_cat.setdefault(p.category_id, []).append(p.to_dict())
    return jsonify([{"id": c.id, "name": c.name,
                     "products": by_cat.get(c.id, [])} for c in cats])