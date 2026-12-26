#!/usr/bin/env python3
"""Local admin panel for the site: news, Filmweb ratings and publishing.

Usage:
  python3 tools/panel.py           open the panel in the browser (this computer only)
  python3 tools/panel.py --fetch   refresh the Filmweb ratings and exit

Standard library only; works with Python 3.9+.
"""
import base64
import binascii
import json
import os
import re
import secrets
import subprocess
import sys
import tempfile
import threading
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8123
MAX_BODY_BYTES = 15_000_000
RATINGS_PER_KIND = 24
FILMWEB_API = "https://www.filmweb.pl/api/v1/"
FILMWEB_KINDS = {"film": "movies", "serial": "series", "videogame": "games"}
NEWS_FILE, RATINGS_FILE = "data/news.js", "data/ratings.js"
TOKEN = secrets.token_hex(16)
WRITE_LOCK = threading.Lock()


class PanelError(Exception):
    """An error shown to the user. The panel translates `code`; `detail` is shown as is."""

    def __init__(self, code, status=400, detail=""):
        super().__init__(code)
        self.code, self.status, self.detail = code, status, detail


# ---------- Data files: `const NAME = <JSON>;` ----------
def read_data(path, default):
    try:
        with open(os.path.join(ROOT, path), encoding="utf-8") as file:
            source = file.read()
    except FileNotFoundError:
        return default
    return json.loads(source.split("=", 1)[1].strip().rstrip(";"))


def write_data(path, name, value):
    """Replaces the file atomically, so a crash never leaves it half-written."""
    body = json.dumps(value, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    handle, temporary = tempfile.mkstemp(dir=os.path.join(ROOT, "data"), prefix=".tmp-")
    with os.fdopen(handle, "w", encoding="utf-8") as file:
        file.write(f"const {name} = {body};\n")
    os.chmod(temporary, 0o644)
    os.replace(temporary, os.path.join(ROOT, path))


# ---------- Filmweb (unofficial public endpoints, may change without notice) ----------
def filmweb_get(path):
    request = urllib.request.Request(
        FILMWEB_API + path,
        headers={"User-Agent": "Mozilla/5.0", "x-locale": "pl_PL", "Accept": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=15) as response:
        body = response.read()
    return json.loads(body) if body else None


def fetch_title(user_id, kind, title_id):
    info = filmweb_get(f"title/{title_id}/info") or {}
    vote = filmweb_get(f"users/{user_id}/votes/{kind}/{title_id}") or {}
    poster = info.get("posterPath")
    title = info.get("title") or info.get("originalTitle") or "?"
    return {
        "id": title_id,
        "title": title,
        "originalTitle": info.get("originalTitle") or title,
        "year": info.get("year"),
        "poster": "https://fwcdn.pl/fpo" + poster.replace("$", "3") if poster else "",
        "rating": vote.get("rate") or 0,
        "favorite": bool(vote.get("favorite")),
        "comment": vote.get("comment") or "",
        "ratedAt": vote.get("timestamp") or 0,
        "link": f"https://www.filmweb.pl/{kind}/x-1-{title_id}",
    }


def fetch_ratings(username):
    """Saves the latest ratings of a public profile. Nothing is written if any request fails."""
    username = username.strip()
    if not username:
        raise PanelError("filmweb_no_user")
    try:
        account = filmweb_get(f"users/{urllib.parse.quote(username, safe='')}/id")
    except urllib.error.HTTPError as error:
        if error.code not in (400, 404):
            raise
        account = None
    if not account or not account.get("userId"):
        raise PanelError("filmweb_unknown_user", detail=username)

    user_id = account["userId"]
    result = {"user": account.get("name", username), "fetchedAt": datetime.now().astimezone().isoformat(timespec="minutes")}
    with ThreadPoolExecutor(4) as pool:
        for kind, key in FILMWEB_KINDS.items():
            votes = (filmweb_get(f"users/{user_id}/votes/{kind}") or {}).get("votes", [])
            ids = [vote["id"]["id"] if isinstance(vote["id"], dict) else vote["id"] for vote in votes[:RATINGS_PER_KIND]]
            titles = list(pool.map(lambda title_id, kind=kind: fetch_title(user_id, kind, title_id), ids))
            result[key] = sorted(titles, key=lambda title: -title["ratedAt"])
    write_data(RATINGS_FILE, "RATINGS", result)
    return result


# ---------- News ----------
def text_field(data, key):
    return str(data.get(key) or "").strip()


def validate_link(url):
    has_scheme = re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I)
    if has_scheme and not re.match(r"^(https?|mailto):", url, re.I):
        raise PanelError("bad_link")
    return url


def save_image(data_url):
    match = re.match(r"data:image/(png|jpeg|gif|webp);base64,(.+)$", data_url, re.S)
    if not match:
        raise PanelError("bad_image")
    try:
        content = base64.b64decode(match[2], validate=True)
    except binascii.Error:
        raise PanelError("bad_image") from None
    os.makedirs(os.path.join(ROOT, "images"), exist_ok=True)
    path = f"images/{secrets.token_hex(6)}.{match[1].replace('jpeg', 'jpg')}"
    with open(os.path.join(ROOT, path), "wb") as file:
        file.write(content)
    return path


def save_news(data):
    """Adds an item, or updates the one with the given id."""
    title, text, date = text_field(data, "title"), text_field(data, "text"), text_field(data, "date")
    title_en, text_en = text_field(data, "titleEn"), text_field(data, "textEn")
    if not title or not text:
        raise PanelError("missing_text")
    if bool(title_en) != bool(text_en):
        raise PanelError("incomplete_english")
    try:
        datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        raise PanelError("bad_date") from None

    news = read_data(NEWS_FILE, [])
    existing = next((item for item in news if item["id"] == data.get("id")), None)
    item = {"id": existing["id"] if existing else secrets.token_hex(4), "date": date, "title": title, "text": text,
            "image": "", "link": validate_link(text_field(data, "link")), "linkText": text_field(data, "linkText")}
    if title_en:
        item["en"] = {"title": title_en, "text": text_en, "linkText": text_field(data, "linkTextEn")}
    if data.get("upload"):
        item["image"] = save_image(data["upload"])
    elif existing and not data.get("removeImage"):
        item["image"] = existing.get("image", "")
        if existing.get("art"):
            item["art"] = existing["art"]

    news = [item if entry is existing else entry for entry in news] if existing else [item] + news
    news.sort(key=lambda entry: entry["date"], reverse=True)
    write_data(NEWS_FILE, "NEWS", news)
    return news


def delete_news(data):
    news = [item for item in read_data(NEWS_FILE, []) if item["id"] != data.get("id")]
    write_data(NEWS_FILE, "NEWS", news)
    return news


# ---------- Publishing ----------
def git(*args):
    try:
        result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, timeout=90,
                                env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
    except subprocess.TimeoutExpired:
        raise PanelError("publish_timeout", 504) from None
    if result.returncode:
        raise PanelError("publish_failed", 502, (result.stderr.strip() or result.stdout.strip())[-300:])
    return result.stdout


def commit_message(files):
    news = any(name == NEWS_FILE or name.startswith("images/") for name in files)
    ratings = RATINGS_FILE in files
    other = any(name not in (NEWS_FILE, RATINGS_FILE) and not name.startswith("images/") for name in files)
    if other or not (news or ratings):
        return "Update site content"
    return "Update news and Filmweb ratings" if news and ratings else "Update news" if news else "Update Filmweb ratings"


def publish():
    """Commits changes to tracked files and new images, then pushes. Other new files are left alone."""
    git("add", "-u")
    if os.path.isdir(os.path.join(ROOT, "images")):
        git("add", "images")
    staged = git("diff", "--cached", "--name-only").split()
    if staged:
        git("commit", "-m", commit_message(staged))
    git("push", "origin", "main")
    return {"published": len(staged)}


# ---------- HTTP server ----------
ACTIONS = {
    "/api/news/save": save_news,
    "/api/news/delete": delete_news,
    "/api/ratings": lambda data: fetch_ratings(text_field(data, "user")),
    "/api/publish": lambda data: publish(),
}


class PanelHandler(SimpleHTTPRequestHandler):
    """Serves the site preview and the panel API. The Host check and the token keep other websites out."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def is_local(self):
        return self.headers.get("Host") in (f"127.0.0.1:{PORT}", f"localhost:{PORT}")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def respond(self, status, body, content_type="application/json"):
        payload = body.encode()
        self.send_response(status)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def respond_error(self, code, status=400, detail=""):
        self.respond(status, json.dumps({"error": code, "detail": detail}))

    def do_GET(self):
        if not self.is_local():
            return self.send_error(403)
        if self.path.split("?")[0] == "/panel":
            with open(os.path.join(ROOT, "tools", "panel.html"), encoding="utf-8") as file:
                return self.respond(200, file.read().replace("%TOKEN%", TOKEN), "text/html")
        return super().do_GET()

    def do_POST(self):
        if not self.is_local() or not secrets.compare_digest(self.headers.get("X-Token", ""), TOKEN):
            return self.send_error(403)
        action = ACTIONS.get(self.path)
        if not action:
            return self.send_error(404)
        try:
            length = int(self.headers.get("Content-Length", 0))
            if length > MAX_BODY_BYTES:
                self.close_connection = True
                raise PanelError("too_large", 413)
            data = json.loads(self.rfile.read(length))
            with WRITE_LOCK:
                result = action(data)
            return self.respond(200, json.dumps(result))
        except PanelError as error:
            return self.respond_error(error.code, error.status, error.detail)
        except (urllib.error.URLError, TimeoutError):
            return self.respond_error("filmweb_down", 502)
        except (ValueError, KeyError, TypeError, AttributeError):
            return self.respond_error("bad_request")

    def log_message(self, *args):
        """Keeps the terminal window quiet."""


def main():
    if "--fetch" in sys.argv:
        user = read_data(RATINGS_FILE, {}).get("user", "")
        if not user:
            sys.exit("Set the Filmweb username in the panel first.")
        ratings = fetch_ratings(user)
        print("Fetched:", ", ".join(f"{len(ratings[key])} {key}" for key in FILMWEB_KINDS.values()))
        return

    url = f"http://127.0.0.1:{PORT}/panel"
    try:
        server = ThreadingHTTPServer(("127.0.0.1", PORT), PanelHandler)
    except OSError:
        sys.exit(f"Port {PORT} is in use. The panel is probably already running: {url}")
    print(f"Panel running at {url}\nClose this window to stop it.")
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
