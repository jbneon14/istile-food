def register_blueprints(app):
    from .auth import auth_bp
    from .menu import menu_bp
    from .orders import orders_bp
    from .kitchen import kitchen_bp
    from .admin import admin_bp
    from .student_loans import loans_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(menu_bp)
    app.register_blueprint(orders_bp)
    app.register_blueprint(kitchen_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(loans_bp)    