import os
import re
import time
from datetime import datetime
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

# Loads NEWSDATA_API_KEY secretly from backend/.env
load_dotenv()

app = Flask(__name__)
CORS(app)  # Allows your Vite React app to call this backend

CACHE_SECONDS = 15 * 60  # Refresh at most once every 15 minutes (~96 calls/day max)
news_cache = {"saved_at": 0, "payload": None}

WEBSITE_NEWS_KEYWORDS = [
    "health", "medical", "hospital", "doctor", "clinic", "phc", "ambulance", "108",
    "accident", "injury", "crash", "trauma", "emergency", "blood", "dengue", "malaria",
    "fever", "virus", "vaccine", "immunization", "maternal", "pregnancy", "gynec",
    "heart", "diabetes", "sugar", "bp", "hypertension", "asthma", "first aid",
    "disease", "outbreak", "camp", "asha", "medicine", "pharma", "patient", "who", "icmr"
]

EMERGENCY_REGEX = re.compile(r"(accident|crash|ambulance|trauma|emergency|injury)", re.I)


def strip_html(text):
    return re.sub(r"<[^>]+>", "", str(text or "")).strip()


def is_website_related(title, desc):
    hay = f"{title} {desc}".lower()
    return any(kw in hay for kw in WEBSITE_NEWS_KEYWORDS)


@app.route("/api/news", methods=["GET"])
def get_medical_news():
    force = request.args.get("refresh") == "1"
    now = time.time()

    # Serve cached news if fresh (protects free daily API quota)
    if (
        not force
        and news_cache["payload"] is not None
        and (now - news_cache["saved_at"]) < CACHE_SECONDS
    ):
        return jsonify(news_cache["payload"])

    api_key = os.getenv("NEWSDATA_API_KEY", "").strip()
    updated_at = datetime.now().strftime("%I:%M %p")

    if not api_key or "paste_your_real_key" in api_key:
        return jsonify({
            "live": False,
            "sourceLabel": "Backend Ready (Add Key in backend/.env)",
            "updatedAt": updated_at,
            "items": []
        }), 200

    try:
        # NewsData.io Latest endpoint (up to 10 articles/request on free plan)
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
            if not title or title in seen_titles:
                continue
            if not is_website_related(title, desc):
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
        # Never expose internal errors or API key to the browser
        if news_cache["payload"] is not None:
            return jsonify(news_cache["payload"]), 200
        return jsonify({
            "live": False,
            "sourceLabel": "API Temporarily Unavailable",
            "updatedAt": updated_at,
            "items": []
        }), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)