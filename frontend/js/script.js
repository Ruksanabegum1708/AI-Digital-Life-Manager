const API = "http://127.0.0.1:8000";

const greeting = document.getElementById("greeting");
const todayDate = document.getElementById("todayDate");
const taskTitle = document.getElementById("taskTitle");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchTask = document.getElementById("searchTask");
const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");
const aiMessage = document.getElementById("aiMessage");
const darkModeBtn = document.getElementById("darkModeBtn");

let tasks = [];

// GREETING + CLOCK
function updateGreeting() {
    let hour = new Date().getHours();
    let name = localStorage.getItem("LifeOSName") || "Buddy";
    if (hour < 12) greeting.innerHTML = "Good Morning, " + name + " 👋";
    else if (hour < 18) greeting.innerHTML = "Good Afternoon, " + name + " 👋";
    else greeting.innerHTML = "Good Evening, " + name + " 👋";
}
updateGreeting();

todayDate.innerHTML = new Date().toDateString();

function updateClock() {
    let clock = document.getElementById("liveClock");
    if (!clock) {
        clock = document.createElement("p");
        clock.id = "liveClock";
        clock.style.color = "gray";
        clock.style.marginTop = "5px";
        document.querySelector(".header div").appendChild(clock);
    }
    clock.innerHTML = "🕒 " + new Date().toLocaleTimeString();
}
updateClock();
setInterval(updateClock, 1000);

// DARK MODE
if (localStorage.getItem("LifeOSDarkMode") === "true") {
    document.body.classList.add("dark");
}

darkModeBtn.addEventListener("click", function () {
    document.body.classList.toggle("dark");
    localStorage.setItem("LifeOSDarkMode", document.body.classList.contains("dark"));
});

// LOAD TASKS
async function loadTasksFromBackend() {
    try {
        const res = await fetch(`${API}/tasks`);
        tasks = await res.json();
    } catch (e) {
        tasks = [];
    }
    displayTasks();
    loadCalendar();
    updateGreeting();
}

// ADD TASK
function clearForm() {
    taskTitle.value = "";
    taskDate.value = "";
    taskTime.value = "";
}

addTaskBtn.addEventListener("click", addTask);

taskTitle.addEventListener("keypress", function (e) {
    if (e.key === "Enter") addTask();
});

async function addTask() {
    let title = taskTitle.value.trim();
    let date = taskDate.value;
    let time = taskTime.value;

    if (title === "" || date === "" || time === "") {
        alert("Please fill Title, Date and Time.");
        return;
    }

    await fetch(`${API}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, date, time })
    });

    clearForm();
    await loadTasksFromBackend();
}

// DISPLAY TASKS
function displayTasks() {
    taskList.innerHTML = "";
    let completed = 0;
    let pending = 0;
    let searchText = searchTask.value.toLowerCase();

    tasks.forEach((task, index) => {
        if (!task.title.toLowerCase().includes(searchText)) return;

        if (task.completed) completed++;
        else pending++;

        let overdue = !task.completed && new Date(task.date + " " + task.time) < new Date()
            ? "border-left:6px solid red;" : "";

        taskList.innerHTML += `
        <div class="task" style="${overdue}">
            <div class="taskDetails">
                <h3>${task.title}</h3>
                <p>📅 ${task.date} &nbsp; ⏰ ${task.time}</p>
                <p>Status: ${task.completed
                    ? "<span style='color:green'>Completed ✅</span>"
                    : "<span style='color:red'>Pending ⌛</span>"
                }</p>
            </div>
            <div class="taskButtons">
                <button class="complete" onclick="completeTask(${index})">✔</button>
                <button class="delete" onclick="deleteTask(${index})">🗑</button>
            </div>
        </div>`;
    });

    updateDashboard(completed, pending);
}

searchTask.addEventListener("keyup", displayTasks);

// DASHBOARD
function updateDashboard(completed, pending) {
    taskCount.innerHTML = tasks.length;
    completedCount.innerHTML = completed;
    pendingCount.innerHTML = pending;

    if (tasks.length === 0) {
        aiMessage.innerHTML = "😊 Add your first task to begin your productive day.";
    } else if (pending === 0) {
        aiMessage.innerHTML = "🏆 All tasks completed! Amazing work!";
    } else {
        let next = tasks.filter(t => !t.completed)
            .sort((a, b) => new Date(a.date + " " + a.time) - new Date(b.date + " " + b.time))[0];
        let target = new Date(next.date + " " + next.time);
        let diff = target - new Date();
        if (diff > 0) {
            let hours = Math.floor(diff / (1000 * 60 * 60));
            let mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            aiMessage.innerHTML = `🎯 Next: <b>${next.title}</b> in ${hours}hr ${mins}min`;
        } else {
            aiMessage.innerHTML = `⚡ You have ${pending} pending task(s). Stay focused!`;
        }
    }
}

// TASK ACTIONS
async function completeTask(index) {
    tasks[index].completed = !tasks[index].completed;
    await fetch(`${API}/tasks/${tasks[index].id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: tasks[index].completed })
    });
    await loadTasksFromBackend();
}

async function deleteTask(index) {
    if (!confirm("Delete this task?")) return;
    await fetch(`${API}/tasks/${tasks[index].id}`, { method: "DELETE" });
    await loadTasksFromBackend();
}

// CALENDAR
function loadCalendar() {
    const calendar = document.getElementById("calendar");
    if (!calendar) return;

    const today = new Date();
    const month = today.toLocaleString("default", { month: "long" });
    const year = today.getFullYear();

    let html = `<h3 style="margin-bottom:10px">${month} ${year}</h3>`;

    if (tasks.length === 0) {
        html += `<p>No tasks available.</p>`;
    } else {
        tasks.forEach(task => {
            let color = task.completed ? "#22c55e" : "#2563eb";
            let status = task.completed ? "✅" : "⏳";
            html += `
            <div style="padding:12px;margin:8px 0;background:white;border-radius:10px;border-left:5px solid ${color};box-shadow:0 2px 8px rgba(0,0,0,0.06);">
                ${status} <b>${task.title}</b><br>
                <span style="color:gray;font-size:13px">📅 ${task.date} &nbsp; ⏰ ${task.time}</span>
            </div>`;
        });
    }
    calendar.innerHTML = html;
}

// REMINDERS
if ("Notification" in window) Notification.requestPermission();

async function checkReminders() {
    try {
        let res = await fetch(`${API}/reminders`);
        let due = await res.json();
        due.forEach(task => {
            alert(`🔔 REMINDER!\n\nTask: ${task.title}\nTime: ${task.time}\n\nDon't forget!`);
            if (Notification.permission === "granted") {
                new Notification("🔔 LifeOS", { body: task.title + " is due now!" });
            }
        });
    } catch (e) {}
}
setInterval(checkReminders, 30000);
checkReminders();

// SIDEBAR NAVIGATION
document.querySelectorAll(".menu li").forEach((item, index) => {
    item.addEventListener("click", () => {
        document.querySelectorAll(".menu li").forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        let rep = document.getElementById("reportsSection");
        let set = document.getElementById("settingsSection");
        if (rep) rep.remove();
        if (set) set.remove();

        const sections = document.querySelectorAll(".main section, .main .header, .main .cards, .main .toolbar, .main .taskForm");

        if (index === 0) {
            sections.forEach(s => s.style.display = "");
        } else if (index === 1) {
            sections.forEach(s => s.style.display = "none");
            document.querySelector(".taskForm").style.display = "block";
            document.querySelector(".toolbar").style.display = "flex";
            document.getElementById("taskList").parentElement.style.display = "block";
        } else if (index === 2) {
            sections.forEach(s => s.style.display = "none");
            document.querySelector(".calendarCard").style.display = "block";
        } else if (index === 3) {
            sections.forEach(s => s.style.display = "none");
            showReports();
        } else if (index === 4) {
            sections.forEach(s => s.style.display = "none");
            showSettings();
        }
    });
});

// REPORTS
function showReports() {
    let completed = tasks.filter(t => t.completed).length;
    let pending = tasks.length - completed;
    let percent = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

    let div = document.createElement("div");
    div.id = "reportsSection";
    div.style.padding = "20px";
    div.innerHTML = `
        <h2 style="margin-bottom:20px">📊 Reports</h2>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
            <div style="background:white;padding:20px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
                <h3 style="color:#2563eb">Total</h3>
                <h2 style="font-size:32px;margin-top:10px">${tasks.length}</h2>
            </div>
            <div style="background:white;padding:20px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
                <h3 style="color:#22c55e">Completed</h3>
                <h2 style="font-size:32px;margin-top:10px">${completed}</h2>
            </div>
            <div style="background:white;padding:20px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
                <h3 style="color:#ef4444">Pending</h3>
                <h2 style="font-size:32px;margin-top:10px">${pending}</h2>
            </div>
        </div>
        <div style="background:white;padding:20px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08);margin-top:20px">
            <h3 style="color:#2563eb;margin-bottom:10px">Productivity</h3>
            <div style="background:#ddd;border-radius:20px;height:20px;overflow:hidden">
                <div style="background:#22c55e;width:${percent}%;height:100%"></div>
            </div>
            <p style="margin-top:10px;font-size:20px">${percent}%</p>
        </div>`;
    document.querySelector(".main").appendChild(div);
}

// SETTINGS
function showSettings() {
    let div = document.createElement("div");
    div.id = "settingsSection";
    div.style.padding = "20px";
    div.innerHTML = `
        <h2 style="margin-bottom:20px">⚙️ Settings</h2>
        <div style="background:white;padding:25px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
            <h3 style="margin-bottom:15px">Your Name</h3>
            <input id="nameInput" type="text"
                value="${localStorage.getItem("LifeOSName") || "Buddy"}"
                style="width:100%;padding:12px;border:1px solid #ccc;border-radius:8px;font-size:15px;margin-bottom:15px">
            <button onclick="saveName()"
                style="padding:12px 24px;background:#2563eb;color:white;border:none;border-radius:8px;cursor:pointer;font-size:15px">
                Save Name
            </button>
        </div>
        <div style="background:white;padding:25px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08);margin-top:20px">
            <h3 style="margin-bottom:15px">Theme</h3>
            <button onclick="document.body.classList.toggle('dark')"
                style="padding:12px 24px;background:#1e293b;color:white;border:none;border-radius:8px;cursor:pointer;font-size:15px">
                🌙 Toggle Dark Mode
            </button>
        </div>
        <div style="background:white;padding:25px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08);margin-top:20px">
            <h3 style="margin-bottom:15px">Danger Zone</h3>
            <button onclick="clearAllTasks()"
                style="padding:12px 24px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;font-size:15px">
                🗑️ Clear All Tasks
            </button>
        </div>`;
    document.querySelector(".main").appendChild(div);
}

function saveName() {
    let name = document.getElementById("nameInput").value;
    localStorage.setItem("LifeOSName", name);
    updateGreeting();
    alert("Name saved: " + name);
}

async function clearAllTasks() {
    if (!confirm("Delete ALL tasks?")) return;
    for (let t of tasks) {
        await fetch(`${API}/tasks/${t.id}`, { method: "DELETE" });
    }
    await loadTasksFromBackend();
}

// AI CHAT
function toggleChat() {
    let box = document.getElementById("chatBox");
    box.style.display = (box.style.display === "none" || box.style.display === "")
        ? "flex" : "none";
}

async function sendChat() {
    let input = document.getElementById("chatInput");
    let message = input.value.trim();
    if (!message) return;
    input.value = "";

    addChatMessage(message, "user");
    let typing = addChatMessage("⏳ Thinking...", "agent");

    try {
        let res = await fetch(`${API}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message })
        });
        let data = await res.json();
        typing.remove();
        addChatMessage(data.reply, "agent");
        await loadTasksFromBackend();
    } catch (err) {
        typing.remove();
        addChatMessage("⚠️ Cannot reach backend. Make sure server is running.", "agent");
    }
}

function addChatMessage(text, role) {
    let messages = document.getElementById("chatMessages");
    let div = document.createElement("div");
    div.style.cssText = "padding:12px 16px;border-radius:15px;font-size:14px;max-width:85%;line-height:1.5;word-wrap:break-word;";
    if (role === "user") {
        div.style.background = "#2563eb";
        div.style.color = "white";
        div.style.marginLeft = "auto";
        div.style.borderBottomRightRadius = "4px";
    } else {
        div.style.background = "#1e293b";
        div.style.color = "white";
        div.style.borderBottomLeftRadius = "4px";
    }
    div.innerText = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
}

loadTasksFromBackend();