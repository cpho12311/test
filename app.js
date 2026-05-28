const storageKey = "daily-ledger-records";

const form = document.querySelector("#entryForm");
const recordList = document.querySelector("#recordList");
const emptyState = document.querySelector("#emptyState");
const filterType = document.querySelector("#filterType");
const clearAll = document.querySelector("#clearAll");
const dateInput = document.querySelector("#date");

const totalIncome = document.querySelector("#totalIncome");
const totalExpense = document.querySelector("#totalExpense");
const balance = document.querySelector("#balance");

const currency = new Intl.NumberFormat("zh-TW", {
  style: "currency",
  currency: "TWD",
  maximumFractionDigits: 0,
});

let records = loadRecords();

dateInput.valueAsDate = new Date();
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const amount = Number(formData.get("amount"));
  const category = formData.get("category").trim();
  const note = formData.get("note").trim();
  const date = formData.get("date");
  const type = formData.get("type");

  if (!amount || amount <= 0 || !category || !date) {
    return;
  }

  records.unshift({
    id: crypto.randomUUID(),
    type,
    amount,
    category,
    date,
    note,
  });

  saveRecords();
  form.reset();
  dateInput.valueAsDate = new Date();
  render();
});

filterType.addEventListener("change", render);

recordList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-id]");
  if (!button) {
    return;
  }

  records = records.filter((record) => record.id !== button.dataset.deleteId);
  saveRecords();
  render();
});

clearAll.addEventListener("click", () => {
  if (records.length === 0) {
    return;
  }

  const confirmed = window.confirm("確定要清空所有紀錄嗎？");
  if (!confirmed) {
    return;
  }

  records = [];
  saveRecords();
  render();
});

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? [];
  } catch {
    return [];
  }
}

function saveRecords() {
  localStorage.setItem(storageKey, JSON.stringify(records));
}

function render() {
  renderSummary();
  renderRecords();
}

function renderSummary() {
  const income = records
    .filter((record) => record.type === "income")
    .reduce((sum, record) => sum + record.amount, 0);

  const expense = records
    .filter((record) => record.type === "expense")
    .reduce((sum, record) => sum + record.amount, 0);

  totalIncome.textContent = currency.format(income);
  totalExpense.textContent = currency.format(expense);
  balance.textContent = currency.format(income - expense);
}

function renderRecords() {
  const selectedType = filterType.value;
  const visibleRecords = records.filter((record) => {
    return selectedType === "all" || record.type === selectedType;
  });

  recordList.innerHTML = "";
  emptyState.classList.toggle("visible", visibleRecords.length === 0);

  const fragment = document.createDocumentFragment();
  visibleRecords.forEach((record) => {
    const item = document.createElement("li");
    item.className = "record-item";

    const kind = document.createElement("span");
    kind.className = `record-kind ${record.type}`;
    kind.textContent = record.type === "income" ? "收入" : "支出";

    const main = document.createElement("div");
    main.className = "record-main";

    const title = document.createElement("strong");
    title.textContent = record.category;

    const meta = document.createElement("span");
    meta.textContent = [record.date, record.note].filter(Boolean).join(" · ");

    const amount = document.createElement("span");
    amount.className = `record-amount ${record.type}`;
    amount.textContent = `${record.type === "income" ? "+" : "-"}${currency.format(record.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.dataset.deleteId = record.id;
    deleteButton.setAttribute("aria-label", `刪除 ${record.category}`);
    deleteButton.textContent = "×";

    main.append(title, meta);
    item.append(kind, main, amount, deleteButton);
    fragment.append(item);
  });

  recordList.append(fragment);
}
