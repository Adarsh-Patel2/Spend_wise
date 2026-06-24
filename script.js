// -------------------------------------------------------------
// SpendWise — Application Core Logic
// Features: Local Storage, Validations, Charts, Filters, Animations, Theme Toggle
// -------------------------------------------------------------

// Application State
let expenses = [];
let chartInstance = null;

// DOM Elements
const expenseForm = document.getElementById('expense-form');
const expenseNameInput = document.getElementById('expense-name');
const expenseAmountInput = document.getElementById('expense-amount');
const expenseCategoryInput = document.getElementById('expense-category');
const expenseDateInput = document.getElementById('expense-date');

const totalSpentEl = document.getElementById('total-spent-val');
const totalTxsEl = document.getElementById('total-txs-val');
const topCategoryEl = document.getElementById('top-category-val');
const topCategorySpendEl = document.getElementById('top-category-spend');
const txFrequencyTextEl = document.getElementById('tx-frequency-text');

const expensesList = document.getElementById('expenses-list');
const emptyStateEl = document.getElementById('empty-state');
const transactionsTable = document.getElementById('transactions-table');

const searchInput = document.getElementById('search-input');
const filterCategory = document.getElementById('filter-category');
const sortOrder = document.getElementById('sort-order');

const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeIcon = document.getElementById('theme-icon');
const clearDataBtn = document.getElementById('clear-data-btn');
const toastContainer = document.getElementById('toast-container');

const categoryChartCanvas = document.getElementById('category-chart');
const chartEmptyStateEl = document.getElementById('chart-empty-state');

// Category Visual Configuration (matching style.css variables)
const categoryConfig = {
  Food: { icon: 'utensils', color: '#f97316', class: 'cat-food' },
  Transport: { icon: 'car', color: '#0ea5e9', class: 'cat-transport' },
  Entertainment: { icon: 'film', color: '#a855f7', class: 'cat-entertainment' },
  Shopping: { icon: 'shopping-bag', color: '#ec4899', class: 'cat-shopping' },
  Utilities: { icon: 'zap', color: '#eab308', class: 'cat-utilities' },
  Other: { icon: 'box', color: '#64748b', class: 'cat-other' }
};

// -------------------------------------------------------------
// Initialization
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  // 1. Set current date as default date input value
  const today = new Date().toISOString().split('T')[0];
  expenseDateInput.value = today;

  // 2. Load Theme Preference
  initTheme();

  // 3. Load Expense Data
  loadExpenses();

  // 4. Set Event Listeners
  expenseForm.addEventListener('submit', handleAddExpense);
  searchInput.addEventListener('input', renderExpenses);
  filterCategory.addEventListener('change', renderExpenses);
  sortOrder.addEventListener('change', renderExpenses);
  themeToggleBtn.addEventListener('click', toggleTheme);
  clearDataBtn.addEventListener('click', handleClearAll);

  // Initialize Lucide Icons initially
  lucide.createIcons();
});

// -------------------------------------------------------------
// Toast Notifications
// -------------------------------------------------------------
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconName = type === 'success' ? 'check-circle' : 'alert-circle';
  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  lucide.createIcons({ attrs: { class: 'toast-icon' } });

  // Auto remove toast after animation finishes
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// -------------------------------------------------------------
// Theme Management (Dark / Light Theme)
// -------------------------------------------------------------
function initTheme() {
  const savedTheme = localStorage.getItem('spendwise-theme') || 'dark';
  if (savedTheme === 'light') {
    document.body.classList.add('light-theme');
    themeIcon.setAttribute('data-lucide', 'sun');
  } else {
    document.body.classList.remove('light-theme');
    themeIcon.setAttribute('data-lucide', 'moon');
  }
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('spendwise-theme', isLight ? 'light' : 'dark');
  
  // Re-initialize theme icon
  themeIcon.setAttribute('data-lucide', isLight ? 'sun' : 'moon');
  lucide.createIcons();
  
  // Redraw chart to update font colors for light/dark mode compatibility
  updateChart();
  showToast(`${isLight ? 'Light' : 'Dark'} mode activated`, 'success');
}

// -------------------------------------------------------------
// Data Persistence (Local Storage)
// -------------------------------------------------------------
function saveExpenses() {
  localStorage.setItem('spendwise-expenses', JSON.stringify(expenses));
  updateDashboard();
}

function loadExpenses() {
  const stored = localStorage.getItem('spendwise-expenses');
  if (stored) {
    try {
      expenses = JSON.parse(stored);
    } catch (e) {
      expenses = [];
      showToast('Error parsing local data. Resetting list.', 'danger');
    }
  } else {
    expenses = [];
  }
  updateDashboard();
  renderExpenses();
}

// -------------------------------------------------------------
// Dashboard Operations & Math
// -------------------------------------------------------------
function updateDashboard() {
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  
  // 1. Total Spent
  totalSpentEl.innerText = formatCurrency(total);

  // 2. Transaction Count & Frequency footer
  totalTxsEl.innerText = expenses.length;
  if (expenses.length === 0) {
    txFrequencyTextEl.innerText = 'No records logged';
  } else if (expenses.length === 1) {
    txFrequencyTextEl.innerText = '1 transaction recorded';
  } else {
    txFrequencyTextEl.innerText = `${expenses.length} total transactions`;
  }

  // 3. Top Category calculations
  if (expenses.length === 0) {
    topCategoryEl.innerText = '—';
    topCategorySpendEl.innerText = '₹0.00 spent';
  } else {
    const categoryTotals = {};
    expenses.forEach(item => {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });

    let topCat = '—';
    let maxSpend = 0;
    Object.entries(categoryTotals).forEach(([cat, val]) => {
      if (val > maxSpend) {
        maxSpend = val;
        topCat = cat;
      }
    });

    topCategoryEl.innerText = topCat;
    topCategorySpendEl.innerText = `${formatCurrency(maxSpend)} spent`;
  }
}

// Formatting Helper
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(amount);
}

function formatDate(dateString) {
  // Avoid time-zone offset shifting date by parsing explicitly
  const [year, month, day] = dateString.split('-');
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

// -------------------------------------------------------------
// Validation & Form Submission
// -------------------------------------------------------------
function handleAddExpense(e) {
  e.preventDefault();

  const nameVal = expenseNameInput.value.trim();
  const amountVal = parseFloat(expenseAmountInput.value);
  const categoryVal = expenseCategoryInput.value;
  const dateVal = expenseDateInput.value;

  let isValid = true;

  // Validate Name
  if (!nameVal) {
    showError(expenseNameInput, 'name-error');
    isValid = false;
  } else {
    clearError(expenseNameInput, 'name-error');
  }

  // Validate Amount
  if (isNaN(amountVal) || amountVal <= 0) {
    showError(expenseAmountInput, 'amount-error');
    isValid = false;
  } else {
    clearError(expenseAmountInput, 'amount-error');
  }

  // Validate Category
  if (!categoryVal) {
    showError(expenseCategoryInput, 'category-error');
    isValid = false;
  } else {
    clearError(expenseCategoryInput, 'category-error');
  }

  // Validate Date
  if (!dateVal) {
    showError(expenseDateInput, 'date-error');
    isValid = false;
  } else {
    clearError(expenseDateInput, 'date-error');
  }

  if (!isValid) return;

  // Add new expense object
  const newExpense = {
    id: Date.now().toString(),
    name: nameVal,
    amount: amountVal,
    category: categoryVal,
    date: dateVal
  };

  expenses.push(newExpense);
  saveExpenses();
  renderExpenses();

  // Reset form but preserve current date
  expenseNameInput.value = '';
  expenseAmountInput.value = '';
  expenseCategoryInput.value = '';
  const today = new Date().toISOString().split('T')[0];
  expenseDateInput.value = today;

  // Visual success feedback
  showToast('Expense added successfully!', 'success');
}

// Form Helpers
function showError(inputEl, errorId) {
  const group = inputEl.closest('.form-group');
  if (group) group.classList.add('invalid');
}

function clearError(inputEl, errorId) {
  const group = inputEl.closest('.form-group');
  if (group) group.classList.remove('invalid');
}

// Clear error status while typing/fixing input
[expenseNameInput, expenseAmountInput, expenseCategoryInput, expenseDateInput].forEach(input => {
  input.addEventListener('input', () => {
    const group = input.closest('.form-group');
    if (group && group.classList.contains('invalid')) {
      group.classList.remove('invalid');
    }
  });
  // Special case for select change
  if (input.tagName === 'SELECT') {
    input.addEventListener('change', () => {
      const group = input.closest('.form-group');
      if (group && group.classList.contains('invalid')) {
        group.classList.remove('invalid');
      }
    });
  }
});

// -------------------------------------------------------------
// Render Operations (List & Empty States)
// -------------------------------------------------------------
function renderExpenses() {
  const query = searchInput.value.toLowerCase().trim();
  const filterCatVal = filterCategory.value;
  const sortVal = sortOrder.value;

  // Filter List
  let filtered = expenses.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(query);
    const matchesCategory = filterCatVal === 'all' || item.category === filterCatVal;
    return matchesSearch && matchesCategory;
  });

  // Sort List
  filtered.sort((a, b) => {
    if (sortVal === 'date-desc') {
      return new Date(b.date) - new Date(a.date);
    } else if (sortVal === 'date-asc') {
      return new Date(a.date) - new Date(b.date);
    } else if (sortVal === 'amount-desc') {
      return b.amount - a.amount;
    } else if (sortVal === 'amount-asc') {
      return a.amount - b.amount;
    }
    return 0;
  });

  // Clear existing markup
  expensesList.innerHTML = '';

  // Toggle Empty State Visuals
  if (filtered.length === 0) {
    emptyStateEl.style.display = 'flex';
    transactionsTable.style.display = 'none';
  } else {
    emptyStateEl.style.display = 'none';
    transactionsTable.style.display = 'table';

    // Populate rows
    filtered.forEach(item => {
      const config = categoryConfig[item.category] || categoryConfig.Other;
      const tr = document.createElement('tr');
      tr.setAttribute('data-id', item.id);

      tr.innerHTML = `
        <td data-label="Expense Name">${escapeHTML(item.name)}</td>
        <td data-label="Category">
          <span class="category-pill ${config.class}">
            <i data-lucide="${config.icon}" style="width:12px;height:12px;"></i>
            <span>${item.category}</span>
          </span>
        </td>
        <td data-label="Date" class="td-date">${formatDate(item.date)}</td>
        <td data-label="Amount" class="text-right td-amount">${formatCurrency(item.amount)}</td>
        <td data-label="Action" class="text-center">
          <button class="btn-delete" title="Delete Expense" aria-label="Delete Expense" onclick="deleteExpense('${item.id}')">
            <i data-lucide="trash"></i>
          </button>
        </td>
      `;
      expensesList.appendChild(tr);
    });
  }

  // Draw chart based on complete current list
  updateChart();

  // Draw newly appended Lucide icons
  lucide.createIcons();
}

// Utility to escape user text in DOM elements
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// -------------------------------------------------------------
// Delete Actions with Transitions
// -------------------------------------------------------------
window.deleteExpense = function(id) {
  // Find row to animate
  const row = document.querySelector(`tr[data-id="${id}"]`);
  
  if (row) {
    row.classList.add('row-fade-out');
    // Wait for animation to finish before actual state splice & render
    setTimeout(() => {
      expenses = expenses.filter(item => item.id !== id);
      saveExpenses();
      renderExpenses();
      showToast('Expense removed', 'success');
    }, 350);
  } else {
    // Fallback if DOM row is not found directly
    expenses = expenses.filter(item => item.id !== id);
    saveExpenses();
    renderExpenses();
  }
};

function handleClearAll() {
  if (expenses.length === 0) {
    showToast('No transaction records to clear.', 'danger');
    return;
  }

  if (confirm('Are you absolutely sure you want to clear all expenses? This action cannot be undone.')) {
    expenses = [];
    saveExpenses();
    renderExpenses();
    showToast('All transaction records cleared.', 'success');
  }
}

// -------------------------------------------------------------
// Chart.js Visualization Logic
// -------------------------------------------------------------
function updateChart() {
  // 1. Group values by category
  const categoryTotals = {};
  let totalValidSpend = 0;

  expenses.forEach(item => {
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    totalValidSpend += item.amount;
  });

  // 2. Toggle empty chart overlay
  if (totalValidSpend === 0) {
    categoryChartCanvas.style.display = 'none';
    chartEmptyStateEl.style.display = 'flex';
    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }
    return;
  }

  categoryChartCanvas.style.display = 'block';
  chartEmptyStateEl.style.display = 'none';

  // 3. Prepare data variables for Chart.js
  const categories = Object.keys(categoryTotals);
  const dataValues = Object.values(categoryTotals);
  const bgColors = categories.map(cat => categoryConfig[cat]?.color || '#64748b');

  // Detect theme state to dynamic style Chart font colors
  const isLightTheme = document.body.classList.contains('light-theme');
  const themeTextColor = isLightTheme ? '#0f172a' : '#f8fafc';
  const themeTooltipBg = isLightTheme ? '#ffffff' : '#1e293b';
  const themeTooltipBorder = isLightTheme ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.08)';

  // 4. Create or update Chart.js Instance
  if (chartInstance) {
    chartInstance.data.labels = categories;
    chartInstance.data.datasets[0].data = dataValues;
    chartInstance.data.datasets[0].backgroundColor = bgColors;
    // Update labels styling on runtime theme change
    chartInstance.options.plugins.legend.labels.color = themeTextColor;
    chartInstance.options.plugins.tooltip.backgroundColor = themeTooltipBg;
    chartInstance.options.plugins.tooltip.titleColor = themeTextColor;
    chartInstance.options.plugins.tooltip.bodyColor = themeTextColor;
    chartInstance.options.plugins.tooltip.borderColor = themeTooltipBorder;
    chartInstance.update();
  } else {
    const ctx = categoryChartCanvas.getContext('2d');
    chartInstance = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: categories,
        datasets: [{
          data: dataValues,
          backgroundColor: bgColors,
          borderWidth: isLightTheme ? 2 : 0,
          borderColor: isLightTheme ? '#ffffff' : 'transparent',
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: themeTextColor,
              font: {
                family: 'Inter',
                size: 11,
                weight: 500
              },
              boxWidth: 12,
              padding: 15
            }
          },
          tooltip: {
            backgroundColor: themeTooltipBg,
            titleColor: themeTextColor,
            bodyColor: themeTextColor,
            borderColor: themeTooltipBorder,
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: function(context) {
                const value = context.raw;
                const percentage = ((value / totalValidSpend) * 100).toFixed(1);
                return ` ${context.label}: ${formatCurrency(value)} (${percentage}%)`;
              }
            }
          }
        }
      }
    });
  }
}
