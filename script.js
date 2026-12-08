
const transactionForm = document.getElementById("transactionForm");
const transactionList = document.getElementById("transactionList");
const errorMessage = document.getElementById("errorMessage");

const totalIncomeElement = document.getElementById("totalIncome");
const totalExpenseElement = document.getElementById("totalExpense");
const balanceElement = document.getElementById("balance");

const filterElement = document.getElementById("filter");
const themeToggle = document.getElementById("themeToggle");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Set today's date
document.getElementById("date").value =
    new Date().toISOString().split("T")[0];

// Save transactions in browser
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};

// Format currency
const formatMoney = amount => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// Add transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!description || !category || !type || !date) {
        errorMessage.textContent = "Please fill all fields.";
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        errorMessage.textContent = "Amount must be greater than zero.";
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
    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    errorMessage.textContent = "";
});

// Calculate summary
const updateSummary = () => {
    const income = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + item.amount, 0);

    const expenses = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + item.amount, 0);

    totalIncomeElement.textContent = formatMoney(income);
    totalExpenseElement.textContent = formatMoney(expenses);
    balanceElement.textContent = formatMoney(income - expenses);
};

// Display transactions
const displayTransactions = () => {
    const filterValue = filterElement.value;

    const filteredTransactions = transactions.filter(item =>
        filterValue === "all" || item.type === filterValue
    );

    transactionList.innerHTML = "";

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            `<p class="empty">No transactions found.</p>`;
        return;
    }

    filteredTransactions
        .slice()
        .sort((a, b) => b.date.localeCompare(a.date))
        .forEach(item => {

            const div = document.createElement("div");

            div.className = `transaction ${
                item.type === "income" ? "income-item" : "expense-item"
            }`;

            const details = document.createElement("div");
            const title = document.createElement("h3");
            const metadata = document.createElement("p");
            const amount = document.createElement("strong");
            const deleteButton = document.createElement("button");

            title.textContent = item.description;
            metadata.textContent = `${item.category} | ${item.date}`;

            amount.textContent =
                `${item.type === "income" ? "+" : "-"}${formatMoney(item.amount)}`;

            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.setAttribute(
                "aria-label",
                `Delete transaction ${item.description}`
            );

            deleteButton.addEventListener("click", () => {
                deleteTransaction(item.id);
            });

            details.append(title, metadata);
            div.append(details, amount, deleteButton);

            transactionList.appendChild(div);
        });
};

// Delete transaction
const deleteTransaction = id => {
    transactions = transactions.filter(item => item.id !== id);

    saveTransactions();
    updateApp();
};

// Update everything
const updateApp = () => {
    updateSummary();
    displayTransactions();
};

// Filter
filterElement.addEventListener("change", displayTransactions);

// Dark mode
themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    themeToggle.textContent = document.body.classList.contains("dark")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});

// Initial render
updateApp();
