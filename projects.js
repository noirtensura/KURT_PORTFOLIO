const trailControls = document.querySelector("#trail-controls");
if (trailControls) setupTrailFilter(trailControls);

const planner = document.querySelector("#planner");
if (planner) setupPlanner(planner);

function setupTrailFilter(controls) {
  const search = controls.querySelector("#trail-search");
  const difficulty = controls.querySelector("#trail-difficulty");
  const trails = Array.from(document.querySelectorAll(".trail-card"), (card) => ({
    card,
    difficulty: card.dataset.difficulty,
    text: Array.from(card.querySelectorAll("h3, p"), (element) => element.textContent.toLowerCase()).join(" ")
  }));
  const count = document.querySelector("#trail-count");
  const empty = document.querySelector("#trail-empty");

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    const level = difficulty.value;
    let matches = 0;

    for (const trail of trails) {
      const visible = (level === "all" || trail.difficulty === level) && trail.text.includes(query);
      trail.card.hidden = !visible;
      if (visible) matches += 1;
    }

    count.textContent = matches === 1 ? "1 trail found" : matches + " trails found";
    empty.hidden = matches > 0;
  }

  controls.addEventListener("submit", (event) => event.preventDefault());
  search.addEventListener("input", applyFilters);
  difficulty.addEventListener("change", applyFilters);
  window.addEventListener("pageshow", applyFilters);
  applyFilters();
}

function setupPlanner(section) {
  const storageKey = "daymark.tasks";
  const form = section.querySelector("#task-form");
  const input = section.querySelector("#task-title");
  const list = section.querySelector("#task-list");
  const empty = section.querySelector("#task-empty");
  const progress = section.querySelector("#task-progress");
  const progressText = section.querySelector("#task-progress-text");
  const storageStatus = section.querySelector("#storage-status");
  const template = document.querySelector("#task-template");
  const filterButtons = Array.from(section.querySelectorAll("[data-task-filter]"));
  const emptyMessages = {
    all: "Your list is empty. Add a task to get started.",
    active: "You have no active tasks.",
    completed: "You have no completed tasks yet."
  };
  let filter = "all";
  let tasks = loadTasks();

  function loadTasks() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.every((task) =>
          typeof task?.title === "string" && typeof task.complete === "boolean")) {
          return parsed;
        }
      }
    } catch {
      storageStatus.textContent = "Saved tasks couldn’t be loaded.";
    }
    return [
      { title: "Plan the week", complete: true },
      { title: "Review project notes", complete: true },
      { title: "Sketch the next idea", complete: false }
    ];
  }

  function saveTasks() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(tasks));
      storageStatus.textContent = "";
    } catch {
      storageStatus.textContent = "Tasks are available until you close or reload this page.";
    }
  }

  function render(focusIndex, focusSelector) {
    const fragment = document.createDocumentFragment();
    const visibleTasks = tasks.filter((task) => {
      if (filter === "active") return !task.complete;
      if (filter === "completed") return task.complete;
      return true;
    });

    visibleTasks.forEach((task, index) => {
      const row = template.content.cloneNode(true);
      const checkbox = row.querySelector(".task-check");
      const remove = row.querySelector(".task-remove");
      row.querySelector(".task-text").textContent = task.title;
      checkbox.checked = task.complete;
      checkbox.addEventListener("change", () => {
        task.complete = checkbox.checked;
        saveTasks();
        render(index, ".task-check");
      });
      remove.setAttribute("aria-label", "Remove " + task.title);
      remove.addEventListener("click", () => {
        tasks = tasks.filter((entry) => entry !== task);
        saveTasks();
        render(index, ".task-remove");
      });
      fragment.append(row);
    });

    list.replaceChildren(fragment);
    empty.hidden = visibleTasks.length > 0;
    empty.textContent = emptyMessages[filter];
    const complete = tasks.filter((task) => task.complete).length;
    progress.max = Math.max(tasks.length, 1);
    progress.value = complete;
    progressText.textContent = complete + " of " + tasks.length + " complete";

    if (focusSelector) {
      const row = list.children[Math.min(focusIndex, visibleTasks.length - 1)];
      const focusTarget = row?.querySelector(focusSelector) ?? input;
      focusTarget.focus();
    }
  }

  function setFilter(value) {
    filter = value;
    filterButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.taskFilter === filter));
    });
    render();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.taskFilter));
  });

  window.addEventListener("storage", (event) => {
    if (event.storageArea === localStorage && (event.key === storageKey || event.key === null)) {
      tasks = loadTasks();
      render();
    }
  });

  input.addEventListener("input", () => input.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = input.value.trim();
    if (!title) {
      input.setCustomValidity("Please enter a task.");
      input.reportValidity();
      return;
    }

    tasks.unshift({ title, complete: false });
    saveTasks();
    input.value = "";
    setFilter(filter === "completed" ? "all" : filter);
    input.focus();
  });

  render();
}
