import os
import sqlite3
from flask import Flask, render_template, request, jsonify
from database import init_db
from ai_service import recognize_spot, translate_story

app = Flask(__name__)
UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
init_db()
def get_db():
  conn = sqlite3.connect("stamp_rally.db")
  conn.row_factory = sqlite3.Row
  return conn
conn = get_db()
try:
    conn.execute("ALTER TABLE user_passport ADD COLUMN stamp_text TEXT DEFAULT ''")
    conn.commit()
except sqlite3.OperationalError:
    pass  # The column already exists
conn.close()



@app.route("/")
def index():
  return render_template("index.html")

@app.route("/api/passport", methods=["GET"])
def get_passport():
    conn = get_db()
    rows = conn.execute(
        "SELECT spot_slug, stamp_text, title, hidden_episode, stamped_at FROM user_passport ORDER BY id ASC"
    ).fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route("/api/scan", methods=["POST"])
def scan_landmark():
    if "photo" not in request.files:
        return jsonify({"error": "No file was provided"}), 400

    photo = request.files["photo"]
    lang = request.form.get("lang", "ja")
    history_level = request.form.get("history_level", "1")
    filepath = os.path.join(UPLOAD_FOLDER, photo.filename)
    photo.save(filepath)

    try:
        result = recognize_spot(filepath, lang=lang, history_level=history_level)
        return jsonify(result.model_dump())
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

@app.route("/api/translate", methods=["POST"])
def translate_landmark_story():
    data = request.get_json(silent=True) or {}
    lang = data.get("lang")
    if lang not in {"ja", "en", "ru"}:
        return jsonify({"error": "Unsupported language"}), 400

    required_fields = ("title", "era", "hidden_episode")
    if any(not isinstance(data.get(field), str) or not data[field].strip() for field in required_fields):
        return jsonify({"error": "Story fields are required"}), 400

    try:
        result = translate_story(
            title=data["title"],
            era=data["era"],
            hidden_episode=data["hidden_episode"],
            lang=lang,
        )
        return jsonify(result.model_dump())
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/reset", methods=["POST"])
def reset_passport():
  conn = get_db()
  conn.execute("DELETE FROM user_passport")
  conn.commit()
  conn.close()
  return jsonify({"status": "ok"})

if __name__ == "__main__":
  app.run(host="0.0.0.0", port=5000, debug=True)