import os
from functools import wraps

import jwt
import psycopg2
from flask import Flask, jsonify, request
from psycopg2 import errors
from psycopg2.extras import RealDictCursor
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)

DB_CONFIG = {
    "database": os.getenv("POSTGRES_DB", "users_db"),
    "user": os.getenv("POSTGRES_USER", "postgres"),
    "password": os.getenv("POSTGRES_PASSWORD", "password"),
    "host": os.getenv("DB_HOST", "user-db"),
    "port": os.getenv("DB_PORT", "5432"),
}
JWT_SECRET = os.getenv("JWT_SECRET", "dev-secret-key")

conn = psycopg2.connect(**DB_CONFIG)
conn.autocommit = True

with conn.cursor() as cursor:
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            password TEXT
        );
        """
    )
    cursor.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT;")
    cursor.execute("ALTER TABLE users ALTER COLUMN email SET NOT NULL;")
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique_idx ON users(email);")
    cursor.execute(
        """
        UPDATE users
        SET password = %s
        WHERE password IS NULL;
        """,
        (generate_password_hash("changeme123"),),
    )


def get_dict_cursor():
    return conn.cursor(cursor_factory=RealDictCursor)


def token_required(handler):
    @wraps(handler)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get("Authorization", "")
        token = auth_header.replace("Bearer ", "") if auth_header.startswith("Bearer ") else None

        if not token:
            return jsonify({"message": "Missing auth token"}), 401

        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
            request.user_id = payload.get("user_id")
        except jwt.InvalidTokenError:
            return jsonify({"message": "Invalid token"}), 401

        return handler(*args, **kwargs)

    return decorated


@app.route("/users", methods=["GET"])
def get_users():
    with get_dict_cursor() as cursor:
        cursor.execute("SELECT id, name, email FROM users ORDER BY id;")
        users = cursor.fetchall()
    return jsonify(users)


@app.route("/users", methods=["POST"])
def create_user():
    data = request.json or {}
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"message": "name, email, and password are required"}), 400

    password_hash = generate_password_hash(password)

    try:
        with get_dict_cursor() as cursor:
            cursor.execute(
                """
                INSERT INTO users (name, email, password)
                VALUES (%s, %s, %s)
                RETURNING id, name, email;
                """,
                (name, email, password_hash),
            )
            user = cursor.fetchone()
    except errors.UniqueViolation:
        return jsonify({"message": "User with this email already exists"}), 409

    return jsonify(user), 201


@app.route("/auth/register", methods=["POST"])
def register():
    response = create_user()
    payload, status = response
    if status != 201:
        return response

    user = payload.get_json()
    token = jwt.encode({"user_id": user["id"], "email": user["email"]}, JWT_SECRET, algorithm="HS256")
    return jsonify({"token": token, "user": user}), 201


@app.route("/auth/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"message": "email and password are required"}), 400

    with get_dict_cursor() as cursor:
        cursor.execute("SELECT id, name, email, password FROM users WHERE email = %s;", (email,))
        user = cursor.fetchone()

    if not user or not check_password_hash(user["password"], password):
        return jsonify({"message": "Invalid credentials"}), 401

    token = jwt.encode({"user_id": user["id"], "email": user["email"]}, JWT_SECRET, algorithm="HS256")
    return jsonify(
        {
            "token": token,
            "user": {"id": user["id"], "name": user["name"], "email": user["email"]},
        }
    )


@app.route("/auth/me", methods=["GET"])
@token_required
def me():
    with get_dict_cursor() as cursor:
        cursor.execute("SELECT id, name, email FROM users WHERE id = %s;", (request.user_id,))
        user = cursor.fetchone()

    if not user:
        return jsonify({"message": "User not found"}), 404

    return jsonify(user)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
