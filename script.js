let tasks = JSON.parse(localStorage.getItem("todoTasks")) || {
  Work: [],
  Personal: [],
  Others: [],
};
let currentList = localStorage.getItem("currentList") || "Work";

if (tasks["Shopping"]) {
  tasks["Others"] = tasks["Shopping"];
  delete tasks["Shopping"];
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}
if (currentList === "Shopping") {
  currentList = "Others";
}

const taskInput = document.getElementById("task-input");
const taskDate = document.getElementById("task-date");
const currentListTitle = document.getElementById("current-list-title");
const dateDisplay = document.getElementById("date-display");
const taskCount = document.getElementById("task-count");
const emptyState = document.getElementById("empty-state");
const themeIcon = document.getElementById("theme-icon");

const options = {
  weekday: "long",
  year: "numeric",
  month: "long",
  day: "numeric",
};
dateDisplay.textContent = new Date().toLocaleDateString("en-US", options);

switchList(currentList);
loadTheme();

function toggleTheme() {
  document.body.classList.toggle("dark-mode");

  if (document.body.classList.contains("dark-mode")) {
    localStorage.setItem("theme", "dark");
    themeIcon.textContent = "light_mode";
  } else {
    localStorage.setItem("theme", "light");
    themeIcon.textContent = "dark_mode";
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeIcon.textContent = "light_mode";
  }
}

function switchList(listName) {
  currentList = listName;
  localStorage.setItem("currentList", currentList);
  currentListTitle.textContent = listName;

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("active");
    if (btn.textContent === listName) btn.classList.add("active");
  });

  document.body.setAttribute("data-list", currentList);
  renderTasks();
}

function addTask() {
  const text = taskInput.value.trim();
  const date = taskDate.value;

  if (text) {
    const task = {
      id: Date.now(),
      text: text,
      date: date,
      completed: false,
    };

    tasks[currentList].unshift(task);
    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskDate.value = "";
    taskInput.focus();
  }
}

function toggleTask(id) {
  const task = tasks[currentList].find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;

    if (task.completed) {
      triggerConfetti();
    }

    saveTasks();
    renderTasks();
  }
}

function editTask(id) {
  const task = tasks[currentList].find((t) => t.id === id);
  if (task) {
    const newText = prompt("Edit your task:", task.text);
    if (newText !== null && newText.trim() !== "") {
      task.text = newText.trim();
      saveTasks();
      renderTasks();
    }
  }
}

function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks[currentList] = tasks[currentList].filter((t) => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

function saveTasks() {
  localStorage.setItem("todoTasks", JSON.stringify(tasks));
}

function renderTasks() {
  const list = document.getElementById("task-list");
  list.innerHTML = "";

  const currentTasks = tasks[currentList] || []; // Safety check

  const pendingCount = currentTasks.filter((t) => !t.completed).length;
  taskCount.textContent = `${pendingCount} Pending`;

  if (currentTasks.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }

  currentTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = "task" + (task.completed ? " completed" : "");

    let dateString = "";
    if (task.date) {
      const d = new Date(task.date);
      dateString = `<span class="material-icons" style="font-size:12px">event</span> 
                    ${d.toLocaleDateString()} ${d.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    }

    li.innerHTML = `
      <div class="task-content">
        <span class="task-text"></span>
        <span class="task-date">${dateString}</span>
      </div>
      <div class="actions">
        <button class="icon-btn check" onclick="toggleTask(${task.id})">
          <span class="material-icons">${
            task.completed ? "undo" : "check_circle"
          }</span>
        </button>
        <button class="icon-btn edit" onclick="editTask(${task.id})">
          <span class="material-icons">edit</span>
        </button>
        <button class="icon-btn delete" onclick="deleteTask(${task.id})">
          <span class="material-icons">delete</span>
        </button>
      </div>
    `;

    li.querySelector(".task-text").textContent = task.text;
    list.appendChild(li);
  });
}

function triggerConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
}

taskInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") addTask();
});
