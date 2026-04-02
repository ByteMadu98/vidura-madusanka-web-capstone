const tasks = [
  {
    id: 1,
    name: "Design homepage wireframe",
    desc: "Create low-fi wireframes for the new landing page.",
    priority: "high",
    status: "in-progress",
    date: "2026-03-10"
  },
  {
    id: 2,
    name: "Fix navbar responsiveness",
    desc: "Resolve layout shift and spacing issues on small screens.",
    priority: "medium",
    status: "todo",
    date: "2026-03-22"
  },
  {
    id: 3,
    name: "Write onboarding copy",
    desc: "Draft concise copy for the sign-up and welcome flow.",
    priority: "low",
    status: "done",
    date: "2026-03-05"
  },
  {
    id: 4,
    name: "Prepare sprint review slides",
    desc: "Summarize completed work and open blockers for the team review.",
    priority: "high",
    status: "todo",
    date: "2026-03-18"
  },
  {
    id: 5,
    name: "Refactor task card component",
    desc: "Clean up markup and styles to improve readability and reuse.",
    priority: "medium",
    status: "in-progress",
    date: "2026-03-24"
  },
  {
    id: 6,
    name: "Test modal keyboard support",
    desc: "Ensure Escape key and focus behavior work correctly.",
    priority: "high",
    status: "todo",
    date: "2026-03-17"
  },
  {
    id: 7,
    name: "Optimize dashboard spacing",
    desc: "Polish margins, card spacing, and section rhythm across breakpoints.",
    priority: "low",
    status: "done",
    date: "2026-03-12"
  },
  {
    id: 8,
    name: "Add client feedback notes",
    desc: "Document the latest stakeholder feedback for the next iteration.",
    priority: "medium",
    status: "in-progress",
    date: "2026-03-26"
  }
];

let activeFilter = "all";
let activeSort = "date";
let searchTerm = "";

/* Elements */
const taskGrid = document.getElementById("taskGrid");
const emptyState = document.getElementById("emptyState");

const totalTasksEl = document.getElementById("totalTasks");
const inProgressTasksEl = document.getElementById("inProgressTasks");
const completedTasksEl = document.getElementById("completedTasks");
const overdueTasksEl = document.getElementById("overdueTasks");

const tabs = document.querySelectorAll(".tab");
const searchInput = document.getElementById("searchInput");

const sortBtn = document.getElementById("sortBtn");
const sortDropdown = document.getElementById("sortDropdown");
const sortOptions = document.querySelectorAll(".sort-option");

const menuBtn = document.getElementById("menuBtn");
const mobilePopover = document.getElementById("mobilePopover");

const openModalBtn = document.getElementById("openModalBtn");
const modalOverlay = document.getElementById("modalOverlay");
const closeModalBtn = document.getElementById("closeModalBtn");
const cancelModalBtn = document.getElementById("cancelModalBtn");
const taskForm = document.getElementById("taskForm");

const taskNameInput = document.getElementById("taskName");
const taskDescInput = document.getElementById("taskDesc");
const taskPriorityInput = document.getElementById("taskPriority");
const taskStatusInput = document.getElementById("taskStatus");
const taskDateInput = document.getElementById("taskDate");

/* Helpers */
function formatDate(dateString) {
  if (!dateString) return "No due date";

  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function isOverdue(task) {
  if (!task.date || task.status === "done") return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(task.date + "T00:00:00");
  return dueDate < today;
}

function priorityRank(priority) {
  const map = {
    high: 1,
    medium: 2,
    low: 3
  };
  return map[priority] || 99;
}

function statusLabel(status) {
  if (status === "todo") return "To Do";
  if (status === "in-progress") return "In Progress";
  return "Completed";
}

function getNextStatusAction(status) {
  if (status === "todo") {
    return { nextStatus: "in-progress", buttonText: "Mark In Progress" };
  }

  if (status === "in-progress") {
    return { nextStatus: "done", buttonText: "Mark Completed" };
  }

  return { nextStatus: "todo", buttonText: "Undo" };
}

/* Filtering + sorting */
function getVisibleTasks() {
  let filtered = [...tasks];

  if (activeFilter !== "all") {
    filtered = filtered.filter(task => task.status === activeFilter);
  }

  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(task =>
      task.name.toLowerCase().includes(term) ||
      task.desc.toLowerCase().includes(term)
    );
  }

  filtered.sort((a, b) => {
    if (activeSort === "name") {
      return a.name.localeCompare(b.name);
    }

    if (activeSort === "priority") {
      return priorityRank(a.priority) - priorityRank(b.priority);
    }

    // default: date
    if (!a.date && !b.date) return 0;
    if (!a.date) return 1;
    if (!b.date) return -1;
    return new Date(a.date) - new Date(b.date);
  });

  return filtered;
}

/* Render stats */
function renderStats() {
  const total = tasks.length;
  const inProgress = tasks.filter(task => task.status === "in-progress").length;
  const completed = tasks.filter(task => task.status === "done").length;
  const overdue = tasks.filter(task => isOverdue(task)).length;

  totalTasksEl.textContent = total;
  inProgressTasksEl.textContent = inProgress;
  completedTasksEl.textContent = completed;
  overdueTasksEl.textContent = overdue;
}

/* Render tasks */
function renderTasks() {
  const visibleTasks = getVisibleTasks();

  taskGrid.innerHTML = "";

  if (visibleTasks.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");

  visibleTasks.forEach(task => {
    const { nextStatus, buttonText } = getNextStatusAction(task.status);

    const card = document.createElement("article");
    card.className = "task-card";

    card.innerHTML = `
      <button class="delete-btn" data-id="${task.id}" aria-label="Delete task">Delete</button>

      <div class="task-top">
        <h3 class="task-title ${task.status === "done" ? "done" : ""}">
          ${task.name}
        </h3>
      </div>

      <p class="task-desc">${task.desc || "No description added."}</p>

      <div class="badge-row">
        <span class="badge priority-${task.priority}">
          ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
        </span>
        <span class="badge status-${task.status}">
          ${statusLabel(task.status)}
        </span>
      </div>

      <div class="task-footer">
        <span class="task-date">Due: ${formatDate(task.date)}</span>
        <button class="action-btn" data-action-id="${task.id}" data-next-status="${nextStatus}">
          ${buttonText}
        </button>
      </div>
    `;

    taskGrid.appendChild(card);
  });

  bindCardActions();
}

function bindCardActions() {
  const deleteButtons = document.querySelectorAll(".delete-btn");
  const actionButtons = document.querySelectorAll(".action-btn");

  deleteButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const index = tasks.findIndex(task => task.id === id);

      if (index !== -1) {
        tasks.splice(index, 1);
        refreshUI();
      }
    });
  });

  actionButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.actionId);
      const nextStatus = btn.dataset.nextStatus;
      const task = tasks.find(item => item.id === id);

      if (task) {
        task.status = nextStatus;
        refreshUI();
      }
    });
  });
}

function refreshUI() {
  renderStats();
  renderTasks();
}

/* Tabs */
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.remove("active"));
    tab.classList.add("active");
    activeFilter = tab.dataset.filter;
    renderTasks();
  });
});

/* Search */
searchInput.addEventListener("input", e => {
  searchTerm = e.target.value;
  renderTasks();
});

/* Sort */
sortBtn.addEventListener("click", e => {
  e.stopPropagation();
  sortDropdown.classList.toggle("hidden");
});

sortOptions.forEach(option => {
  option.addEventListener("click", () => {
    activeSort = option.dataset.sort;
    sortDropdown.classList.add("hidden");
    renderTasks();
  });
});

/* Mobile popover */
menuBtn.addEventListener("click", e => {
  e.stopPropagation();
  mobilePopover.classList.toggle("hidden");
});

/* Modal */
function openModal() {
  modalOverlay.classList.remove("hidden");
  taskNameInput.focus();
}

function closeModal() {
  modalOverlay.classList.add("hidden");
  taskForm.reset();
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
cancelModalBtn.addEventListener("click", closeModal);

modalOverlay.addEventListener("click", e => {
  if (e.target === modalOverlay) {
    closeModal();
  }
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeModal();
    sortDropdown.classList.add("hidden");
    mobilePopover.classList.add("hidden");
  }
});

/* Close dropdowns on outside click */
document.addEventListener("click", e => {
  if (!sortDropdown.contains(e.target) && e.target !== sortBtn) {
    sortDropdown.classList.add("hidden");
  }

  if (
    !mobilePopover.contains(e.target) &&
    e.target !== menuBtn
  ) {
    mobilePopover.classList.add("hidden");
  }
});

/* Add task */
taskForm.addEventListener("submit", e => {
  e.preventDefault();

  const newTask = {
    id: Date.now(),
    name: taskNameInput.value.trim(),
    desc: taskDescInput.value.trim(),
    priority: taskPriorityInput.value,
    status: taskStatusInput.value,
    date: taskDateInput.value
  };

  if (!newTask.name) return;

  tasks.unshift(newTask);
  closeModal();
  refreshUI();
});

/* Initial render */
refreshUI();