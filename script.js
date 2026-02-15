// Load transactions from localStorage
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Current filters
let currentFilters = {
    type: 'all',
    category: 'all',
    month: ''
};

// DOM elements
const transactionForm = document.getElementById('transaction-form');
const transactionsList = document.getElementById('transactions-list');
const totalIncomeEl = document.getElementById('total-income');
const totalExpensesEl = document.getElementById('total-expenses');
const balanceEl = document.getElementById('balance');
const expenseBarsEl = document.getElementById('expense-bars');
const applyFilterBtn = document.getElementById('apply-filter');
const clearFilterBtn = document.getElementById('clear-filter');

// Initialize app
function init() {
    updateUI();
    setDefaultDate();
}

// Set default date to today
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
}

// Add transaction
function addTransaction(amount, type, category, date) {
    const transaction = {
        id: Date.now(),
        amount: parseFloat(amount),
        type,
        category,
        date
    };
    transactions.push(transaction);
    saveTransactions();
    updateUI();
}

// Save to localStorage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Update UI
function updateUI() {
    displayTransactions();
    updateSummary();
    updateExpenseBars();
}

// Display transactions
function displayTransactions() {
    transactionsList.innerHTML = '';
    let filteredTransactions = transactions.slice();
    
    // Apply filters
    if (currentFilters.type !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.type === currentFilters.type);
    }
    if (currentFilters.category !== 'all') {
        filteredTransactions = filteredTransactions.filter(t => t.category === currentFilters.category);
    }
    if (currentFilters.month) {
        filteredTransactions = filteredTransactions.filter(t => t.date.startsWith(currentFilters.month));
    }
    
    filteredTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));
    filteredTransactions.forEach(transaction => {
        const li = document.createElement('li');
        li.className = 'transaction-item';
        li.innerHTML = `
            <div>
                <span class="transaction-amount ${transaction.type}">${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toFixed(2)}</span>
                <span>${transaction.category}</span>
                <span>${formatDate(transaction.date)}</span>
            </div>
            <button onclick="deleteTransaction(${transaction.id})">Delete</button>
        `;
        transactionsList.appendChild(li);
    });
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    saveTransactions();
    updateUI();
}

// Update summary
function updateSummary() {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    const monthlyTransactions = transactions.filter(t => t.date.startsWith(currentMonth));
    
    const totalIncome = monthlyTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = monthlyTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;
    
    totalIncomeEl.textContent = `$${totalIncome.toFixed(2)}`;
    totalExpensesEl.textContent = `$${totalExpenses.toFixed(2)}`;
    balanceEl.textContent = `$${balance.toFixed(2)}`;
    balanceEl.style.color = balance >= 0 ? 'green' : 'red';
}

// Update expense bars
function updateExpenseBars() {
    expenseBarsEl.innerHTML = '';
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthlyExpenses = transactions.filter(t => t.type === 'expense' && t.date.startsWith(currentMonth));
    
    const categoryTotals = {};
    monthlyExpenses.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });
    
    const maxAmount = Math.max(...Object.values(categoryTotals), 0);
    
    Object.entries(categoryTotals).forEach(([category, amount]) => {
        const barWidth = maxAmount > 0 ? (amount / maxAmount) * 300 : 0;
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.innerHTML = `
            <span class="bar-label">${category}:</span>
            <div class="bar-fill" style="width: ${barWidth}px;"></div>
            <span>$${amount.toFixed(2)}</span>
        `;
        expenseBarsEl.appendChild(bar);
    });
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Event listeners
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = document.getElementById('amount').value;
    const type = document.getElementById('type').value;
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    
    addTransaction(amount, type, category, date);
    transactionForm.reset();
    setDefaultDate();
});

applyFilterBtn.addEventListener('click', () => {
    currentFilters.type = document.getElementById('filter-type').value;
    currentFilters.category = document.getElementById('filter-category').value;
    currentFilters.month = document.getElementById('filter-month').value;
    displayTransactions();
});

clearFilterBtn.addEventListener('click', () => {
    currentFilters = { type: 'all', category: 'all', month: '' };
    document.getElementById('filter-type').value = 'all';
    document.getElementById('filter-category').value = 'all';
    document.getElementById('filter-month').value = '';
    displayTransactions();
});

// Initialize app
init();