/* planner.js — Academic Planner
   Demonstrates: arrays & functions, DOM manipulation, event handling,
   dynamic content updates, and a small interactive task-management system.
   Tasks persist in localStorage so the planner still holds your work
   the next time you open the page.
*/

(function () {
  "use strict";

  var STORAGE_KEY = "academic-planner-tasks";

  /** @type {Array<{id:number, title:string, course:string, due:string, priority:string, done:boolean}>} */
  var tasks = [];
  var currentFilter = "all";
  var nextId = 1;

  // ---- Seed data (used only the very first time, when storage is empty) --
  var starterTasks = [
    { title: "Finish Data Structures problem set 4", course: "CSC 305", due: "2026-07-18", priority: "high", done: false },
    { title: "Read chapters 6–7 for Database Systems", course: "CSC 318", due: "2026-07-15", priority: "medium", done: false },
    { title: "Submit portfolio project proposal", course: "CSC 412", due: "2026-07-14", priority: "high", done: true },
    { title: "Review lecture notes on Big-O notation", course: "CSC 305", due: "2026-07-20", priority: "low", done: false }
  ];

  // ---- DOM references ------------------------------------------------------
  var form = document.getElementById("task-form");
  var titleInput = document.getElementById("task-title");
  var courseInput = document.getElementById("task-course");
  var dueInput = document.getElementById("task-due");
  var priorityInput = document.getElementById("task-priority");
  var list = document.getElementById("task-list");
  var emptyState = document.getElementById("empty-state");
  var statTotal = document.getElementById("stat-total");
  var statDone = document.getElementById("stat-done");
  var statPending = document.getElementById("stat-pending");
  var filterChips = document.querySelectorAll(".chip");

  if (!form || !list) return; // planner.js loaded on a page without the planner

  // ---- Persistence ----------------------------------------------------------
  function loadTasks() {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        tasks = JSON.parse(raw);
      } catch (e) {
        tasks = [];
      }
    }
    if (!raw || tasks.length === 0) {
      tasks = starterTasks.map(function (t, index) {
        return Object.assign({ id: index + 1 }, t);
      });
    }
    nextId = tasks.reduce(function (max, t) { return Math.max(max, t.id); }, 0) + 1;
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  // ---- Helpers ----------------------------------------------------------------
  function formatDate(iso) {
    if (!iso) return "no date";
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function isOverdue(task) {
    if (task.done || !task.due) return false;
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(task.due + "T00:00:00") < today;
  }

  function getFilteredTasks() {
    return tasks.filter(function (task) {
      if (currentFilter === "all") return true;
      if (currentFilter === "pending") return !task.done;
      if (currentFilter === "done") return task.done;
      return true;
    });
  }

  // ---- Rendering ------------------------------------------------------------
  function render() {
    list.innerHTML = "";
    var visible = getFilteredTasks();

    if (visible.length === 0) {
      emptyState.style.display = "block";
    } else {
      emptyState.style.display = "none";
      visible.forEach(function (task) {
        list.appendChild(buildTaskElement(task));
      });
    }

    updateStats();
    saveTasks();
  }

  function buildTaskElement(task) {
    var li = document.createElement("li");
    li.className = "task-item" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    // Check circle
    var check = document.createElement("button");
    check.type = "button";
    check.className = "task-check" + (task.done ? " checked" : "");
    check.setAttribute("aria-label", task.done ? "Mark as not completed" : "Mark as completed");
    check.textContent = task.done ? "✓" : "";
    check.addEventListener("click", function () { toggleComplete(task.id); });

    // Main text block
    var main = document.createElement("div");
    main.className = "task-main";

    var titleEl = document.createElement("div");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    var meta = document.createElement("div");
    meta.className = "task-meta";

    var courseSpan = document.createElement("span");
    courseSpan.textContent = task.course || "General";

    var dueSpan = document.createElement("span");
    dueSpan.textContent = (isOverdue(task) ? "⚠ overdue — " : "due ") + formatDate(task.due);

    meta.appendChild(courseSpan);
    meta.appendChild(dueSpan);
    main.appendChild(titleEl);
    main.appendChild(meta);

    // Priority tag
    var tag = document.createElement("span");
    tag.className = "priority-tag priority-" + task.priority;
    tag.textContent = task.priority;

    // Delete button
    var del = document.createElement("button");
    del.type = "button";
    del.className = "task-delete";
    del.setAttribute("aria-label", "Delete task: " + task.title);
    del.textContent = "✕";
    del.addEventListener("click", function () { deleteTask(task.id); });

    li.appendChild(check);
    li.appendChild(main);
    li.appendChild(tag);
    li.appendChild(del);

    return li;
  }

  function updateStats() {
    var total = tasks.length;
    var done = tasks.filter(function (t) { return t.done; }).length;
    statTotal.textContent = total;
    statDone.textContent = done;
    statPending.textContent = total - done;
  }

  // ---- Task operations --------------------------------------------------------
  function addTask(title, course, due, priority) {
    tasks.unshift({
      id: nextId++,
      title: title.trim(),
      course: course.trim(),
      due: due,
      priority: priority,
      done: false
    });
    render();
  }

  function toggleComplete(id) {
    var task = tasks.find(function (t) { return t.id === id; });
    if (task) {
      task.done = !task.done;
      render();
    }
  }

  function deleteTask(id) {
    var el = list.querySelector('[data-id="' + id + '"]');
    if (el) {
      el.classList.add("removing");
      el.addEventListener("animationend", function () {
        tasks = tasks.filter(function (t) { return t.id !== id; });
        render();
      }, { once: true });
    } else {
      tasks = tasks.filter(function (t) { return t.id !== id; });
      render();
    }
  }

  // ---- Events ---------------------------------------------------------------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!titleInput.value.trim()) {
      titleInput.focus();
      return;
    }
    addTask(
      titleInput.value,
      courseInput.value || "General",
      dueInput.value,
      priorityInput.value || "medium"
    );
    form.reset();
    titleInput.focus();
  });

  filterChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      filterChips.forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      currentFilter = chip.dataset.filter;
      render();
    });
  });

  // ---- Init -------------------------------------------------------------------
  loadTasks();
  render();
})();
