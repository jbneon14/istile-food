from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from models import User


def jwt_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        return fn(*args, **kwargs)
    return wrapper


def role_required(*allowed_roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = User.query.get(int(get_jwt_identity()))
            if not user or user.role not in allowed_roles or not user.active:
                return jsonify({"error": "Accès refusé"}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def current_user():
    verify_jwt_in_request()
    return User.query.get(int(get_jwt_identity()))