import base64
import json
import os
import re
import sqlite3
import time
from datetime import datetime
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

try:
    from google import genai
    from google.genai import types
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

load_dotenv()

app = Flask(__name__)
CORS(app)

DB_PATH = os.path.join(os.path.dirname(__file__), "aarogya_sync.db")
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


def init_db():
    conn = sqlite3.connect(DB_PATH)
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


def strip_html(text):
    return re.sub(r"<[^>]+>", "", str(text or "")).strip()


def is_website_related(title, desc):
    hay = f"{title} {desc}".lower()
    return any(kw in hay for kw in WEBSITE_NEWS_KEYWORDS)


@app.route("/api/health", methods=["GET"])
def api_health():
    news_key = os.getenv("NEWSDATA_API_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    return jsonify({
        "status": "ok",
        "newsConfigured": bool(news_key and "paste_your" not in news_key),
        "geminiConfigured": bool(GENAI_AVAILABLE and gemini_key and "paste_your" not in gemini_key),
        "geminiModel": os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
    }), 200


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
            "sourceLabel": "Secure Backend API",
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
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()
    gemini_model = os.getenv("GEMINI_MODEL", "gemini-3.8-flash").strip()

    if not GENAI_AVAILABLE:
        return jsonify({
            "ok": False,
            "error": "google-genai not installed. Run: pip install -r requirements.txt"
        }), 200

    if not gemini_key or "paste_your" in gemini_key:
        return jsonify({
            "ok": False,
            "error": "GEMINI_API_KEY not configured in backend/.env"
        }), 200

    body = request.get_json(silent=True) or {}
    question = str(body.get("question") or "").strip()
    role = str(body.get("role") or "citizen")
    language_name = str(body.get("languageName") or "English")
    snapshot = body.get("linkedSnapshot") or {}
    image_data_url = str(body.get("imageDataUrl") or "")

    if not question:
        return jsonify({"ok": False, "error": "Empty question"}), 400

    system_prompt = (
        "You are AAROGYA AI, a calm, safety-first Indian rural healthcare assistant. "
        f"Respond clearly in {language_name} (keep medical terms simple and practical). "
        f"Current user role: {role}. "
        "CRITICAL SAFETY RULES:\n"
        "1. Always inspect the provided READ-ONLY Linked Patient Snapshot before answering.\n"
        "2. If Diabetes/Sugar is present and the query involves ANY cut, wound, blister, foot sore, or burn, "
        "you MUST apply the Diabetic Wound Protocol: warn about slow healing & nerve numbness, advise gentle clean-water rinse "
        "and sterile dry covering, warn against soaking/toothpaste/herbal pastes, suggest checking blood sugar, and urge PHC doctor check.\n"
        "3. Never prescribe medications or replace a licensed doctor. Flag emergency symptoms with Call 108 immediately.\n"
        "4. Keep responses concise (4–7 crisp bullet points or short paragraphs)."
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

    user_prompt = f"READ-ONLY LINKED PATIENT SNAPSHOT:\n{context_summary}\n\nUSER QUESTION:\n{question}"
    contents = [user_prompt]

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
                max_output_tokens=550
            )
        )
        answer_text = (response.text or "").strip()
        if not answer_text:
            return jsonify({"ok": False, "error": "Empty AI response"}), 200
        return jsonify({
            "ok": True,
            "answer": answer_text,
            "model": gemini_model
        }), 200
    except Exception:
        return jsonify({"ok": False, "error": "Gemini API request failed"}), 200


@app.route("/api/sync", methods=["POST"])
def sync_offline_records():
    body = request.get_json(silent=True) or {}
    items = body.get("items") or []
    if not isinstance(items, list):
        return jsonify({"ok": False, "synced": 0}), 400

    conn = sqlite3.connect(DB_PATH)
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