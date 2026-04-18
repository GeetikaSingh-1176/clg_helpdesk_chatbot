import sqlite3

# ==============================
# 🧱 INIT DATABASE
# ==============================
def init_db():
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS chats (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT,
        message TEXT,
        reply TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS faqs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question TEXT,
        answer TEXT
    )
    """)

    conn.commit()
    conn.close()


# ==============================
# 💾 SAVE CHAT
# ==============================
def save_chat(username, message, reply):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    cursor = conn.cursor()

    cursor.execute(
        "INSERT INTO chats (username, message, reply) VALUES (?, ?, ?)",
        (username, message, reply)
    )

    conn.commit()
    conn.close()


# ==============================
# 📜 GET HISTORY
# ==============================
def get_history(username):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    cursor = conn.cursor()

    cursor.execute(
        "SELECT message, reply FROM chats WHERE username=?",
        (username,)
    )

    data = cursor.fetchall()
    conn.close()

    return data or []


# ==============================
# 🗑️ DELETE HISTORY
# ==============================
def delete_history(username):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    cursor = conn.cursor()

    cursor.execute("DELETE FROM chats WHERE username=?", (username,))

    conn.commit()
    conn.close()


# ==============================
# 👤 CREATE ADMIN
# ==============================
def create_admin():
    conn = sqlite3.connect("chat.db")
    cursor = conn.cursor()

    try:
        cursor.execute(
            "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
            ("admin", "admin123", "admin")
        )
    except:
        pass  # already exists

    conn.commit()
    conn.close()


# ==============================
# 📚 FAQ FUNCTIONS
# ==============================
def get_faqs():
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("SELECT question, answer FROM faqs")
    data = c.fetchall()

    conn.close()
    return data or []


def add_faq(question, answer):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("INSERT INTO faqs (question, answer) VALUES (?, ?)", (question, answer))

    conn.commit()
    conn.close()


def delete_faq(question):
    conn = sqlite3.connect("chat.db", timeout=10, check_same_thread=False)
    c = conn.cursor()

    c.execute("DELETE FROM faqs WHERE question=?", (question,))

    conn.commit()
    conn.close()