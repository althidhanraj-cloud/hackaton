import base64
import json
import os
import re
import secrets
import sqlite3
import time
from datetime import datetime
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv
from werkzeug.security import generate_password_hash, check_password_hash

try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

load_dotenv()

app = Flask(__name__)
CORS(app)

DB_PATH = os.path.join(os.path.dirname(__file__), "pulsex_sync.db")
DEFAULT_GEMINI_MODEL = "gemini-4-hydrogen"
CACHE_SECONDS = 15 * 60
news_cache = {"saved_at": 0, "payload": None}

WEBSITE_NEWS_KEYWORDS = [
    "health", "medical", "hospital", "doctor", "clinic", "phc", "ambulance", "108",
    "accident", "injury", "crash", "trauma", "emergency", "blood", "dengue", "malaria",
    "fever", "virus", "vaccine", "immunization", "maternal", "pregnancy", "gynec",
    "heart", "diabetes", "sugar", "bp", "hypertension", "asthma", "first aid",
    "disease", "outbreak", "camp", "asha", "medicine", "pharma", "patient", "who", "icmr"
]
EMERGENCY_REGEX = re.compile(r"(accident|crash|ambulance|trauma|emergency|injury)", re.I)


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS users (
            email TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT NOT NULL,
            gender TEXT NOT NULL,
            health_id TEXT,
            onboarded INTEGER DEFAULT 0,
            profile_json TEXT NOT NULL,
            session_token TEXT,
            created_at TEXT NOT NULL
        )
        """
    )
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS synced_records (
            record_id TEXT PRIMARY KEY,
            health_id TEXT NOT NULL,
            bucket TEXT NOT NULL,
            payload_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
        """
    )
    conn.commit()
    conn.close()


init_db()


def serialize_user_row(row):
    return {
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "gender": row["gender"],
        "healthId": row["health_id"] or "",
        "onboarded": bool(row["onboarded"]),
        "profile": json.loads(row["profile_json"] or "{}"),
        "sessionToken": row["session_token"] or ""
    }


def strip_html(text):
    return re.sub(r"<[^>]+>", "", str(text or "")).strip()


def is_website_related(title, desc):
    hay = f"{title} {desc}".lower()
    return any(kw in hay for kw in WEBSITE_NEWS_KEYWORDS)


def get_gemini_config():
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model = (os.getenv("GEMINI_MODEL") or DEFAULT_GEMINI_MODEL).strip()
    configured = bool(GENAI_AVAILABLE and gemini_key and "paste_your" not in gemini_key)
    return configured, gemini_key, gemini_model


@app.route("/api/health", methods=["GET"])
def api_health():
    news_key = os.getenv("NEWSDATA_API_KEY", "").strip()
    configured, _, gemini_model = get_gemini_config()
    return jsonify({
        "status": "ok",
        "app": "pulseX",
        "newsConfigured": bool(news_key and "paste_your" not in news_key),
        "geminiConfigured": configured,
        "geminiModel": gemini_model
    }), 200


@app.route("/api/auth/signup", methods=["POST"])
def auth_signup():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")
    name = str(body.get("name") or "pulseX Member").strip()
    role = str(body.get("role") or "citizen").strip()
    gender = str(body.get("gender") or "Prefer not to say").strip()
    health_id = str(body.get("healthId") or "").strip()
    profile = body.get("profile") or {}

    if not email or len(password) < 4:
        return jsonify({"ok": False, "error": "Valid email and 4+ char password required."}), 400

    conn = get_db()
    existing = conn.execute("SELECT email FROM users WHERE email = ?", (email,)).fetchone()
    if existing:
        conn.close()
        return jsonify({"ok": False, "error": "This email is already registered. Please Log In."}), 409

    pw_hash = generate_password_hash(password, method="pbkdf2:sha256", salt_length=16)
    token = secrets.token_urlsafe(24)
    now_iso = datetime.utcnow().isoformat()

    conn.execute(
        """
        INSERT INTO users (email, name, password_hash, role, gender, health_id, onboarded, profile_json, session_token, created_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
        """,
        (email, name, pw_hash, role, gender, health_id, json.dumps(profile, ensure_ascii=False), token, now_iso)
    )
    conn.commit()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    return jsonify({"ok": True, "user": serialize_user_row(row)}), 201


@app.route("/api/auth/login", methods=["POST"])
def auth_login():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")

    conn = get_db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not row or not check_password_hash(row["password_hash"], password):
        conn.close()
        return jsonify({"ok": False, "error": "Invalid email or password."}), 401

    token = secrets.token_urlsafe(24)
    conn.execute("UPDATE users SET session_token = ? WHERE email = ?", (token, email))
    conn.commit()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    return jsonify({"ok": True, "user": serialize_user_row(row)}), 200


@app.route("/api/auth/profile", methods=["POST"])
def auth_update_profile():
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    onboarded = 1 if body.get("onboarded") else 0
    health_id = str(body.get("healthId") or "").strip()
    profile = body.get("profile") or {}

    conn = get_db()
    row = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    if not row:
        conn.close()
        return jsonify({"ok": False, "error": "User not found"}), 404

    conn.execute(
        """
        UPDATE users
        SET onboarded = ?, health_id = COALESCE(NULLIF(?, ''), health_id), profile_json = ?
        WHERE email = ?
        """,
        (onboarded, health_id, json.dumps(profile, ensure_ascii=False), email)
    )
    conn.commit()
    updated = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()
    conn.close()
    return jsonify({"ok": True, "user": serialize_user_row(updated)}), 200


@app.route("/api/news", methods=["GET"])
def get_medical_news():
    force = request.args.get("refresh") == "1"
    now = time.time()

    if (
        not force
        and news_cache["payload"] is not None
        and (now - news_cache["saved_at"]) < CACHE_SECONDS
    ):
        return jsonify(news_cache["payload"])

    api_key = os.getenv("NEWSDATA_API_KEY", "").strip()
    updated_at = datetime.now().strftime("%I:%M %p")

    if not api_key or "paste_your" in api_key:
        return jsonify({
            "live": False,
            "sourceLabel": "Add NEWSDATA_API_KEY in backend/.env",
            "updatedAt": updated_at,
            "items": []
        }), 200

    try:
        res = requests.get(
            "https://newsdata.io/api/1/latest",
            params={
                "apikey": api_key,
                "country": "in",
                "language": "en",
                "category": "health",
                "removeduplicate": 1,
                "size": 10
            },
            timeout=10
        )
        res.raise_for_status()
        data = res.json()

        items = []
        seen_titles = set()
        for art in data.get("results", []):
            title = (art.get("title") or "").strip()
            desc = strip_html(art.get("description") or "")
            if not title or title in seen_titles or not is_website_related(title, desc):
                continue
            seen_titles.add(title)
            items.append({
                "id": art.get("article_id") or art.get("link") or title,
                "title": title,
                "description": desc[:160],
                "link": art.get("link") or "",
                "source": art.get("source_name") or art.get("source_id") or "Indian Health News",
                "pubDate": art.get("pubDate") or "",
                "category": "Emergency / Accident"
                if EMERGENCY_REGEX.search(f"{title} {desc}")
                else "Medical & Public Health"
            })

        payload = {
            "live": len(items) > 0,
            "sourceLabel": "pulseX Backend API",
            "updatedAt": updated_at,
            "items": items[:10]
        }
        if items:
            news_cache["saved_at"] = now
            news_cache["payload"] = payload
        return jsonify(payload), 200

    except Exception:
        if news_cache["payload"] is not None:
            return jsonify(news_cache["payload"]), 200
        return jsonify({
            "live": False,
            "sourceLabel": "API Temporarily Unavailable",
            "updatedAt": updated_at,
            "items": []
        }), 200


@app.route("/api/ai", methods=["POST"])
def ask_gemini_health_ai():
    configured, gemini_key, gemini_model = get_gemini_config()
    if not configured:
        return jsonify({"ok": False, "error": "GEMINI_API_KEY not configured", "model": gemini_model}), 200

    body = request.get_json(silent=True) or {}
    question = str(body.get("question") or "").strip()
    role = str(body.get("role") or "citizen")
    language_name = str(body.get("languageName") or "English")
    snapshot = body.get("linkedSnapshot") or {}
    image_data_url = str(body.get("imageDataUrl") or "")

    if not question and not image_data_url:
        return jsonify({"ok": False, "error": "Empty question"}), 400

    system_prompt = (
        "You are pulseX, a calm, safety-first Indian rural healthcare assistant. "
        f"Respond clearly in {language_name}. Current user role: {role}. "
        "CRITICAL SAFETY RULES:\n"
        "1. Always inspect the provided READ-ONLY Linked Patient Snapshot before answering.\n"
        "2. If Diabetes/Sugar is present and the query involves ANY cut, wound, blister, foot sore, or burn, "
        "apply the Diabetic Wound Protocol: warn about slow healing & nerve numbness, advise gentle clean-water rinse "
        "and sterile dry covering, warn against soaking/toothpaste/herbal pastes, suggest checking blood sugar, and urge PHC doctor check.\n"
        "3. When explaining medical reports or lab values, translate medical jargon into plain, easy-to-understand bullet points and suggest questions for a doctor.\n"
        "4. Never prescribe medications or replace a licensed doctor. Flag emergencies with Call 108 immediately.\n"
        "5. Keep responses concise (4–7 crisp bullet points)."
    )

    context_summary = json.dumps({
        "healthId": snapshot.get("healthId"),
        "age": snapshot.get("age"),
        "gender": snapshot.get("gender"),
        "bmi": snapshot.get("bmi"),
        "conditions": snapshot.get("conditions", []),
        "allergies": snapshot.get("allergies", []),
        "latestVitals": snapshot.get("latestVitals"),
        "activeMedications": snapshot.get("activeMedications", []),
        "recentProblems": snapshot.get("healthProblems", [])
    }, ensure_ascii=False)

    contents = [
        f"READ-ONLY LINKED PATIENT SNAPSHOT:\n{context_summary}\n\nUSER REQUEST:\n{question or 'Analyze and simplify this medical image.'}"
    ]

    if image_data_url.startswith("data:image/"):
        try:
            header, b64_data = image_data_url.split(",", 1)
            mime_type = header.split(";")[0].replace("data:", "")
            img_bytes = base64.b64decode(b64_data)
            contents.append(types.Part.from_bytes(data=img_bytes, mime_type=mime_type))
        except Exception:
            pass

    try:
        client = genai.Client(api_key=gemini_key)
        response = client.models.generate_content(
            model=gemini_model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.3,
                max_output_tokens=650
            )
        )
        answer_text = (response.text or "").strip()
        if not answer_text:
            return jsonify({"ok": False, "error": "Empty AI response", "model": gemini_model}), 200
        return jsonify({"ok": True, "answer": answer_text, "model": gemini_model}), 200
    except Exception as exc:
        err_msg = str(exc) or "Gemini request error"
        if "429" in err_msg or "RESOURCE_EXHAUSTED" in err_msg:
            err_msg = "Rate limit / quota reached on Gemini API"
        return jsonify({"ok": False, "error": err_msg, "model": gemini_model}), 200


@app.route("/api/food-analyze", methods=["POST"])
def analyze_food_dangers():
    configured, gemini_key, gemini_model = get_gemini_config()

    body = request.get_json(silent=True) or {}
    image_data_url = str(body.get("imageDataUrl") or "")
    barcode_info = str(body.get("barcodeInfo") or "").strip()
    health_conditions = body.get("healthConditions") or []
    language = str(body.get("language") or "English")

    if not configured:
        return jsonify({
            "ok": False,
            "analysis": (
                "⚠️ Offline Food Safety Check: Look out for high added sugar, excess salt, "
                "refined maida, palm/trans fats, and synthetic additives. Keep portions moderate."
            )
        }), 200

    system_prompt = (
        "You are pulseX Food Nutrition & Danger Calculator for Indian households. "
        f"Respond clearly in {language}. Do not give medical prescriptions; advise consulting a doctor when needed."
    )

    prompt_text = (
        f"Family Member Health Conditions: {', '.join(health_conditions) if health_conditions else 'None reported'}\n"
        f"Barcode / Item Details: {barcode_info or 'Analyze from provided food photo'}\n\n"
        "Calculate and list:\n"
        "1. **Food Item & Estimated Nutrition:** Calories, Sugar (g), Salt/Sodium (mg), Saturated/Trans Fat (g).\n"
        "2. **Food Dangers & Red Flags:** High sugar, excess salt, palm oil, deep-frying oils, additives, or allergens.\n"
        "3. **Condition Risk Warning:** Specific risks for Diabetes, High BP, Heart, Acidity, or Kidney conditions.\n"
        "4. **Healthier Swap:** One practical Indian alternative."
    )

    contents = [prompt_text]
    if image_data_url.startswith("data:image/"):
        try:
            header, b64_data = image_data_url.split(",", 1)
            mime_type = header.split(";")[0].replace("data:", "")
            img_bytes = base64.b64decode(b64_data)
            contents.append(types.Part.from_bytes(data=img_bytes, mime_type=mime_type))
        except Exception:
            pass

    try:
        client = genai.Client(api_key=gemini_key)
        response = client.models.generate_content(
            model=gemini_model,
            contents=contents,
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                temperature=0.3,
                max_output_tokens=600
            )
        )
        answer_text = (response.text or "").strip()
        return jsonify({
            "ok": True,
            "analysis": answer_text or "Could not calculate nutrition details from this input."
        }), 200
    except Exception:
        return jsonify({
            "ok": False,
            "analysis": (
                "⚠️ Could not reach pulseX food calculator right now. Check for excess sugar, salt, "
                "and deep-fried/trans fats before consuming."
            )
        }), 200


@app.route("/api/sync", methods=["POST"])
def sync_offline_records():
    body = request.get_json(silent=True) or {}
    items = body.get("items") or []
    if not isinstance(items, list):
        return jsonify({"ok": False, "synced": 0}), 400

    conn = get_db()
    synced_ids = []
    now_iso = datetime.utcnow().isoformat()

    for item in items:
        rec_id = str(item.get("recordId") or "")
        health_id = str(item.get("healthId") or "GENERAL")
        bucket = str(item.get("bucket") or "general")
        payload = item.get("payload") or {}
        if not rec_id:
            continue
        conn.execute(
            """
            INSERT OR REPLACE INTO synced_records (record_id, health_id, bucket, payload_json, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (rec_id, health_id, bucket, json.dumps(payload, ensure_ascii=False), now_iso)
        )
        synced_ids.append(rec_id)

    conn.commit()
    conn.close()
    return jsonify({"ok": True, "synced": len(synced_ids), "syncedIds": synced_ids}), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)