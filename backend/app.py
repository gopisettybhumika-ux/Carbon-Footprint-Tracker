from datetime import datetime, timezone
import os
from flask import Flask, jsonify, request
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("MONGO_DB", "ecotrack")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
footprints_col = db["footprints"]


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "service": "ecotrack-backend"})


@app.get("/api/footprints")
def list_footprints():
    docs = list(footprints_col.find({}, {"_id": 0}).sort("date", -1).limit(50))
    return jsonify({"items": docs})


@app.post("/api/footprints")
def save_footprint():
    payload = request.get_json(silent=True) or {}
    if "result" not in payload:
        return jsonify({"error": "Missing 'result' payload"}), 400
    doc = {
        "id": payload.get("id") or f"entry-{int(datetime.now(timezone.utc).timestamp() * 1000)}",
        "date": payload.get("date") or datetime.now(timezone.utc).isoformat(),
        "userName": payload.get("userName", "Guest"),
        "result": payload["result"],
    }
    footprints_col.insert_one(doc.copy())
    return jsonify({"saved": doc}), 201


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
