
let tasks = load();
let currentFilter = "all";

const list = document.getElementById("list");
const form = document.getElementById("form");
const input = document.getElementById("text");
const count = document.getElementById("count");
const filterButtons = document.querySelectorAll("[data-filter]");
const clearButton = document.getElementById("clear-completed");

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("tasks"));
    return Array.isArray(saved) ? saved.filter(
      task =>
        task &&
        Number.isFinite(task.id) &&
        typeof task.text === "string" &&
        typeof task.done === "boolean"
    ) : [];
  } catch (error) {
    return [];
  }
}

function save() {
  try {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks:", error);
  }
}

function render() {
  list.replaceChildren();

  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  visibleTasks.forEach(task => {
    const li = document.createElement("li");
    li.dataset.id = task.id;
    li.className = task.done ? "done" : "";

    const label = document.createElement("span");
    label.textContent = task.text;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = task.done ? "Undo" : "Done";
    toggle.dataset.action = "toggle";

    const del = document.createElement("button");
    del.type = "button";
    del.textContent = "Delete";
    del.dataset.action = "delete";

    li.append(label, toggle, del);
    list.append(li);
  });

  const remaining = tasks.filter(task => !task.done).length;
  count.textContent = `${remaining} left`;

  filterButtons.forEach(button => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  tasks.push({
    id: Date.now(),
    text: text,
    done: false
  });

  save();
  render();
  form.reset();
  input.focus();
});

list.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button || !list.contains(button)) return;

  const li = button.closest("li");
  if (!li) return;

  const id = Number(li.dataset.id);

  if (button.dataset.action === "delete") {
    tasks = tasks.filter(task => task.id !== id);
  } else if (button.dataset.action === "toggle") {
    tasks.forEach(task => {
      if (task.id === id) task.done = !task.done;
    });
  } else {
    return;
  }

  save();
  render();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

clearButton.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.done);
  save();
  render();
});

render();