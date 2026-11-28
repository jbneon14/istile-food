import os
from models import db, User, Category, Product


def seed_data():
    # --- Admin / Responsable ---
    if not User.query.filter_by(login="neon_jb").first():
        manager = User(
            last_name="NEON",
            first_name="JB",
            phone="657482183",
            login="neon_jb",
            role="manager",
        )
        manager.set_password(os.getenv("MANAGER_INIT_PASSWORD", "tuparsougrando"))
        db.session.add(manager)

    # --- Cuisinier ---
    if not User.query.filter_by(login="cuisinier").first():
        cook = User(
            last_name="Cuisine",
            first_name="Chef",
            phone="600000002",
            login="cuisinier",
            role="cook",
        )
        cook.set_password(os.getenv("COOK_INIT_PASSWORD", "istile-refectoire"))
        db.session.add(cook)

    # --- Étudiant démo ---
    if not User.query.filter_by(login="etudiant").first():
        student = User(
            last_name="Etudiant",
            first_name="Demo",
            phone="650000000",
            login="etudiant",
            role="student",
        )
        student.set_password("etudiant123")
        db.session.add(student)

    # --- Menu initial ---
    data = {
        "Sautés": [
            ("Sauté sardine", 500),
            ("Sauté jambon", 500),
            ("Sauté sardine + jambon", 600),
        ],
        "Omelettes": [
            ("1 œuf bouilli", 100),
            ("1 omelette nature", 200),
            ("Omelette sardine", 300),
            ("Omelette jambon", 300),
            ("2 omelettes nature", 400),
            ("2 omelettes sardine", 500),
            ("2 omelettes jambon", 500),
        ],
        "Avocats": [
            ("Avocat simple", 500),
            ("Avocat spaghetti", 500),
            ("Avocat crudités", 500),
            ("Avocat complet", 650),
        ],
        "Tasses": [
            ("Lait nature", 200),
            ("Matinal", 250),
            ("Nescafé", 250),
            ("Ovaltine", 250),
            ("Thé", 200),
        ],
    }

    for idx, (cat_name, items) in enumerate(data.items()):
        # ✅ On vérifie si la catégorie existe déjà
        cat = Category.query.filter_by(name=cat_name).first()
        if not cat:
            cat = Category(name=cat_name, order_index=idx, active=True)
            db.session.add(cat)
            db.session.flush()

        for pname, price in items:
            # ✅ On vérifie si le produit existe déjà
            existing = Product.query.filter_by(category_id=cat.id, name=pname).first()
            if not existing:
                db.session.add(Product(
                    category_id=cat.id, name=pname, price=price, available=True
                ))

    db.session.commit()