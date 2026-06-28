# -*- coding: utf-8 -*-
"""
IMDb Movie Recommendation Website - YouTube Trailer Integration
Complete Flask, Python, and SQLite/PostgreSQL Database Reference Code
"""

import os
import urllib.parse
import requests
from flask import Flask, jsonify, render_code, render_template, request

app = Flask(__name__)

# ==========================================
# 1. youtube_service.py
# ==========================================

# Standard keywords to filter out fan-made content
IGNORE_KEYWORDS = [
    "fanmade", "fan-made", "reaction", "review", "gameplay", "concept trailer",
    "concept teaser", "concept", "parody", "tribute", "spoiler", "breakdown",
    "ending explained", "clip compilation", "compilation", "walkthrough"
]

# High priority studio channels
OFFICIAL_CHANNELS = [
    "warner bros", "universal pictures", "sony pictures", "marvel entertainment",
    "paramount pictures", "netflix", "hbo", "walt disney studios", "disney",
    "a24", "mgm", "lionsgate", "apple tv", "amazon prime video", "prime video",
    "hulu", "fx networks", "bbc", "amc", "star wars", "pixar"
]

def search_youtube_trailer(title, year):
    """
    Implements the fallback search strategy and scoring to find the best official trailer on YouTube.
    """
    api_key = os.environ.get("YOUTUBE_API_KEY")
    if not api_key:
        print("Warning: YOUTUBE_API_KEY environment variable is not set.")
        return None

    # Fallback search queries list in order of priority
    queries = [
        f"{title} {year} official trailer",
        f"{title} official trailer",
        f"{title} trailer",
        f"{title} season trailer",
        f"{title} teaser trailer"
    ]

    for query in queries:
        try:
            print(f"Searching YouTube API for: '{query}'")
            encoded_query = urllib.parse.quote(query)
            url = f"https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&q={encoded_query}&maxResults=5&key={api_key}"
            
            response = requests.get(url, timeout=10)
            if response.status_code != 200:
                print(f"YouTube API error: {response.status_code} - {response.text}")
                # Critical errors like invalid API key or quota limits should abort early
                if response.status_code in [400, 403]:
                    break
                continue

            data = response.json()
            items = data.get("items", [])
            if not items:
                continue

            best_video_id = None
            highest_score = -999

            for item in items:
                video_id = item.get("id", {}).get("videoId")
                if not video_id:
                    continue

                snippet = item.get("snippet", {})
                v_title = snippet.get("title", "").lower()
                channel_title = snippet.get("channelTitle", "").lower()
                description = snippet.get("description", "").lower()

                # Filter out ignore-listed keywords
                if any(keyword in v_title or keyword in description for keyword in IGNORE_KEYWORDS):
                    continue

                # Scoring matrix to prioritize official results
                score = 0

                # Priority 1: Official studio channels
                if any(studio in channel_title for studio in OFFICIAL_CHANNELS):
                    score += 50

                # Priority 2: "Official Trailer" in video title
                if "official trailer" in v_title:
                    score += 30
                elif "teaser trailer" in v_title or "official teaser" in v_title:
                    score += 20
                elif "trailer" in v_title:
                    score += 10

                # Match title words
                if title.lower() in v_title:
                    score += 15

                # Match release year
                if str(year) in v_title:
                    score += 10

                if score > highest_score:
                    highest_score = score
                    best_video_id = video_id

            if best_video_id:
                embed_url = f"https://www.youtube.com/embed/{best_video_id}"
                print(f"Best trailer match found: {embed_url} (Score: {highest_score})")
                return embed_url

        except Exception as e:
            print(f"Failed to query YouTube search for '{query}': {str(e)}")

    return None


# ==========================================
# 2. Database Support and Functions
# ==========================================
"""
To add the trailer_url field to your database schema, run this SQL command:

SQL Schema Update:
ALTER TABLE movies ADD COLUMN trailer_url VARCHAR(255) DEFAULT NULL;
"""

def get_db_connection():
    # Placeholder: Replace this with your actual DB engine wrapper (SQLAlchemy, sqlite3, psycopg2, etc.)
    # Example for SQLite:
    # import sqlite3
    # conn = sqlite3.connect('movies.db')
    # conn.row_factory = sqlite3.Row
    # return conn
    pass

def get_movie_from_db(movie_id):
    """
    Fetches a single movie record from the database.
    """
    # conn = get_db_connection()
    # cursor = conn.cursor()
    # cursor.execute("SELECT * FROM movies WHERE movie_id = ?", (movie_id,))
    # movie = cursor.fetchone()
    # conn.close()
    # return movie
    return {
        "movie_id": movie_id,
        "title": "Inception",
        "year": 2010,
        "trailer_url": None  # Initially empty
    }

def update_movie_trailer_in_db(movie_id, trailer_url):
    """
    Caches the successfully found trailer URL in the database.
    """
    # conn = get_db_connection()
    # cursor = conn.cursor()
    # cursor.execute("UPDATE movies SET trailer_url = ? WHERE movie_id = ?", (trailer_url, movie_id))
    # conn.commit()
    # conn.close()
    print(f"Cached trailer URL in DB for {movie_id}: {trailer_url}")


# ==========================================
# 3. Flask Routes
# ==========================================

@app.route("/api/movies/<movie_id>/trailer", methods=["GET"])
def get_movie_trailer(movie_id):
    """
    Retrieves the trailer URL for a movie. Use cache if available;
    otherwise, dynamically fetch from YouTube and update DB.
    """
    try:
        movie = get_movie_from_db(movie_id)
        if not movie:
            return jsonify({"error": "Movie not found"}), 404

        # 1. If trailer_url is already cached in database, use it directly
        if movie.get("trailer_url"):
            return jsonify({"trailer_url": movie["trailer_url"]})

        # 2. Automatically fetch trailer from YouTube API
        trailer_url = search_youtube_trailer(movie["title"], movie["year"])

        if trailer_url:
            # Cache the result in the database
            update_movie_trailer_in_db(movie_id, trailer_url)
            return jsonify({"trailer_url": trailer_url})

        # Return empty string if unavailable (never crash)
        return jsonify({"trailer_url": ""})

    except Exception as e:
        print(f"Exception handling trailer endpoint: {str(e)}")
        return jsonify({"trailer_url": ""})


# ==========================================
# 4. Jinja2 HTML Embed Code & CSS Styling
# ==========================================
"""
You can include this snippet in your movie details template (e.g., 'movie_details.html'):

HTML:
<div class="trailer-container">
    {% if movie.trailer_url %}
        <div class="video-wrapper">
            <iframe 
                src="{{ movie.trailer_url }}?autoplay=0&rel=0" 
                title="{{ movie.title }} Official Trailer" 
                frameborder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                allowfullscreen 
                loading="lazy">
            </iframe>
        </div>
    {% else %}
        <div class="trailer-fallback">
            <svg class="clapper-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"></rect>
                <line x1="7" y1="2" x2="7" y2="22"></line>
                <line x1="17" y1="2" x2="17" y2="22"></line>
                <line x1="2" y1="12" x2="22" y2="12"></line>
                <line x1="2" y1="7" x2="7" y2="7"></line>
                <line x1="2" y1="17" x2="7" y2="17"></line>
                <line x1="17" y1="17" x2="22" y2="17"></line>
                <line x1="17" y1="7" x2="22" y2="7"></line>
            </svg>
            <p>Trailer currently unavailable</p>
            <span>Unable to stream movie preview. Check back later!</span>
        </div>
    {% endif %}
</div>

CSS (Tailwind or raw CSS):
<style>
.trailer-container {
    width: 100%;
    max-width: 800px;
    margin: 2rem auto;
    background: #000;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 10px 25px rgba(0,0,0,0.5);
    border: 1px solid rgba(255,255,255,0.1);
}

.video-wrapper {
    position: relative;
    padding-bottom: 56.25%; /* 16:9 Aspect Ratio */
    height: 0;
    overflow: hidden;
}

.video-wrapper iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: 0;
}

.trailer-fallback {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 3rem 1.5rem;
    text-align: center;
    background: #050505;
}

.clapper-icon {
    width: 48px;
    height: 48px;
    color: #4b5563;
    margin-bottom: 1rem;
}

.trailer-fallback p {
    font-family: monospace;
    font-size: 0.875rem;
    color: #ef4444;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    font-weight: 700;
}

.trailer-fallback span {
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 0.25rem;
}
</style>
"""

# ==========================================
# 5. JavaScript Integration
# ==========================================
"""
If you are loading the trailer dynamically using JS:

<script>
document.addEventListener("DOMContentLoaded", function() {
    const movieId = "{{ movie.movie_id }}";
    const trailerContainer = document.getElementById("trailer-player-container");

    if (trailerContainer && movieId) {
        fetch(`/api/movies/${movieId}/trailer`)
            .then(res => res.json())
            .then(data => {
                if (data.trailer_url) {
                    trailerContainer.innerHTML = `
                        <div class="video-wrapper">
                            <iframe 
                                src="${data.trailer_url}?autoplay=0" 
                                class="w-full h-full border-0" 
                                allowfullscreen 
                                loading="lazy">
                            </iframe>
                        </div>`;
                } else {
                    trailerContainer.innerHTML = `
                        <div class="trailer-fallback">
                            <p>Trailer currently unavailable</p>
                        </div>`;
                }
            })
            .catch(err => {
                console.error("Error loading trailer:", err);
                trailerContainer.innerHTML = `
                    <div class="trailer-fallback">
                        <p>Trailer currently unavailable</p>
                    </div>`;
            });
    }
});
</script>
"""

if __name__ == "__main__":
    app.run(port=5000, debug=True)
