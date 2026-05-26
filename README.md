# Task Scheduler 🍓🦢

A simple yet powerful task scheduler built with Python and Flask. Schedule tasks to run at custom intervals, manage them through a clean web interface, and track execution history — all from your browser.

---

## Features

- **Add Tasks** — Give a task a name and set how often it should run (hours & minutes)
- **Task Queue** — View all your scheduled tasks in one place
- **Manual Run** — Trigger any task instantly with the Run button
- **Auto Scheduler** — Start the background scheduler to run tasks automatically at their set intervals
- **Execution Log** — See a full history of every task that has run, with timestamps
- **Clear Logs** — Wipe the log history whenever you want
- **Live Clock** — Real-time clock in the top bar

---

## Tech Stack

- **Backend** — Python, Flask
- **Frontend** — HTML, CSS, JavaScript (vanilla)
- **Logging** — Plain text file (`logs.txt`)

---

## Project Structure

```
TaskScheduler/
├── static/
│   ├── style.css       # Styling
│   └── script.js       # Frontend logic
├── templates/
│   └── index.html      # Main UI
├── app.py              # Flask server + scheduler logic
├── logs.txt            # Auto-created on first run
└── README.md
```

---

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/your-username/TaskScheduler.git
cd TaskScheduler
```

### 2. Install dependencies

```bash
pip install flask
```

### 3. Run the app

```bash
python3 app.py
```

### 4. Open in browser

```
http://localhost:5000
```

The browser will open automatically.

---

## How to Use

1. **Add a task** — Enter a task name and set the interval (e.g. 0 hours, 5 minutes)
2. **Run manually** — Click the **Run** button next to any task to execute it right away
3. **Start the scheduler** — Click **Start Scheduler** in the top bar to let tasks run automatically at their intervals
4. **Check logs** — Go to the **Logs** tab to see a full history of executions
5. **Remove a task** — Click **Remove** next to any task to delete it from the queue

---

## Screenshots

> Coming soon

---

## Author

**Ajay Kushwaha**  
Built with Python 🐍

---

## License

This project is open source and available under the [MIT License](LICENSE).