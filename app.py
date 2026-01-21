import sqlite3
import datetime
import requests
from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app)

# --- 設定區 ---
MODEL_NAME = "gpt-oss:20b-cloud"  # 請確認你的 Ollama 模型名稱
OLLAMA_API = "http://localhost:11434/api/chat"
DB_FILE = "users.db"
ADMIN_USERS = ["1080227"]

print(f"✅ 系統啟動，使用模型：{MODEL_NAME}")

def init_db():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS users 
                 (username TEXT PRIMARY KEY, password_hash TEXT, role TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS vocabulary 
                 (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                  username TEXT, word TEXT, meaning TEXT)''')
    conn.commit()
    conn.close()

init_db()

@app.route('/api/register', methods=['POST'])
def register():
    d = request.json
    u, p = d.get('username'), d.get('password')
    if not u or not p: return jsonify({"success": False, "message": "空白"})
    role = "admin" if u.lower() in ADMIN_USERS else "user"
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    try:
        c.execute("INSERT INTO users VALUES (?, ?, ?)", (u, generate_password_hash(p), role))
        conn.commit()
        return jsonify({"success": True, "message": f"註冊成功: {role}"})
    except: return jsonify({"success": False, "message": "帳號已存在"})
    finally: conn.close()

@app.route('/api/login', methods=['POST'])
def login():
    d = request.json
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("SELECT password_hash, role FROM users WHERE username = ?", (d.get('username'),))
    user = c.fetchone()
    conn.close()
    if user and check_password_hash(user[0], d.get('password')):
        return jsonify({"success": True, "role": user[1]})
    return jsonify({"success": False, "message": "失敗"})

@app.route('/api/vocab/list', methods=['POST'])
def get_vocab():
    u = request.json.get('username')
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("SELECT id, word, meaning FROM vocabulary WHERE username = ? ORDER BY id DESC", (u,))
    rows = c.fetchall()
    conn.close()
    return jsonify([{"id":r[0], "word":r[1], "meaning":r[2]} for r in rows])

@app.route('/api/vocab/add', methods=['POST'])
def add_vocab():
    d = request.json
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("INSERT INTO vocabulary (username, word, meaning) VALUES (?, ?, ?)", (d['username'], d['word'], d['meaning']))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/vocab/delete', methods=['POST'])
def del_vocab():
    conn = sqlite3.connect(DB_FILE)
    c = conn.cursor()
    c.execute("DELETE FROM vocabulary WHERE id = ?", (request.json.get('id'),))
    conn.commit()
    conn.close()
    return jsonify({"success": True})

@app.route('/api/vocab/ai_define', methods=['POST'])
def ai_define():
    w = request.json.get('word')
    prompt = f"解釋單字「{w}」。格式：1.中文意思 2.一個英文例句。直接給內容不要廢話。"
    try:
        r = requests.post(OLLAMA_API, json={"model": MODEL_NAME, "messages": [{"role": "user", "content": prompt}], "stream": False})
        return jsonify({"definition": r.json().get('message', {}).get('content', '')})
    except: return jsonify({"definition": "AI 連線失敗"})

@app.route('/api/chat', methods=['POST'])
def chat():
    d = request.json
    sys_p = f"今天是 {datetime.date.today()}。若含日期事項，最後一行加：|||YYYY-MM-DD|事項|||"
    try:
        r = requests.post(OLLAMA_API, json={"model": MODEL_NAME, "messages": [{"role": "system", "content": sys_p}, {"role": "user", "content": d.get('message')}], "stream": False})
        rep = r.json().get('message', {}).get('content', '')
    except: rep = "Error"
    evt = None
    if "|||" in rep:
        try:
            p = rep.split("|||")
            rep = p[0].strip()
            evt_d = p[1].split("|")
            evt = {"date": evt_d[0].strip(), "content": evt_d[1].strip()}
            rep += "\n(已建立按鈕👇)"
        except: pass
    return jsonify({"reply": rep, "suggested_event": evt})

if __name__ == '__main__':
    app.run(debug=True, port=5000)