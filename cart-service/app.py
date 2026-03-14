import json
import os

import redis
from flask import Flask, jsonify, request

app = Flask(__name__)

redis_client = redis.Redis(
    host=os.getenv("REDIS_HOST", "redis"),
    port=int(os.getenv("REDIS_PORT", "6379")),
    db=0,
    decode_responses=True,
)


def cart_key(user_id):
    return f"cart:{user_id}"


@app.route("/cart/<user_id>/add", methods=["POST"])
def add_to_cart(user_id):
    data = request.json or {}
    product_id = str(data.get("productId", "")).strip()
    name = data.get("name")
    price = data.get("price")
    image_url = data.get("imageUrl")
    quantity = int(data.get("quantity", 1))

    if not product_id or name is None or price is None:
        return jsonify({"message": "productId, name, and price are required"}), 400

    key = cart_key(user_id)
    existing = redis_client.hget(key, product_id)

    if existing:
        existing_item = json.loads(existing)
        existing_item["quantity"] += quantity
        if existing_item["quantity"] <= 0:
            redis_client.hdel(key, product_id)
        else:
            redis_client.hset(key, product_id, json.dumps(existing_item))
    elif quantity > 0:
        redis_client.hset(
            key,
            product_id,
            json.dumps(
                {
                    "productId": product_id,
                    "name": name,
                    "price": float(price),
                    "imageUrl": image_url,
                    "quantity": quantity,
                }
            ),
        )

    return get_cart(user_id)


@app.route("/cart/<user_id>", methods=["GET"])
def get_cart(user_id):
    key = cart_key(user_id)
    values = redis_client.hvals(key)
    items = [json.loads(v) for v in values]
    total = round(sum(item["price"] * item["quantity"] for item in items), 2)
    return jsonify({"userId": user_id, "items": items, "total": total})


@app.route("/cart/<user_id>/item/<product_id>", methods=["PUT"])
def update_item_quantity(user_id, product_id):
    data = request.json or {}
    quantity = int(data.get("quantity", 1))
    key = cart_key(user_id)

    existing = redis_client.hget(key, product_id)
    if not existing:
        return jsonify({"message": "Item not found in cart"}), 404

    item = json.loads(existing)
    if quantity <= 0:
        redis_client.hdel(key, product_id)
    else:
        item["quantity"] = quantity
        redis_client.hset(key, product_id, json.dumps(item))

    return get_cart(user_id)


@app.route("/cart/<user_id>/item/<product_id>", methods=["DELETE"])
def remove_item(user_id, product_id):
    redis_client.hdel(cart_key(user_id), product_id)
    return get_cart(user_id)


@app.route("/cart/<user_id>/clear", methods=["DELETE"])
def clear_cart(user_id):
    redis_client.delete(cart_key(user_id))
    return jsonify({"message": "Cart cleared", "userId": user_id})


@app.route("/health", methods=["GET"])
def health():
    try:
        redis_client.ping()
        return jsonify({"status": "ok"})
    except redis.ConnectionError:
        return jsonify({"status": "error"}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5004)
