// Expense Tracker Application
class ExpenseTracker {
    constructor() {
        this.expenses = this.loadFromLocalStorage() || [];
        this.budget = JSON.parse(localStorage.getItem('budget')) || 0;
        this.currentEditId = null;
        this.charts = {
            pie: null,
            bar: null,
            line: null
        };
        this.init();
    }

    // Initialize the application
    init() {
        this.setDefaultDate();
        this.updateUI();
        this.setupEventListeners();
    }

    // Set today's date as default
    setDefaultDate() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('expenseDate').value = today;
    }

    // Setup event listeners
    setupEventListeners() {
        document.addEventListener('DOMContentLoaded', () => {
            this.updateUI();
        });
    }

    // Add expense
    addExpense(event) {
        event.preventDefault();

        const expense = {
            id: Date.now(),
            date: document.getElementById('expenseDate').value,
            category: document.getElementById('expenseCategory').value,
            description: document.getElementById('expenseDescription').value,
            amount: parseFloat(document.getElementById('expenseAmount').value)
        };

        if (!this.validateExpense(expense)) {
            alert('Please fill all fields correctly!');
            return;
        }

        this.expenses.push(expense);
        this.saveToLocalStorage();
        this.clearForm();
        this.updateUI();
        this.showSuccess('Expense added successfully!');
    }

    // Validate expense
    validateExpense(expense) {
        return expense.date && 
               expense.category && 
               expense.description && 
               expense.amount > 0;
    }

    // Clear form
    clearForm() {
        document.getElementById('expenseForm').reset();
        this.setDefaultDate();
    }

    // Delete expense
    deleteExpense(id) {
        if (confirm('Are you sure you want to delete this expense?')) {
            this.expenses = this.expenses.filter(exp => exp.id !== id);
            this.saveToLocalStorage();
            this.updateUI();
            this.showSuccess('Expense deleted successfully!');
        }
    }

    // Open edit modal
    openEditModal(id) {
        this.currentEditId = id;
        const expense = this.expenses.find(exp => exp.id === id);

        if (expense) {
            document.getElementById('editDate').value = expense.date;
            document.getElementById('editCategory').value = expense.category;
            document.getElementById('editDescription').value = expense.description;
            document.getElementById('editAmount').value = expense.amount;
            document.getElementById('editModal').style.display = 'block';
        }
    }

    // Save edited expense
    saveEditedExpense(event) {
        event.preventDefault();

        if (this.currentEditId) {
            const expense = this.expenses.find(exp => exp.id === this.currentEditId);

            if (expense) {
                expense.date = document.getElementById('editDate').value;
                expense.category = document.getElementById('editCategory').value;
                expense.description = document.getElementById('editDescription').value;
                expense.amount = parseFloat(document.getElementById('editAmount').value);

                this.saveToLocalStorage();
                this.updateUI();
                this.closeModal();
                this.showSuccess('Expense updated successfully!');
            }
        }
    }

    // Close modal
    closeModal() {
        document.getElementById('editModal').style.display = 'none';
        this.currentEditId = null;
    }

    // Set budget
    setBudget() {
        const budgetAmount = parseFloat(document.getElementById('monthlyBudget').value);

        if (budgetAmount <= 0) {
            alert('Please enter a valid budget amount!');
            return;
        }

        this.budget = budgetAmount;
        localStorage.setItem('budget', JSON.stringify(this.budget));
        this.updateUI();
        this.showSuccess('Budget set successfully!');
    }

    // Get total expenses
    getTotalExpenses() {
        return this.expenses.reduce((total, exp) => total + exp.amount, 0);
    }

    // Get filtered expenses
    getFilteredExpenses() {
        let filtered = [...this.expenses];

        const category = document.getElementById('filterCategory').value;
        const month = document.getElementById('filterMonth').value;

        if (category) {
            filtered = filtered.filter(exp => exp.category === category);
        }

        if (month) {
            filtered = filtered.filter(exp => exp.date.startsWith(month));
        }

        return filtered;
    }

    // Get expenses by category
    getExpensesByCategory(expenses = this.expenses) {
        const categoryMap = {};

        expenses.forEach(exp => {
            if (!categoryMap[exp.category]) {
                categoryMap[exp.category] = 0;
            }
            categoryMap[exp.category] += exp.amount;
        });

        return categoryMap;
    }

    // Get daily expenses for line chart
    getDailyExpenses(expenses = this.expenses) {
        const dailyMap = {};

        expenses.forEach(exp => {
            if (!dailyMap[exp.date]) {
                dailyMap[exp.date] = 0;
            }
            dailyMap[exp.date] += exp.amount;
        });

        return Object.keys(dailyMap)
            .sort()
            .map(date => ({
                date,
                amount: dailyMap[date]
            }));
    }

    // Update UI
    updateUI() {
        this.updateBalance();
        this.renderExpensesList();
        this.renderExpensesTable();
        this.renderCharts();
    }

    // Update balance display
    updateBalance() {
        const total = this.getTotalExpenses();
        const remaining = this.budget - total;

        document.getElementById('totalExpense').textContent = '₹' + total.toFixed(2);
        document.getElementById('remainingBudget').textContent = '₹' + remaining.toFixed(2);

        // Change color if budget exceeded
        const remainingElement = document.getElementById('remainingBudget');
        if (remaining < 0) {
            remainingElement.style.color = '#ef4444';
        } else {
            remainingElement.style.color = 'inherit';
        }

        // Update monthly budget input
        if (this.budget > 0) {
            document.getElementById('monthlyBudget').value = this.budget;
        }
    }

    // Render expenses list
    renderExpensesList() {
        const expensesList = document.getElementById('expensesList');
        const expenses = this.getFilteredExpenses();

        if (expenses.length === 0) {
            expensesList.innerHTML = '<p class="empty-state">No expenses to display</p>';
            return;
        }

        // Sort by date descending
        expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        expensesList.innerHTML = expenses
            .slice(0, 10)
            .map(exp => `
                <div class="expense-item">
                    <div class="expense-info">
                        <div class="expense-category">${exp.category}</div>
                        <div class="expense-description">${exp.description}</div>
                    </div>
                    <div class="expense-details">
                        <div class="expense-date">${new Date(exp.date).toLocaleDateString()}</div>
                        <div class="expense-amount">₹${exp.amount.toFixed(2)}</div>
                    </div>
                </div>
            `)
            .join('');
    }

    // Render expenses table
    renderExpensesTable() {
        const tbody = document.getElementById('expensesTableBody');
        const expenses = this.getFilteredExpenses();

        if (expenses.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No expenses to display</td></tr>';
            return;
        }

        // Sort by date descending
        expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

        tbody.innerHTML = expenses
            .map(exp => `
                <tr>
                    <td>${new Date(exp.date).toLocaleDateString()}</td>
                    <td>${exp.category}</td>
                    <td>${exp.description}</td>
                    <td>₹${exp.amount.toFixed(2)}</td>
                    <td>
                        <div class="action-cells">
                            <button class="edit-btn" onclick="tracker.openEditModal(${exp.id})">Edit</button>
                            <button class="delete-btn" onclick="tracker.deleteExpense(${exp.id})">Delete</button>
                        </div>
                    </td>
                </tr>
            `)
            .join('');
    }

    // Render charts
    renderCharts() {
        const filteredExpenses = this.getFilteredExpenses();

        this.renderPieChart(filteredExpenses);
        this.renderBarChart(filteredExpenses);
        this.renderLineChart(filteredExpenses);
    }

    // Render pie chart
    renderPieChart(expenses) {
        const ctx = document.getElementById('pieChart').getContext('2d');
        const categoryData = this.getExpensesByCategory(expenses);

        const chartData = {
            labels: Object.keys(categoryData),
            datasets: [{
                data: Object.values(categoryData),
                backgroundColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#d946ef',
                    '#ec4899',
                    '#f43f5e',
                    '#f97316',
                    '#eab308',
                    '#10b981'
                ],
                borderColor: 'white',
                borderWidth: 2,
                borderRadius: 8
            }]
        };

        if (this.charts.pie) {
            this.charts.pie.destroy();
        }

        this.charts.pie = new Chart(ctx, {
            type: 'doughnut',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12,
                                weight: '500'
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return '₹' + context.parsed.toFixed(2);
                            }
                        }
                    }
                }
            }
        });
    }

    // Render bar chart
    renderBarChart(expenses) {
        const ctx = document.getElementById('barChart').getContext('2d');
        const categoryData = this.getExpensesByCategory(expenses);

        const chartData = {
            labels: Object.keys(categoryData),
            datasets: [{
                label: 'Expense Amount',
                data: Object.values(categoryData),
                backgroundColor: '#6366f1',
                borderColor: '#5558e3',
                borderWidth: 2,
                borderRadius: 8,
                hoverBackgroundColor: '#5558e3'
            }]
        };

        if (this.charts.bar) {
            this.charts.bar.destroy();
        }

        this.charts.bar = new Chart(ctx, {
            type: 'bar',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return '₹' + context.parsed.x.toFixed(2);
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    // Render line chart
    renderLineChart(expenses) {
        const ctx = document.getElementById('lineChart').getContext('2d');
        const dailyExpenses = this.getDailyExpenses(expenses);

        const chartData = {
            labels: dailyExpenses.map(d => new Date(d.date).toLocaleDateString()),
            datasets: [{
                label: 'Daily Expenses',
                data: dailyExpenses.map(d => d.amount),
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: 'white',
                pointBorderWidth: 2,
                pointHoverRadius: 7
            }]
        };

        if (this.charts.line) {
            this.charts.line.destroy();
        }

        this.charts.line = new Chart(ctx, {
            type: 'line',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        labels: {
                            padding: 15,
                            font: {
                                size: 12,
                                weight: '500'
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return '₹' + context.parsed.y.toFixed(2);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '₹' + value;
                            }
                        }
                    }
                }
            }
        });
    }

    // Switch chart
    switchChart(chartType) {
        const charts = ['pieChart', 'barChart', 'lineChart'];
        const buttons = document.querySelectorAll('.tab-btn');

        charts.forEach(chart => {
            document.getElementById(chart).style.display = 'none';
        });

        buttons.forEach(btn => btn.classList.remove('active'));

        document.getElementById(chartType + 'Chart').style.display = 'block';
        event.target.classList.add('active');
    }

    // Filter expenses
    filterExpenses() {
        this.updateUI();
    }

    // Reset filters
    resetFilters() {
        document.getElementById('filterCategory').value = '';
        document.getElementById('filterMonth').value = '';
        this.updateUI();
    }

    // Export to CSV
    exportToCSV() {
        const expenses = this.getFilteredExpenses();
        if (expenses.length === 0) {
            alert('No expenses to export!');
            return;
        }

        let csv = 'Date,Category,Description,Amount\n';

        expenses.forEach(exp => {
            const row = `${exp.date},${exp.category},"${exp.description}",${exp.amount}`;
            csv += row + '\n';
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expenses_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showSuccess('Expenses exported successfully!');
    }

    // Download report
    downloadReport() {
        const expenses = this.getFilteredExpenses();
        const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
        const categoryData = this.getExpensesByCategory(expenses);

        let report = 'EXPENSE TRACKER REPORT\n';
        report += '='.repeat(50) + '\n\n';
        report += `Generated: ${new Date().toLocaleString()}\n`;
        report += `Total Expenses: ₹${total.toFixed(2)}\n`;
        report += `Monthly Budget: ₹${this.budget.toFixed(2)}\n`;
        report += `Remaining: ₹${(this.budget - total).toFixed(2)}\n\n`;

        report += 'EXPENSES BY CATEGORY:\n';
        report += '-'.repeat(50) + '\n';
        Object.entries(categoryData).forEach(([category, amount]) => {
            const percentage = ((amount / total) * 100).toFixed(2);
            report += `${category}: ₹${amount.toFixed(2)} (${percentage}%)\n`;
        });

        report += '\n' + '='.repeat(50) + '\n';
        report += 'DETAILED EXPENSES:\n';
        report += '-'.repeat(50) + '\n';

        expenses
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(exp => {
                report += `\n${new Date(exp.date).toLocaleDateString()} - ${exp.category}\n`;
                report += `Description: ${exp.description}\n`;
                report += `Amount: ₹${exp.amount.toFixed(2)}\n`;
            });

        const blob = new Blob([report], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `expense_report_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showSuccess('Report downloaded successfully!');
    }

    // Clear all data
    clearAllData() {
        if (confirm('Are you sure you want to clear all data? This cannot be undone!')) {
            this.expenses = [];
            this.budget = 0;
            localStorage.removeItem('expenses');
            localStorage.removeItem('budget');
            this.updateUI();
            document.getElementById('monthlyBudget').value = '';
            this.showSuccess('All data cleared successfully!');
        }
    }

    // Show success message
    showSuccess(message) {
        const originalText = document.body.innerHTML;
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #10b981;
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    // Save to local storage
    saveToLocalStorage() {
        localStorage.setItem('expenses', JSON.stringify(this.expenses));
    }

    // Load from local storage
    loadFromLocalStorage() {
        return JSON.parse(localStorage.getItem('expenses'));
    }
}

// Make functions globally accessible
let tracker;

document.addEventListener('DOMContentLoaded', () => {
    tracker = new ExpenseTracker();
});

function addExpense(event) {
    tracker.addExpense(event);
}

function deleteExpense(id) {
    tracker.deleteExpense(id);
}

function setBudget() {
    tracker.setBudget();
}

function filterExpenses() {
    tracker.filterExpenses();
}

function resetFilters() {
    tracker.resetFilters();
}

function exportToCSV() {
    tracker.exportToCSV();
}

function downloadReport() {
    tracker.downloadReport();
}

function clearAllData() {
    tracker.clearAllData();
}

function switchChart(chartType) {
    tracker.switchChart(chartType);
}

function closeModal() {
    tracker.closeModal();
}

function saveEditedExpense(event) {
    tracker.saveEditedExpense(event);
}

function openEditModal(id) {
    tracker.openEditModal(id);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target == modal) {
        modal.style.display = 'none';
    }
}

// Add some CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
