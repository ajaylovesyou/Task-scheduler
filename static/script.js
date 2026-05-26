// Task Scheduler — script.js
// Every button is wired. Every section is functional.


const taskNameInput   = document.getElementById("taskName");
const hoursInput      = document.getElementById("taskHours");
const minutesInput    = document.getElementById("taskMinutes");
const btnAddTask      = document.getElementById("btnAddTask");
const taskList        = document.getElementById("taskList");
const emptyState      = document.getElementById("emptyState");
const taskCount       = document.getElementById("taskCount");

const taskNameInput2  = document.getElementById("taskName2");
const hoursInput2     = document.getElementById("taskHours2");
const minutesInput2   = document.getElementById("taskMinutes2");
const btnAddTask2     = document.getElementById("btnAddTask2");
const taskList2       = document.getElementById("taskList2");
const emptyState2     = document.getElementById("emptyState2");
const taskCount2      = document.getElementById("taskCount2");

const btnStartSched   = document.getElementById("btnStartScheduler");
const btnRefreshLogs  = document.getElementById("btnRefreshLogs");
const btnClearLogs    = document.getElementById("btnClearLogs");
const logTerminal     = document.getElementById("logTerminal");
const toast           = document.getElementById("toast");
const statusDot       = document.getElementById("statusDot");
const statusLabel     = document.getElementById("statusLabel");
const clockDisplay    = document.getElementById("clockDisplay");
const statTotal       = document.getElementById("statTotal");
const statScheduler   = document.getElementById("statScheduler");
const statLogs        = document.getElementById("statLogs");
const logCount        = document.getElementById("logCount");
const pageTitle       = document.getElementById("pageTitle");
const pageSub         = document.getElementById("pageSub");


const sectionMeta = {
  dashboard: { title: "Dashboard",      sub: "Overview of your scheduled tasks" },
  tasks:     { title: "Tasks",          sub: "Manage all your scheduled tasks"  },
  logs:      { title: "Execution Log",  sub: "History of all task executions"   },
};


function showSection(name, el) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  document.getElementById("section-" + name).classList.add("active");
  if (el) el.classList.add("active");
  pageTitle.textContent = sectionMeta[name].title;
  pageSub.textContent   = sectionMeta[name].sub;

  if (name === "tasks")  { loadTasks(); }
  if (name === "logs")   { loadLogs();  }
}


function updateClock() {
  const n = new Date();
  clockDisplay.textContent =
    String(n.getHours()).padStart(2,"0") + ":" +
    String(n.getMinutes()).padStart(2,"0") + ":" +
    String(n.getSeconds()).padStart(2,"0");
}
setInterval(updateClock, 1000);
updateClock();


let toastTimer = null;
function showToast(msg, type = "success") {
  toast.textContent = msg;
  toast.className = "toast show " + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3000);
}


async function apiFetch(path, opts = {}) {
  try {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" }, ...opts,
    });
    return await res.json();
  } catch {
    return { error: "Server unreachable" };
  }
}

function esc(s) {
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}

function makeTaskCard(task, index) {
  const card = document.createElement("div");
  card.className = "task-card";
  const h = task.hours > 0   ? task.hours   + "h " : "";
  const m = task.minutes > 0 ? task.minutes + "m"  : "";
  card.innerHTML = `
    <span class="task-num">${index + 1}</span>
    <div class="task-info">
      <div class="task-name">${esc(task.name)}</div>
      <div class="task-time">Every ${h}${m}</div>
    </div>
    <div class="task-actions">
      <button class="btn-run"    data-id="${task.id}">▶ Run</button>
      <button class="btn-remove" data-id="${task.id}">Remove</button>
    </div>
  `;
  card.querySelector(".btn-run").addEventListener("click",    () => runTask(task.id));
  card.querySelector(".btn-remove").addEventListener("click", () => removeTask(task.id));
  return card;
}


function renderInto(container, empty, counter, tasks) {
  container.querySelectorAll(".task-card").forEach(e => e.remove());
  const none = !tasks || tasks.length === 0;
  empty.style.display = none ? "flex" : "none";
  if (counter) counter.textContent = none ? "0" : tasks.length;
  if (statTotal) statTotal.textContent = none ? "0" : tasks.length;
  if (!none) tasks.forEach((t, i) => container.appendChild(makeTaskCard(t, i)));
}


async function loadTasks() {
  const data = await apiFetch("/api/tasks");
  if (data.error) return;
  renderInto(taskList,  emptyState,  taskCount,  data);
  renderInto(taskList2, emptyState2, taskCount2, data);
}


async function doAddTask(nameEl, hoursEl, minEl, btn) {
  const name    = nameEl.value.trim();
  const hours   = parseInt(hoursEl.value)  || 0;
  const minutes = parseInt(minEl.value)    || 0;

  if (!name)                        { showToast("Please enter a task name.", "error"); return; }
  if (hours === 0 && minutes === 0) { showToast("Interval must be greater than zero.", "error"); return; }

  btn.disabled = true; btn.textContent = "Adding...";
  const res = await apiFetch("/api/tasks", {
    method: "POST", body: JSON.stringify({ name, hours, minutes }),
  });
  btn.disabled = false; btn.textContent = btn === btnAddTask ? "Add Task" : "+ Add Task";

  if (res.error) { showToast(res.error, "error"); return; }
  showToast("✓ " + res.message, "success");
  nameEl.value = ""; hoursEl.value = "0"; minEl.value = "5";
  await loadTasks();
}

btnAddTask.addEventListener("click",  () => doAddTask(taskNameInput,  hoursInput,  minutesInput,  btnAddTask));
btnAddTask2.addEventListener("click", () => doAddTask(taskNameInput2, hoursInput2, minutesInput2, btnAddTask2));
taskNameInput.addEventListener("keydown",  e => { if (e.key === "Enter") btnAddTask.click(); });
taskNameInput2.addEventListener("keydown", e => { if (e.key === "Enter") btnAddTask2.click(); });


async function removeTask(id) {
  const res = await apiFetch(`/api/tasks/${id}`, { method: "DELETE" });
  if (res.error) { showToast(res.error, "error"); return; }
  showToast("✓ " + res.message, "success");
  await loadTasks();
}


async function runTask(id) {
  const res = await apiFetch(`/api/tasks/${id}/run`, { method: "POST" });
  if (res.error) { showToast(res.error, "error"); return; }
  showToast("▶ " + res.message, "success");
  await loadLogs();
}


async function updateSchedulerStatus() {
  const res = await apiFetch("/api/scheduler/status");
  const running = res.running;
  statusDot.className       = "status-dot" + (running ? " running" : "");
  statusLabel.textContent   = running ? "Running" : "Idle";
  statScheduler.textContent = running ? "Running" : "Idle";
  btnStartSched.textContent = running ? "● Running" : "▶ Start Scheduler";
  btnStartSched.disabled    = running;
}

btnStartSched.addEventListener("click", async () => {
  const res = await apiFetch("/api/scheduler/start", { method: "POST" });
  showToast("⚡ " + res.message, "success");
  await updateSchedulerStatus();
});


async function loadLogs() {
  const res = await apiFetch("/api/logs");
  if (res.error || !res.logs) return;

  const logs = res.logs;
  if (statLogs)  statLogs.textContent  = logs.length;
  if (logCount)  logCount.textContent  = logs.length + " entries";

  if (logs.length === 0) {
    logTerminal.innerHTML = '<span class="log-empty">No logs yet — run a task to see activity here.</span>';
    return;
  }

  logTerminal.innerHTML = "";
  [...logs].reverse().forEach(line => {
    const row = document.createElement("div");
    row.className = "log-row";
    const match = line.match(/^\[(.+?)\]\s+(.+)\s+task executed$/);
    if (match) {
      row.innerHTML = `<span class="log-time">${esc(match[1])}</span><span class="log-task-name">${esc(match[2])}</span><span class="log-action">executed</span>`;
    } else {
      row.innerHTML = `<span class="log-action">${esc(line)}</span>`;
    }
    logTerminal.appendChild(row);
  });
}


btnClearLogs.addEventListener("click", async () => {
  const res = await apiFetch("/api/logs/clear", { method: "POST" });
  if (res.error) { showToast(res.error, "error"); return; }
  showToast("✓ Logs cleared", "success");
  await loadLogs();
});

btnRefreshLogs.addEventListener("click", loadLogs);


setInterval(async () => {
  await loadTasks();
  await updateSchedulerStatus();
  await loadLogs();
}, 15000);


(async () => {
  await loadTasks();
  await updateSchedulerStatus();
  await loadLogs();
})();