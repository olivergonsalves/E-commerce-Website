import json
import os

import psycopg2
from flask import Flask, jsonify, request
from psycopg2.extras import RealDictCursor

app = Flask(__name__)

DB_CONFIG = {
    "database": os.getenv("POSTGRES_DB", "orders_db"),
    "user": os.getenv("POSTGRES_USER", "postgres"),
    "password": os.getenv("POSTGRES_PASSWORD", "password"),
    "host": os.getenv("DB_HOST", "order-db"),
    "port": os.getenv("DB_PORT", "5432"),
}

conn = psycopg2.connect(**DB_CONFIG)
conn.autocommit = True

with conn.cursor() as cursor:
    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS orders (
            id SERIAL PRIMARY KEY,
            user_id TEXT,
            customer_name TEXT,
            email TEXT,
            shipping_address TEXT,
            status TEXT NOT NULL DEFAULT 'pending',
            items JSONB NOT NULL DEFAULT '[]'::jsonb,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    )
    cursor.execute(
        """
        ALTER TABLE orders
        ALTER COLUMN user_id TYPE TEXT USING user_id::TEXT;
        """
    )
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_name TEXT;")
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS email TEXT;")
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address TEXT;")
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';")
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]'::jsonb;")
    cursor.execute("ALTER TABLE orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;")
    cursor.execute("UPDATE orders SET status = 'pending' WHERE status IS NULL;")
    cursor.execute("UPDATE orders SET items = '[]'::jsonb WHERE items IS NULL;")
    cursor.execute("ALTER TABLE orders ALTER COLUMN status SET NOT NULL;")
    cursor.execute("ALTER TABLE orders ALTER COLUMN items SET NOT NULL;")


def get_dict_cursor():
    return conn.cursor(cursor_factory=RealDictCursor)


@app.route("/orders", methods=["GET"])
def get_orders():
    with get_dict_cursor() as cursor:
        cursor.execute(
            """
            SELECT id, user_id, customer_name, email, shipping_address, status, items, created_at
            FROM orders
            ORDER BY id DESC;
            """
        )
        orders = cursor.fetchall()

    return jsonify(orders)


@app.route("/orders", methods=["POST"])
def create_order():
    data = request.json or {}
    items = data.get("items")

    if not isinstance(items, list) or len(items) == 0:
        return jsonify({"message": "items must be a non-empty array"}), 400

    status = data.get("status", "pending")
    if status not in ["pending", "confirmed"]:
        return jsonify({"message": "status must be pending or confirmed"}), 400

    with get_dict_cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO orders (user_id, customer_name, email, shipping_address, status, items)
            VALUES (%s, %s, %s, %s, %s, %s::jsonb)
            RETURNING id, user_id, customer_name, email, shipping_address, status, items, created_at;
            """,
            (
                str(data.get("user_id")) if data.get("user_id") is not None else None,
                data.get("name"),
                data.get("email"),
                data.get("shipping_address"),
                status,
                json.dumps(items),
            ),
        )
        order = cursor.fetchone()

    return jsonify(order), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5003)
