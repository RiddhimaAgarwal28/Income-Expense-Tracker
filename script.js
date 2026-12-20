const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const errorMessage = document.getElementById("errorMessage");
const emptyMessage = document.getElementById("emptyMessage");
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
dateInput.value = new Date().toLocaleDateString("en-CA");
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;
    if (!description || !type || !category || !date || !amountInput.value.trim()) {
        errorMessage.textContent = "Please fill in all the fields.";
        return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be a positive number.";
        return;
    }
    const currentBalance = transactions.reduce((total, t) => {
        return t.type === "income" ? total + t.amount : total - t.amount;
    }, 0);
    if (type === "expense" && amount > currentBalance) {
        errorMessage.textContent = "Your expenses are exceeding your available income!";
        return;
    }
    const transaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description,
        amount,
        type,
        category,
        date
    };
    transactions.push(transaction);
    saveTransactions();
    updateApp();
    transactionForm.reset();
    dateInput.value = new Date().toLocaleDateString("en-CA");
    errorMessage.textContent = "";
});
const updateSummary = () => {
    const income = transactions
        .filter(t => t.type === "income")
        .reduce((total, t) => total + t.amount, 0);
    const expense = transactions
        .filter(t => t.type === "expense")
        .reduce((total, t) => total + t.amount, 0);
    const balance = income - expense;
    document.getElementById("totalIncome").textContent = formatCurrency(income);
    document.getElementById("totalExpense").textContent = formatCurrency(expense);
    document.getElementById("balance").textContent = formatCurrency(balance);
};
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};
const displayTransactions = () => {
    const selectedType = filterType.value;
    const filteredTransactions = transactions.filter(t => {
        return selectedType === "all" || t.type === selectedType;
    });
    transactionList.innerHTML = "";
    if (filteredTransactions.length === 0) {
        emptyMessage.style.display = "block";
        if (transactions.length > 0) {
            emptyMessage.textContent = "No transactions found for this filter.";
        } else {
            emptyMessage.textContent =
                "No transactions yet. Add your first transaction!";
        }
        return;
    }
    emptyMessage.style.display = "none";
    filteredTransactions.forEach(({id, description, category, date, type, amount}) => {
        const row = document.createElement("tr");
        const typeClass = type === "income" ? "income-text" : "expense-text";
        row.innerHTML = `
            <td>${escapeHTML(description)}</td>
            <td>${escapeHTML(category)}</td>
            <td>${escapeHTML(date)}</td>
            <td class="${typeClass}">
                ${type === "income" ? "Income" : "Expense"}
            </td>
            <td class="${typeClass}">
                ${formatCurrency(amount)}
            </td>
            <td>
                <button class="delete-btn" data-id="${id}">
                    Delete
                </button>
            </td>
        `;
        transactionList.appendChild(row);
    });

};
const escapeHTML = (value) => {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
};
transactionList.addEventListener("click", function(event) {
    if (event.target.classList.contains("delete-btn")) {
        const id = event.target.dataset.id;
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        updateApp();
    }
});
filterType.addEventListener("change", displayTransactions);
const updateApp = () => {
    updateSummary();
    displayTransactions();
};
updateApp();
const themeToggle = document.getElementById("themeToggle");
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    if (document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️ Light Mode";
        localStorage.setItem("theme", "dark");
    }
    else {
        themeToggle.textContent = "🌙 Dark Mode";
        localStorage.setItem("theme", "light");
    }
});