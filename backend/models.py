from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    last_name = db.Column(db.String(80), nullable=False)
    first_name = db.Column(db.String(80), nullable=False)
    phone = db.Column(db.String(30), nullable=False)
    login = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False, default="student")
    active = db.Column(db.Boolean, default=True)

    def set_password(self, pw):
        self.password_hash = generate_password_hash(pw)

    def check_password(self, pw):
        return check_password_hash(self.password_hash, pw)

    def to_dict(self):
        return {
            "id": self.id,
            "lastName": self.last_name,
            "firstName": self.first_name,
            "phone": self.phone,
            "login": self.login,
            "role": self.role,
            "active": self.active,
        }


class Category(db.Model):
    __tablename__ = "categories"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), unique=True, nullable=False)
    order_index = db.Column(db.Integer, default=0)
    active = db.Column(db.Boolean, default=True)
    products = db.relationship("Product", backref="category", lazy=True)


class Product(db.Model):
    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True)
    category_id = db.Column(db.Integer, db.ForeignKey("categories.id"), nullable=False)
    name = db.Column(db.String(120), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    available = db.Column(db.Boolean, default=True)

    def to_dict(self):
        return {
            "id": self.id,
            "categoryId": self.category_id,
            "category": self.category.name if self.category else None,
            "name": self.name,
            "price": self.price,
            "available": self.available,
        }


class Order(db.Model):
    __tablename__ = "orders"
    id = db.Column(db.Integer, primary_key=True)
    number = db.Column(db.String(20), unique=True, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    customer_last_name = db.Column(db.String(80), nullable=False)
    customer_first_name = db.Column(db.String(80), nullable=False)
    customer_phone = db.Column(db.String(30), nullable=False)
    total = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), default="Nouvelle")
    payment_method = db.Column(db.String(20), nullable=False)
    payment_status = db.Column(db.String(30), default="À payer")
    payment_reference = db.Column(db.String(120), nullable=True)
    payment_amount = db.Column(db.Integer, nullable=True)
    cancel_reason = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", backref="orders")
    items = db.relationship("OrderItem", backref="order", cascade="all, delete-orphan")
    history = db.relationship("OrderHistory", backref="order", cascade="all, delete-orphan")
    loan = db.relationship("Loan", backref="order", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "number": self.number,
            "userId": self.user_id,
            "customer": {
                "lastName": self.customer_last_name,
                "firstName": self.customer_first_name,
                "phone": self.customer_phone,
            },
            "total": self.total,
            "status": self.status,
            "paymentMethod": self.payment_method,
            "paymentStatus": self.payment_status,
            "paymentReference": self.payment_reference,
            "paymentAmount": self.payment_amount,
            "cancelReason": self.cancel_reason,
            "createdAt": self.created_at.isoformat() + "Z",
            "items": [i.to_dict() for i in self.items],
            "loan": self.loan.to_dict() if self.loan else None,
        }


class OrderItem(db.Model):
    __tablename__ = "order_items"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False)
    product_id = db.Column(db.Integer, nullable=False)
    product_name = db.Column(db.String(120), nullable=False)
    unit_price = db.Column(db.Integer, nullable=False)
    quantity = db.Column(db.Integer, nullable=False)
    subtotal = db.Column(db.Integer, nullable=False)

    def to_dict(self):
        return {
            "productId": self.product_id,
            "name": self.product_name,
            "unitPrice": self.unit_price,
            "quantity": self.quantity,
            "subtotal": self.subtotal,
        }


class OrderHistory(db.Model):
    __tablename__ = "order_history"
    id = db.Column(db.Integer, primary_key=True)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=False)
    event = db.Column(db.String(80), nullable=False)
    old_status = db.Column(db.String(30), nullable=True)
    new_status = db.Column(db.String(30), nullable=True)
    actor = db.Column(db.String(80), nullable=True)
    note = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Loan(db.Model):
    __tablename__ = "loans"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    order_id = db.Column(db.Integer, db.ForeignKey("orders.id"), nullable=True)
    amount = db.Column(db.Integer, nullable=False)
    amount_paid = db.Column(db.Integer, default=0)
    status = db.Column(db.String(30), default="En cours")
    note = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    settled_at = db.Column(db.DateTime, nullable=True)

    user = db.relationship("User", backref="loans")

    @property
    def remaining(self):
        return max(0, self.amount - (self.amount_paid or 0))

    def to_dict(self):
        return {
            "id": self.id,
            "userId": self.user_id,
            "orderId": self.order_id,
            "amount": self.amount,
            "amountPaid": self.amount_paid or 0,
            "remaining": self.remaining,
            "status": self.status,
            "note": self.note,
            "createdAt": self.created_at.isoformat() + "Z",
            "settledAt": self.settled_at.isoformat() + "Z" if self.settled_at else None,
            "customer": {
                "firstName": self.user.first_name if self.user else None,
                "lastName": self.user.last_name if self.user else None,
                "phone": self.user.phone if self.user else None,
            },
        }