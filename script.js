//-----------------------------------------------------------
// Cookie Helpers
//-----------------------------------------------------------
function setCookie(name, value) {
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/;`;
}
function getCookie(name) {
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : null;
}

//-----------------------------------------------------------
// Date Helpers
//-----------------------------------------------------------
function getUTCDateString() {
    return new Date().toISOString().split("T")[0];
}

//-----------------------------------------------------------
// Load Data
//-----------------------------------------------------------
let tasks = [];
let history = [];

let savedTasks = getCookie("tasks");
let savedHistory = getCookie("history");
let savedResetDate = getCookie("lastResetDate");
let todayUTC = getUTCDateString();

// Load history
if (savedHistory) history = JSON.parse(savedHistory);

function resetTasks() {
    // Save today's completed count
    const doneCount = tasks.filter(t => t.status === "done").length;
    history.unshift({ date: todayUTC, done: doneCount });

    // Keep history short
    history = history.slice(0, 30);

    // Save history
    setCookie("history", JSON.stringify(history));

    // Reset all tasks to new
    tasks.forEach(t => t.status = "new");

    // Save reset date
    setCookie("lastResetDate", todayUTC);

    // Save tasks
    setCookie("tasks", JSON.stringify(tasks));

    render();
}

// Daily Reset Check
if (savedResetDate !== todayUTC) {
    if (savedTasks) tasks = JSON.parse(savedTasks);
    resetTasks();
} else {
    if (savedTasks) tasks = JSON.parse(savedTasks);
}

//-----------------------------------------------------------
// Save
//-----------------------------------------------------------
function save() {
    setCookie("tasks", JSON.stringify(tasks));
    setCookie("history", JSON.stringify(history));
}

//-----------------------------------------------------------
// Rendering
//-----------------------------------------------------------
function render() {
    ["new", "started", "done"].forEach(col => {
        document.getElementById(col).innerHTML = "";
    });

    tasks.forEach((t, idx) => {
        const li = document.createElement("li");
        li.textContent = t.text;

        const controls = document.createElement("div");
        controls.className = "buttons";

        if (t.status !== "new") {
            const btnNew = document.createElement("button");
            btnNew.textContent = "New";
            btnNew.className = "small";
            btnNew.onclick = () => changeStatus(idx, "new");
            controls.appendChild(btnNew);
        }

        if (t.status !== "started") {
            const btnStart = document.createElement("button");
            btnStart.textContent = "Start";
            btnStart.className = "small";
            btnStart.onclick = () => changeStatus(idx, "started");
            controls.appendChild(btnStart);
        }

        if (t.status !== "done") {
            const btnDone = document.createElement("button");
            btnDone.textContent = "Done";
            btnDone.className = "small";
            btnDone.onclick = () => changeStatus(idx, "done");
            controls.appendChild(btnDone);
        }

        const btnDelete = document.createElement("button");
        btnDelete.textContent = "✕";
        btnDelete.className = "small";
        btnDelete.style.background = "#ffb3b3";
        btnDelete.onclick = () => deleteTask(idx);
        controls.appendChild(btnDelete);

        li.appendChild(controls);
        document.getElementById(t.status).appendChild(li);
    });

    // Render history
    document.getElementById("history").innerHTML = history
        .map(h => `<li>${h.date}: ${h.done} tasks done</li>`)
        .join("");
}

//-----------------------------------------------------------
// Task Actions
//-----------------------------------------------------------
function addTask() {
    const text = document.getElementById("taskInput").value.trim();
    if (!text) return;

    tasks.push({ text, status: "new" });
    document.getElementById("taskInput").value = "";
    save();
    render();
}

function deleteTask(index) {
    tasks.splice(index, 1);
    save();
    render();
}

function changeStatus(index, status) {
    tasks[index].status = status;
    save();
    render();
}

//-----------------------------------------------------------
// Countdown Timer
//-----------------------------------------------------------
function updateCountdown() {
    const now = new Date();
    const nextUTC = new Date();
    nextUTC.setUTCHours(24, 0, 0, 0);

    const diff = nextUTC - now;

    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    document.getElementById("countdown").textContent =
        `Next reset in ${h}h ${m}m ${s}s`;
}

setInterval(updateCountdown, 1000);
updateCountdown();

//-----------------------------------------------------------
// Auto-reset at exactly 00:00 UTC
//-----------------------------------------------------------
setInterval(() => {
    const currentUTC = getUTCDateString();
    if (currentUTC !== savedResetDate) {
        savedResetDate = currentUTC;
        todayUTC = currentUTC;
        resetTasks();
    }
}, 1000);

// Initial render
render();
