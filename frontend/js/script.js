const API = "http://127.0.0.1:8000";
document.querySelectorAll(".menu li").forEach((item, index) => {
    item.addEventListener("click", () => {

        document.querySelectorAll(".menu li").forEach(i => i.classList.remove("active"));
        item.classList.add("active");

        const sections = document.querySelectorAll(".main section, .main .header, .main .cards, .main .toolbar, .main .taskForm");

        if (index === 0) {
            // Dashboard 
            sections.forEach(s => s.style.display = "");

        } else if (index === 1) {
            sections.forEach(s => s.style.display = "none");
            document.querySelector(".taskForm").style.display = "block";
            document.querySelector(".toolbar").style.display = "flex";
            document.getElementById("taskList").parentElement.style.display = "block";

        } else if (index === 2) {
            // Calendar
            sections.forEach(s => s.style.display = "none");
            document.querySelector(".calendarCard").style.display = "block";

        } else if (index === 3) {
            // Reports
            sections.forEach(s => s.style.display = "none");
            showReports();

        } else if (index === 4) {
            // Settings
            sections.forEach(s => s.style.display = "none");
            showSettings();
        }
    });
});


function showReports() {
    let completed = tasks.filter(t => t.completed).length;
    let pending = tasks.length - completed;
    let percent = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;

    let existing = document.getElementById("reportsSection");
    if (existing) existing.remove();

    let div = document.createElement("div");
    div.id = "reportsSection";
    div.style.padding = "20px";
    div.innerHTML = `
        <h2 style="margin-bottom:20px">📊 Reports</h2>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">
            <div style="background:white;padding:20px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
                <h3 style="color:#2563eb">Total Tasks</h3>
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
        </div>
    `;
    document.querySelector(".main").appendChild(div);
}


function showSettings() {
    let existing = document.getElementById("settingsSection");
    if (existing) existing.remove();

    let div = document.createElement("div");
    div.id = "settingsSection";
    div.style.padding = "20px";
    div.innerHTML = `
        <h2 style="margin-bottom:20px">⚙️ Settings</h2>
        <div style="background:white;padding:25px;border-radius:15px;box-shadow:0 5px 15px rgba(0,0,0,.08)">
            <h3 style="margin-bottom:15px">Your Name</h3>
            <input id="nameInput" type="text" value="Buddy"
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
            <h3 style="margin-bottom:15px">Data</h3>
            <button onclick="clearAllTasks()"
                style="padding:12px 24px;background:#ef4444;color:white;border:none;border-radius:8px;cursor:pointer;font-size:15px">
                🗑️ Clear All Tasks
            </button>
        </div>
    `;
    document.querySelector(".main").appendChild(div);
}


function saveName() {
    let name = document.getElementById("nameInput").value;
    localStorage.setItem("LifeOSName", name);
    updateGreeting();
    alert("Name saved: " + name);
}


function clearAllTasks() {
    if (confirm("Delete ALL tasks? This cannot be undone.")) {
        tasks.forEach(t => {
            fetch(`http://127.0.0.1:8000/tasks/${t.id}`, { method: "DELETE" });
        });
        tasks = [];
        displayTasks();
        alert("All tasks cleared.");
    }
}

const greeting = document.getElementById("greeting");
const todayDate = document.getElementById("todayDate");

const taskTitle = document.getElementById("taskTitle");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");

const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");

const searchTask = document.getElementById("searchTask");
const filterTask = document.getElementById("filterTask");

const taskCount = document.getElementById("taskCount");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

const aiMessage = document.getElementById("aiMessage");

const darkModeBtn = document.getElementById("darkModeBtn");

let tasks = [];

let editIndex = -1;

function updateGreeting() {
    let hour = new Date().getHours();
    let name = localStorage.getItem("LifeOSName") || "Buddy";
    if (hour < 12) greeting.innerHTML = "Good Morning, " + name + " 👋";
    else if (hour < 18) greeting.innerHTML = "Good Afternoon, " + name + " 👋";
    else greeting.innerHTML = "Good Evening, " + name + " 👋";
}

function loadTasks(){



    let stored=localStorage.getItem("LifeOSTasks");

    if(stored){

        tasks=JSON.parse(stored);

    }

}

loadTasksFromBackend();

function saveTasks(){

    localStorage.setItem(

        "LifeOSTasks",

        JSON.stringify(tasks)

    );

}

function clearForm(){

    taskTitle.value="";

    taskDate.value="";

    taskTime.value="";

}


addTaskBtn.addEventListener(

"click",

addTask

);

async function addTask() {
    let title = document.getElementById("taskTitle").value.trim();
    let date = document.getElementById("taskDate").value;
    let time = document.getElementById("taskTime").value;

    if (title === "" || date === "" || time === "") {
        alert("Please fill Title, Date and Time.");
        return;
    }

    await fetch(`${API}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: title,
            date: date,
            time: time
        })
    });

    clearForm();
    await loadTasksFromBackend();
}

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

function displayTasks() {

    taskList.innerHTML = "";

    let completed = 0;
    let pending = 0;

    let searchText = searchTask.value.toLowerCase();

    tasks.forEach((task, index) => {

        if (!task.title.toLowerCase().includes(searchText)) {
            return;
        }

        if (task.completed) {
            completed++;
        } else {
            pending++;
        }

        taskList.innerHTML += `
        <div class="task">

            <div class="taskDetails">

                <h3>${task.title}</h3>

                <p>📅 ${task.date}</p>

                <p>⏰ ${task.time}</p>

                <p>
                Status :
                ${
                    task.completed
                    ? "<span style='color:green'>Completed ✅</span>"
                    : "<span style='color:red'>Pending ⌛</span>"
                }
                </p>

            </div>

            <div class="taskButtons">

                <button
                    class="edit"
                    onclick="pinTask(${index})">
                    ${task.pinned ? "📌" : "📍"}
                </button>

                <button
                    class="complete"
                    onclick="completeTask(${index})">
                    ✔
                </button>

            </div>

        </div>
        `;
    });

    updateDashboard(completed, pending);
}

function updateDashboard(completed, pending) {

    taskCount.innerHTML = tasks.length;

    completedCount.innerHTML = completed;

    pendingCount.innerHTML = pending;

    let percent = 0;

    if (tasks.length > 0) {

        percent = Math.round(

            (completed / tasks.length) * 100

        );

    }


    updateAISuggestion();

}

function updateAISuggestion() {

    let pending = tasks.filter(task => !task.completed);

    if (pending.length === 0) {
        aiMessage.innerHTML = "🎉 Great! You have completed all your tasks.";
    } else {
        aiMessage.innerHTML =
            `📌 You have ${pending.length} pending task(s). Complete them one by one.`;
    }

}

searchTask.addEventListener(

"keyup",

displayTasks

);

displayTasks();

async function completeTask(index) {
    tasks[index].completed = !tasks[index].completed;
    
    let res = await fetch(`${API}/tasks/${tasks[index].id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: tasks[index].completed })
    });
    
    let result = await res.json();
    console.log("PATCH result:", result);
    
    await loadTasksFromBackend();
}

function deleteTask(index) {

    let answer = confirm(
        "Are you sure you want to delete this task?"
    );

    if(answer){

        tasks.splice(index,1);

        saveTasks();

        displayTasks();

    }

}

function editTask(index){

    editIndex=index;

    taskTitle.value=tasks[index].title;

    taskDate.value=tasks[index].date;

    taskTime.value=tasks[index].time;

    addTaskBtn.innerHTML="💾 Update Task";

}

function updateTask(){

    tasks[editIndex].title=

    taskTitle.value.trim();

    tasks[editIndex].date=

    taskDate.value;

    tasks[editIndex].time=

    taskTime.value;

    saveTasks();

    clearForm();

    editIndex=-1;

    addTaskBtn.innerHTML="➕ Add Task";

    displayTasks();

}

addTaskBtn.removeEventListener(

"click",

addTask

);

addTaskBtn.addEventListener(

"click",

function(){

    if(editIndex==-1){

        addTask();

    }

    else{

        updateTask();

    }

});

function sortTasks(){

    tasks.sort(function(a,b){

        let first=new Date(a.date+" "+a.time);

        let second=new Date(b.date+" "+b.time);

        return first-second;

    });

}

sortTasks();

displayTasks();

if ("Notification" in window) {

    Notification.requestPermission();

}

function sendNotification(task) {

    if (Notification.permission === "granted") {

        new Notification("🔔 LifeOS Reminder", {

            body:
                task.title +
                "\nTime : " +
                task.time,

            icon: ""

        });

    }

}

function checkReminders() {

    let now = new Date();

    let currentDate =
        now.toISOString().split("T")[0];

    let currentTime =
        now.toTimeString().slice(0,5);

    tasks.forEach(task => {

        if(

            task.completed===false &&

            task.reminded===false &&

            task.date===currentDate &&

            task.time===currentTime

        ){

            alert(

`🔔 TASK REMINDER

Task :
${task.title}

Time :
${task.time}

Complete it on time!`

            );

            sendNotification(task);

            task.reminded=true;

            saveTasks();

        }

    });

}

setInterval(

    checkReminders,

    30000

);

checkReminders();

darkModeBtn.addEventListener(

"click",

toggleDarkMode

);

function toggleDarkMode(){

    document.body.classList.toggle("dark");

    let dark=

    document.body.classList.contains("dark");

    localStorage.setItem(

        "LifeOSDarkMode",

        dark

    );

}

function loadDarkMode(){

    let dark=

    localStorage.getItem(

        "LifeOSDarkMode"

    );

    if(dark==="true"){

        document.body.classList.add("dark");

    }

}

loadDarkMode();

function resetReminderFlags(){

    let today=

    new Date()

    .toISOString()

    .split("T")[0];

    tasks.forEach(task=>{

        if(task.date!=today){

            task.reminded=false;

        }

    });

    saveTasks();

}

resetReminderFlags();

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
            <div style="
                padding:12px;
                margin:8px 0;
                background:white;
                border-radius:10px;
                border-left:5px solid ${color};
                box-shadow:0 2px 8px rgba(0,0,0,0.06);
            ">
                ${status} <b>${task.title}</b>
                <br>
                <span style="color:gray;font-size:13px">
                    📅 ${task.date} &nbsp; ⏰ ${task.time}
                </span>
            </div>`;
        });
    }

    calendar.innerHTML = html;
}

function nextTask(){

    let pending=tasks.filter(task=>!task.completed);

    if(pending.length===0){

        return null;

    }

    pending.sort(function(a,b){

        return new Date(a.date+" "+a.time)-

        new Date(b.date+" "+b.time);

    });

    return pending[0];

}

function updateCountdown(){

    let task=nextTask();

    if(task==null){

        return;

    }

    let target=

    new Date(task.date+" "+task.time);

    let now=new Date();

    let diff=target-now;

    if(diff<=0){

        return;

    }

    let hours=Math.floor(

        diff/(1000*60*60)

    );

    let minutes=Math.floor(

        (diff%(1000*60*60))/(1000*60)

    );

    aiMessage.innerHTML=

    `
    🎯 Next Task

    <br><br>

    <b>${task.title}</b>

    <br>

    ⏰ ${hours} hr ${minutes} min left

    `;

}

updateCountdown();

setInterval(

updateCountdown,

60000

);

function refreshUI(){

    displayTasks();

    loadCalendar();

    updateAISuggestion();

    updateCountdown();

}

refreshUI();

function pinTask(index){

    tasks[index].pinned = !tasks[index].pinned;

    tasks.sort(function(a,b){

        return (b.pinned===true) - (a.pinned===true);

    });

    saveTasks();

    displayTasks();

}

function exportTasks(){

    let data = JSON.stringify(tasks,null,4);

    let blob = new Blob(

        [data],

        {

            type:"application/json"

        }

    );

    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");

    a.href = url;

    a.download = "LifeOS_Tasks.json";

    a.click();

    URL.revokeObjectURL(url);

}

function importTasks(event){

    let file = event.target.files[0];

    if(!file){

        return;

    }

    let reader = new FileReader();

    reader.onload = function(e){

        tasks = JSON.parse(e.target.result);

        saveTasks();

        refreshUI();

    };

    reader.readAsText(file);

}

taskTitle.addEventListener(

"keypress",

function(e){

    if(e.key==="Enter"){

        addTaskBtn.click();

    }

});

function weeklyStats(){

    let completed = tasks.filter(

        task=>task.completed

    ).length;

    let pending = tasks.length-completed;

    console.log("==========");

    console.log("Weekly Report");

    console.log("Completed :",completed);

    console.log("Pending :",pending);

    console.log("==========");

}

weeklyStats();

function updateClock() {

    let now = new Date();

    let clock = document.getElementById("liveClock");

    if (!clock) {

        clock = document.createElement("h3");

        clock.id = "liveClock";

        clock.style.marginTop = "10px";

        document.querySelector(".header div").appendChild(clock);

    }

    clock.innerHTML = "🕒 " + now.toLocaleTimeString();

}

updateClock();

setInterval(updateClock,1000);

function isOverdue(task){

    if(task.completed){

        return false;

    }

    let now = new Date();

    let due = new Date(task.date+" "+task.time);

    return due < now;

}

function playReminderSound(){

    const audio = new Audio(

        "https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg"

    );

    audio.play();

}

function snoozeTask(index){

    let task = tasks[index];

    let reminder = new Date(task.date+" "+task.time);

    reminder.setMinutes(reminder.getMinutes()+10);

    task.date = reminder.toISOString().split("T")[0];

    task.time = reminder.toTimeString().slice(0,5);

    task.reminded = false;

    saveTasks();

    displayTasks();

    alert("⏰ Reminder snoozed for 10 minutes.");

}

function checkRemindersAdvanced(){

    let now = new Date();

    let currentDate = now.toISOString().split("T")[0];

    let currentTime = now.toTimeString().slice(0,5);

    tasks.forEach((task,index)=>{

        if(

            !task.completed &&

            !task.reminded &&

            task.date===currentDate &&

            task.time===currentTime

        ){

            playReminderSound();

            sendNotification(task);

            let choice = confirm(

`🔔 Reminder

Task : ${task.title}

Click OK to mark completed.

Click Cancel to Snooze 10 Minutes.`

            );

            if(choice){

                completeTask(index);

            }

            else{

                snoozeTask(index);

            }

            task.reminded = true;

            saveTasks();

        }

    });

}

setInterval(checkRemindersAdvanced,30000);

function highlightOverdue(){

    const cards = document.querySelectorAll(".task");

    cards.forEach((card,index)=>{

        if(isOverdue(tasks[index])){

            card.style.borderLeft="8px solid red";

            card.style.background="#ffe5e5";

        }

    });

}

setTimeout(highlightOverdue,500);

function motivationalQuote(){

    const quotes=[

    "💪 Finish today's work today.",

    "🚀 Consistency beats motivation.",

    "📚 One task at a time.",

    "🎯 Stay focused and keep moving."

    ];

    let random=

    Math.floor(

        Math.random()*quotes.length

    );

    console.log(

        quotes[random]

    );

}

motivationalQuote();

window.addEventListener(

"beforeunload",

saveTasks

);

refreshUI();

function toggleChat() {
    let box = document.getElementById("chatBox");
    if (box.style.display === "none" || box.style.display === "") {
        box.style.display = "flex";
    } else {
        box.style.display = "none";
    }
}

async function sendChat() {
    let input = document.getElementById("chatInput");
    let message = input.value.trim();
    if (!message) return;

    input.value = "";

    // show user message
    addChatMessage(message, "user");

    // show typing indicator
    let typing = addChatMessage("...", "agent");

    try {
        let res = await fetch(`${API}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: message })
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
    div.style.cssText = `
        padding: 12px 16px;
        border-radius: 15px;
        font-size: 14px;
        max-width: 85%;
        line-height: 1.5;
        word-wrap: break-word;
    `;

    if (role === "user") {
        div.style.background = "#2563eb";
        div.style.color = "white";
        div.style.alignSelf = "flex-end";
        div.style.borderBottomRightRadius = "4px";
        div.style.marginLeft = "auto";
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

async function checkReminders() {
    try {
        let res = await fetch(`${API}/reminders`);
        let due = await res.json();
        due.forEach(task => {
            alert(`🔔 REMINDER!\n\nTask: ${task.title}\nTime: ${task.time}\n\nDon't forget!`);
        });
    } catch(e) {}
}
setInterval(checkReminders, 30000);
checkReminders();