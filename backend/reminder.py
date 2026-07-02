import time
import json
import os
from datetime import datetime

FILE = "tasks.json"


def load():
    if os.path.exists(FILE):
        return json.load(open(FILE))
    return {"tasks": []}


def check_reminders():
    data = load()
    now = datetime.now()
    current_date = now.strftime("%Y-%m-%d")
    current_time = now.strftime("%H:%M")

    for task in data["tasks"]:
        if (
            not task["completed"] and
            task["date"] == current_date and
            task["time"] == current_time
        ):
            print(f"🔔 REMINDER: {task['title']} is due now!")


if __name__ == "__main__":
    print("🔔 Reminder service running...")
    while True:
        check_reminders()
        time.sleep(30)