const LS_LIST_KEY   = "readingList";
const LS_FILTER_KEY = "readingFilter";
const SS_DRAFT_KEY  = "readingDraft";

const VALID_STATUSES = ["unread", "read"];
const VALID_FILTERS  = ["all", "unread", "read"];

let list   = [];
let filter = "all";

const form         = document.getElementById("add-form");
const titleInput   = document.getElementById("title-input");
const filtersEl    = document.getElementById("filters");
const listEl       = document.getElementById("list");
const emptyMessage = document.getElementById("empty-message");

function isValidItem(item) {
  return (
    item &&
    typeof item === "object" &&
    (typeof item.id === "string" || typeof item.id === "number") &&
    typeof item.title === "string" &&
    VALID_STATUSES.includes(item.status)
  );
}

function loadList() {
  try {
    const raw = localStorage.getItem(LS_LIST_KEY);
    if (raw === null) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Список не является массивом");
    }

    const valid = parsed.filter(isValidItem);
    if (valid.length !== parsed.length) {
      alert("Некоторые записи были повреждены и удалены.");
    }
    return valid;
  } catch (err) {
    console.error("Ошибка чтения списка:", err);
    alert("Данные списка повреждены. Открыт пустой список.");
    return [];
  }
}

function saveList() {
  try {
    localStorage.setItem(LS_LIST_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Ошибка записи списка:", err);
    alert("Не удалось сохранить список в хранилище. Работа продолжается в памяти.");
  }
}

function loadFilter() {
  try {
    const raw = localStorage.getItem(LS_FILTER_KEY);
    if (raw === null) return "all";
    return VALID_FILTERS.includes(raw) ? raw : "all";
  } catch (err) {
    console.error("Ошибка чтения фильтра:", err);
    return "all";
  }
}

function saveFilter() {
  try {
    localStorage.setItem(LS_FILTER_KEY, filter);
  } catch (err) {
    console.error("Ошибка записи фильтра:", err);
    alert("Не удалось сохранить фильтр. Работа продолжается в памяти.");
  }
}

function loadDraft() {
  try {
    return sessionStorage.getItem(SS_DRAFT_KEY) || "";
  } catch (err) {
    console.error("Ошибка чтения черновика:", err);
    return "";
  }
}

function saveDraft(value) {
  try {
    sessionStorage.setItem(SS_DRAFT_KEY, value);
  } catch (err) {
    console.error("Ошибка записи черновика:", err);
  }
}

function clearDraft() {
  try {
    sessionStorage.removeItem(SS_DRAFT_KEY);
  } catch (err) {
    console.error("Ошибка удаления черновика:", err);
  }
}

function render() {
  listEl.innerHTML = "";

  const filtered = filter === "all"
    ? list
    : list.filter(item => item.status === filter);

  emptyMessage.hidden = filtered.length !== 0;

  filtered.forEach(item => {
    const li = document.createElement("li");
    if (item.status === "read") li.classList.add("read");

    const titleSpan = document.createElement("span");
    titleSpan.className = "title";
    titleSpan.textContent = item.title;

    const statusBtn = document.createElement("button");
    statusBtn.className = "status-btn";
    statusBtn.textContent = item.status === "read" ? "↶ Вернуть" : "✓ Прочитано";
    statusBtn.addEventListener("click", () => toggleStatus(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "✕";
    deleteBtn.title = "Удалить";
    deleteBtn.addEventListener("click", () => removeItem(item.id));

    li.append(titleSpan, statusBtn, deleteBtn);
    listEl.append(li);
  });

  [...filtersEl.children].forEach(btn => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
}

function addItem(title) {
  const trimmed = title.trim();
  if (!trimmed) return;

  list.push({
    id: Date.now() + Math.random().toString(36).slice(2, 7),
    title: trimmed,
    status: "unread",
  });

  saveList();
  render();
}

function toggleStatus(id) {
  const item = list.find(x => x.id === id);
  if (!item) return;
  item.status = item.status === "read" ? "unread" : "read";
  saveList();
  render();
}

function removeItem(id) {
  list = list.filter(x => x.id !== id);
  saveList();
  render();
}

function setFilter(newFilter) {
  if (!VALID_FILTERS.includes(newFilter)) return;
  filter = newFilter;
  saveFilter();
  render();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const value = titleInput.value;
  if (!value.trim()) return;

  addItem(value);
  titleInput.value = "";
  clearDraft();
});

titleInput.addEventListener("input", () => {
  saveDraft(titleInput.value);
});

filtersEl.addEventListener("click", e => {
  const btn = e.target.closest(".filter");
  if (!btn) return;
  setFilter(btn.dataset.filter);
});

list   = loadList();
filter = loadFilter();
titleInput.value = loadDraft();
render();