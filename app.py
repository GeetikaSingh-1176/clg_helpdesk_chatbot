from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import sqlite3

from model import get_response
from database import (
    init_db, save_chat, get_history,
    create_admin, get_faqs, add_faq, delete_faq,
    delete_history   # 👈 ADD THIS
)

app = Flask(__name__)
CORS(app)


# ==============================
# 🔐 LOGIN
# ==============================
@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute(
        "SELECT role FROM users WHERE username=? AND password=?",
        (data.get("username"), data.get("password"))
    )

    user = c.fetchone()
    conn.close()

    if user:
        return jsonify({"status": "success", "role": user[0]})
    return jsonify({"status": "fail"})


# ==============================
# 📝 REGISTER
# ==============================
@app.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    try:
        c.execute(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            (data.get("username"), data.get("password"), "user")
        )
        conn.commit()
        return jsonify({"status": "success"})
    except:
        return jsonify({"status": "fail"})


# ==============================
# 💬 CHAT
# ==============================
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()

    user_message = data.get("message", "").strip()
    username = data.get("username", "guest")

    if not user_message:
        return jsonify({"reply": "Please enter a message."})

    reply = get_response(user_message, username)

    try:
        save_chat(username, user_message, reply)
    except Exception as e:
        print("DB ERROR:", e)

    return jsonify({"reply": reply})


# ==============================
# 📜 HISTORY
# ==============================
@app.route("/history/<username>")
def history(username):
    return jsonify(get_history(username))


@app.route("/delete_history/<username>", methods=["DELETE"])
def delete_chat(username):
    delete_history(username)
    return jsonify({"message": "History deleted"})


# ==============================
# 📊 STATS
# ==============================
@app.route("/stats")
def stats():
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("SELECT COUNT(*) FROM users")
    users = c.fetchone()[0]

    c.execute("SELECT COUNT(*) FROM chats")
    chats = c.fetchone()[0]

    conn.close()

    return jsonify({"users": users, "chats": chats})


# ==============================
# 📈 CHAT GROWTH
# ==============================
@app.route("/chat_stats")
def chat_stats():
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("""
        SELECT DATE(rowid), COUNT(*) 
        FROM chats 
        GROUP BY DATE(rowid)
    """)

    data = c.fetchall()
    conn.close()

    return jsonify(data)


# ==============================
# 👥 USERS
# ==============================
@app.route("/users")
def users():
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("SELECT username, role FROM users")
    data = c.fetchall()

    conn.close()
    return jsonify(data)


@app.route("/delete_user/<username>", methods=["DELETE"])
def delete_user_api(username):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("DELETE FROM users WHERE username=?", (username,))
    conn.commit()
    conn.close()

    return jsonify({"message": "User deleted"})


# ==============================
# 📚 FAQ APIs
# ==============================
@app.route("/faqs")
def faqs_api():
    return jsonify(get_faqs())


@app.route("/add_faq", methods=["POST"])
def add_faq_api():
    data = request.get_json()
    add_faq(data["question"], data["answer"])
    return jsonify({"status": "success"})


@app.route("/delete_faq/<question>", methods=["DELETE"])
def delete_faq_api(question):
    delete_faq(question)
    return jsonify({"status": "deleted"})


# ==============================
# 🚀 RUN
# ==============================
# @app.route("/")
# def home():
#     return "✅ Backend running"
@app.route("/")
def home():
    return send_from_directory("static", "login.html")

@app.route("/<path:path>")
def serve_static(path):
    return send_from_directory("static", path)    

# if __name__ == "__main__":
#     init_db()
#     create_admin()
#     app.run(debug=True, use_reloader=False)
if __name__ == "__main__":
    init_db()
    create_admin()
    # app.run(host="0.0.0.0", port=5000)
    app.run(host="0.0.0.0", port=7860)