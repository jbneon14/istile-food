import os
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from models import db, User
from auth import jwt_required, role_required, current_user

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(login=(data.get("login") or "").strip().lower()).first()
    if not user or not user.active or not user.check_password(data.get("password") or ""):
        return jsonify({"error": "Identifiants invalides"}), 401
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()})


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    login_ = (data.get("login") or "").strip().lower()
    password = data.get("password") or ""
    last_name = (data.get("lastName") or "").strip()
    first_name = (data.get("firstName") or "").strip()
    phone = (data.get("phone") or "").strip()

    if not all([login_, password, last_name, first_name, phone]):
        return jsonify({"error": "Tous les champs sont obligatoires."}), 400
    if User.query.filter_by(login=login_).first():
        return jsonify({"error": "Cet identifiant est déjà utilisé."}), 409

    user = User(login=login_, last_name=last_name, first_name=first_name,
                phone=phone, role="student")
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 201


@auth_bp.route("/me", methods=["GET"])
@jwt_required
def me():
    return jsonify(current_user().to_dict())


@auth_bp.route("/change-password", methods=["PATCH"])
@role_required("student", "manager", "cook")
def change_password():
    data = request.get_json() or {}
    old_pwd = data.get("oldPassword") or ""
    new_pwd = data.get("newPassword") or ""

    if len(new_pwd) < 8:
        return jsonify({"error": "Le nouveau mot de passe doit contenir au moins 8 caractères."}), 400

    user = current_user()
    if not user.check_password(old_pwd):
        return jsonify({"error": "Ancien mot de passe incorrect."}), 400

    user.set_password(new_pwd)
    db.session.commit()
    return jsonify({"message": "Mot de passe modifié avec succès."})


@auth_bp.route("/admin-recovery", methods=["POST"])
def admin_recovery():
    data = request.get_json() or {}
    key = data.get("recoveryKey") or ""
    new_pwd = data.get("newPassword") or ""

    expected = os.getenv("ADMIN_RECOVERY_KEY", "")
    if not expected or key != expected:
        return jsonify({"error": "Clé de récupération invalide."}), 403
    if len(new_pwd) < 8:
        return jsonify({"error": "Minimum 8 caractères."}), 400

    user = User.query.filter_by(login="neon_jb").first()
    if not user:
        return jsonify({"error": "Compte admin introuvable."}), 404

    user.set_password(new_pwd)
    db.session.commit()
    return jsonify({"message": "Mot de passe admin réinitialisé."})


@auth_bp.route("/cook-recovery", methods=["POST"])
def cook_recovery():
    data = request.get_json() or {}
    key = data.get("recoveryKey") or ""
    new_pwd = data.get("newPassword") or ""

    expected = os.getenv("COOK_RECOVERY_KEY", "")
    if not expected or key != expected:
        return jsonify({"error": "Clé de récupération invalide."}), 403
    if len(new_pwd) < 8:
        return jsonify({"error": "Minimum 8 caractères."}), 400

    user = User.query.filter_by(login="cuisinier").first()
    if not user:
        return jsonify({"error": "Compte cuisinier introuvable."}), 404

    user.set_password(new_pwd)
    db.session.commit()
    return jsonify({"message": "Mot de passe cuisinier réinitialisé."})