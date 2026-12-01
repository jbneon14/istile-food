import os
from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from dotenv import load_dotenv

from models import db
from routes import register_blueprints
from seed import seed_data

load_dotenv()


def create_app():
    app = Flask(__name__)

    db_url = os.getenv("DATABASE_URL", "sqlite:///istile_food.db")
if db_url.startswith("postgres://"):
    db_url = db_url.replace("postgres://", "postgresql://", 1)
    
# Si on est sur PostgreSQL, on force le pilote psycopg (version 3)
if db_url.startswith("postgresql://"):
    db_url = db_url.replace("postgresql://", "postgresql+psycopg://", 1)

    app.config["SQLALCHEMY_DATABASE_URI"] = db_url
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-secret")

    db.init_app(app)
    Migrate(app, db)
    JWTManager(app)

    # Récupération des URLs des frontends depuis les variables d'environnement
    origins = [
        os.getenv("FRONTEND_STUDENT_URL"),
        os.getenv("FRONTEND_ADMIN_URL"),
        os.getenv("FRONTEND_KITCHEN_URL"),
    ]
    
    # On nettoie la liste pour enlever les None (si une variable manque)
    origins = [o for o in origins if o is not None]

    CORS(
        app,
        origins=origins,
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    )

    register_blueprints(app)

    with app.app_context():
        try:
            db.create_all()
            seed_data()
        except Exception as e:
            print(f"DB init warning: {e}")

    return app


app = create_app()

# Point d'entrée pour le développement local (Render utilisera Gunicorn)
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)