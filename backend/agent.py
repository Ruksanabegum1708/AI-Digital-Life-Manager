import ollama
import json
import os
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory
from pathlib import Path

app = Flask(__name__)

FILE_NAME = "AI Digital Life Manager.json"
FRONTEND = Path(__file__).parent.parent / "frontend"

def load():
    if os.path.exists(FILE_NAME):
        return json.load(open(FILE_NAME))
    return {"tasks": [], "memory": []}

def save(data):
    json.dump(data, open(FILE_NAME, "w"), indent=2)

@app.route("/")
def home():
    return send_from_directory(FRONTEND, "index.html")

@app.route("/css/<path:filename>")
def css(filename):
    return send_from_directory(FRONTEND / "css", filename)

@app.route("/js/<path:filename>")
def js(filename):
    return send_from_directory(FRONTEND / "js", filename)

@app.route("/images/<path:filename>")
def images(filename):
    return send_from_directory(FRONTEND / "images", filename)

@app.route("/tasks", methods=["GET"])
def get_tasks():
    return jsonify(load()["tasks"])

@app.route("/tasks", methods=["POST"])
def add_task():
    b = request.json
    data = load()
    data["tasks"].append({
        "id": int(datetime.now().timestamp() * 1000),
        "title": b["title"],
        "date": b["date"],
        "time": b["time"],
        "completed": False
    })
    save(data)
    return jsonify({"status": "Task added"})

@app.route("/tasks/<task_id>", methods=["PATCH"])
def update_task(task_id):
    b = request.json
    data = load()
    for t in data["tasks"]:
        if str(t["id"]) == str(task_id):
            t.update(b)
            print(f"✅ Updated: {t['title']} → {t}")
    save(data)
    return jsonify({"status": "updated"})

@app.route("/tasks/<task_id>", methods=["DELETE"])
def delete_task(task_id):
    data = load()
    before = len(data["tasks"])
    data["tasks"] = [t for t in data["tasks"] if str(t["id"]) != str(task_id)]
    after = len(data["tasks"])
    print(f"🗑 Deleted: {before - after} task(s)")
    save(data)
    return jsonify({"status": "deleted"})

history = []

@app.route("/chat", methods=["POST"])
def chat():
    message = request.json["message"]
    data = load()
    now = datetime.now().strftime("%Y-%m-%d %H:%M (%A)")
    today = datetime.now().strftime("%Y-%m-%d")

    context = f"Today: {now}\n\nUser Tasks:\n"
    for t in data["tasks"]:
        status = "✅" if t["completed"] else "⏳"
        context += f"{status} {t['title']} | {t['date']} {t['time']}\n"

    history.append({"role": "user", "content": message})

    response = ollama.chat(
        model="qwen2.5:7b",
        messages=[
            {
                "role": "system",
                "content": f"""You are LifeOS, a personal AI life manager.
Help user manage tasks and daily life. Be short and friendly.

{context}

IMPORTANT: If the user mentions a task, exam, meeting or event they need to do,
extract it and reply in this exact format at the end of your response:

SAVE_TASK: title=<task title>, date=<YYYY-MM-DD>, time=<HH:MM>

If no task to save, don't include SAVE_TASK line.
Today's date is {today}.
"""
            },
            *history
        ]
    )

    reply = response["message"]["content"]
    history.append({"role": "assistant", "content": reply})

    if "SAVE_TASK:" in reply:
        try:
            task_line = reply.split("SAVE_TASK:")[-1].strip().split("\n")[0]
            parts = {}
            for part in task_line.split(","):
                key, value = part.strip().split("=")
                parts[key.strip()] = value.strip()

            data = load()
            data["tasks"].append({
                "id": int(datetime.now().timestamp() * 1000),
                "title": parts.get("title", "Task from chat"),
                "date": parts.get("date", today),
                "time": parts.get("time", "09:00"),
                "completed": False
            })
            save(data)

            reply = reply.split("SAVE_TASK:")[0].strip()
            reply += "\n\n✅ I've saved this to your tasks!"
        except:
            pass

    return jsonify({"reply": reply})

@app.route("/chat/reset", methods=["POST"])
def reset_chat():
    history.clear()
    return jsonify({"status": "reset"})

@app.route("/reminders", methods=["GET"])
def get_reminders():
    data = load()
    now = datetime.now()
    current_date = now.strftime("%Y-%m-%d")
    current_time = now.strftime("%H:%M")
    due = []
    for task in data["tasks"]:
        if (
            not task["completed"] and
            task.get("date") == current_date and
            task.get("time") == current_time
        ):
            due.append(task)
    return jsonify(due)


@app.route("/memory", methods=["POST"])
def save_memory():
    fact = request.json.get("fact", "")
    data = load()
    data["memory"].append(fact)
    save(data)
    return jsonify({"status": "Remembered"})

if __name__ == "__main__":
    print("🧠 LifeOS running at http://127.0.0.1:8000")
    app.run(port=8000, debug=True)