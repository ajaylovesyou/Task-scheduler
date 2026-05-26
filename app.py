# Task Scheduler.
# Using python BY Ajay Kushwaha 🍓🦢
# Run: python3 app.py  →  GUI at http://localhost:5000

import time
import os
import threading
from flask import Flask, jsonify, request, render_template


tasks = []

def show_task():
     if len(tasks) == 0:
          print("No tasks Available !")
     else: 
          for index,task in enumerate(tasks, start=1):
                hours = task['interval'] // 3600
                minutes = (task['interval'] % 3600) // 60
                print(f"{index}. {task['name']} --> {hours} Hour(s) {minutes} Minute(s)")

# this is the coreee function of thee projectttt ( Heartttt❤️ )
def scheduler_loop():
    print("Scheduler started")
    while True:
        current_time = time.time()
        for task in tasks:
            if current_time - task["last_run"] >= task["interval"]:
                run_task(task)
                task["last_run"] = current_time
        time.sleep(60)

def add_task():
    while True:
            print("Add the task in the scheduler \n ")
            task_name = input("Enter the task Name : ")
            hours = int(input("Enter Hours : "))
            minutes = int(input("Enter Minutes : "))
            interval = (hours * 3600) + (minutes * 60)
            task = {
            "name": task_name,
            "interval": interval,
            "last_run": time.time()
            }
            tasks.append(task)
            print("Task is Added successfully ! \n  ")
            choice = input("Want to add another Task? (y/n) ")
            if choice == 'y':
                continue
            else:
                break

def run_task(task):
    # print("The program is running 🏃💨") # testing print****
    print(f"{task['name']} is running")
    log_task(task['name'])

def remove_task():
    if len(tasks) == 0:
        print("No tasks available to remove")
    else:
        show_task()
        task_number = int(input("Enter task number to remove : "))
        tasks.pop(task_number - 1)
        print("Task removed successfully!!!!")

def log_task(task_name):
    current_time = time.strftime("%I:%M:%S %p")
    file = open("logs.txt", "a")
    file.write(f"[{current_time}] {task_name} task executed\n")
    file.close()



BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(__name__, template_folder=os.path.join(BASE_DIR, "templates"), static_folder=os.path.join(BASE_DIR, "static"))

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    result = []
    for i, task in enumerate(tasks):
        hours   = task["interval"] // 3600
        minutes = (task["interval"] % 3600) // 60
        result.append({"id": i, "name": task["name"], "hours": hours, "minutes": minutes, "interval": task["interval"]})
    return jsonify(result)

@app.route("/api/tasks", methods=["POST"])
def api_add_task():
    data     = request.get_json()
    name     = data.get("name", "").strip()
    hours    = int(data.get("hours",   0))
    minutes  = int(data.get("minutes", 0))
    interval = (hours * 3600) + (minutes * 60)
    if not name:
        return jsonify({"error": "Task name is required"}), 400
    if interval <= 0:
        return jsonify({"error": "Interval must be greater than zero"}), 400
    tasks.append({"name": name, "interval": interval, "last_run": time.time()})
    return jsonify({"message": f"Task '{name}' added successfully"}), 201

@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def api_remove_task(task_id):
    if task_id < 0 or task_id >= len(tasks):
        return jsonify({"error": "Task not found"}), 404
    removed = tasks.pop(task_id)
    return jsonify({"message": f"Task '{removed['name']}' removed"})

@app.route("/api/tasks/<int:task_id>/run", methods=["POST"])
def api_run_task(task_id):
    if task_id < 0 or task_id >= len(tasks):
        return jsonify({"error": "Task not found"}), 404
    task = tasks[task_id]
    run_task(task)
    return jsonify({"message": f"Task '{task['name']}' executed"})

_scheduler_thread = None

@app.route("/api/scheduler/start", methods=["POST"])
def api_start_scheduler():
    global _scheduler_thread
    if _scheduler_thread and _scheduler_thread.is_alive():
        return jsonify({"message": "Scheduler is already running"})
    _scheduler_thread = threading.Thread(target=scheduler_loop, daemon=True)
    _scheduler_thread.start()
    return jsonify({"message": "Scheduler started"})

@app.route("/api/scheduler/status", methods=["GET"])
def api_scheduler_status():
    running = _scheduler_thread is not None and _scheduler_thread.is_alive()
    return jsonify({"running": running})

@app.route("/api/logs", methods=["GET"])
def api_get_logs():
    log_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logs.txt")
    if not os.path.exists(log_path):
        return jsonify({"logs": []})
    with open(log_path, "r") as f:
        lines = f.readlines()
    return jsonify({"logs": [l.strip() for l in lines[-50:]]})



@app.route("/api/logs/clear", methods=["POST"])
def api_clear_logs():
    log_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "logs.txt")
    open(log_path, "w").close()
    return jsonify({"message": "Logs cleared"})


if __name__ == "__main__":  #EveryThing will beee controlled fromm hereeee....❤️‍🔥❤️‍🔥
    import webbrowser
    print("🚀  Task Scheduler GUI → http://localhost:5000")
    threading.Timer(1.2, lambda: webbrowser.open("http://localhost:5000")).start()
    app.run(debug=False, use_reloader=False, port=5000)