/* --- MAIN COORDINATOR & UI BOOTSTRAPPER --- */

import { 
    getTransactions, 
    getBudgets, 
    commitTransaction, 
    deleteTransaction, 
    saveBudgets,
    saveTransactions
} from './storage.js';
import { 
    CATEGORY_CONFIG, 
    formatCurrency, 
    formatFriendlyDate, 
    escapeHTML, 
    exportToCSV, 
    getCategorySVG 
} from './utils.js';
import { 
    generateInsights, 
    getCategoryBudgetProgress 
} from './insights.js';
import { 
    renderCategoryChart, 
    renderTrendChart, 
    updateChartsTheme 
} from './charts.js';

// Application global UI states
let activeTab = 'dashboard';
let activeTrendRange = 'month';
let ledgerFilters = {
    search: '',
    type: 'all',
    category: 'all',
    method: 'all',
    sort: 'date-desc'
};

// Toast notification trigger
export function showToast(title, message, type = 'info') {
    const container = document.getElementById('toast-notifications');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Choose icon path based on type
    const icons = {
        success: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`,
        danger: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
        warning: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="12 2 2 22 22 22"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        info: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-content">
            <h4 class="toast-title">${escapeHTML(title)}</h4>
            <p class="toast-message">${escapeHTML(message)}</p>
        </div>
    `;
    
    container.appendChild(toast);
    
    // Trigger smooth fade in
    setTimeout(() => {
        toast.classList.add('toast-show');
    }, 50);
    
    // Automatic cleanup
    setTimeout(() => {
        toast.classList.remove('toast-show');
        setTimeout(() => {
            container.removeChild(toast);
        }, 400);
    }, 4000);
}

// -------------------------------------------------------------
// 1. UI RENDERING CORE PIPELINES
// -------------------------------------------------------------

function refreshDashboardData() {
    const list = getTransactions();
    const budgets = getBudgets();
    
    // Calculated aggregates
    const inflows = list.filter(t => t.type === 'income').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const outflows = list.filter(t => t.type === 'expense').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const netBalance = inflows - outflows;
    
    // Update KPI card text
    document.getElementById('kpi-balance').innerText = formatCurrency(netBalance);
    document.getElementById('kpi-income').innerText = formatCurrency(inflows);
    document.getElementById('kpi-expense').innerText = formatCurrency(outflows);
    
    // Net balance trend card text update
    const balanceTrend = document.getElementById('kpi-balance-trend');
    if (netBalance > 0) {
        balanceTrend.className = 'kpi-trend trend-up';
        balanceTrend.innerHTML = '<span>Net balance surplus active</span>';
    } else if (netBalance < 0) {
        balanceTrend.className = 'kpi-trend trend-down';
        balanceTrend.innerHTML = '<span>Accounts in deficit</span>';
    } else {
        balanceTrend.className = 'kpi-trend trend-neutral';
        balanceTrend.innerHTML = '<span>No account balance change</span>';
    }
    
    // Dynamic KPI percents compared to mock base limits
    document.getElementById('income-percentage').innerText = 'Stipend + Freelance logs';
    document.getElementById('expense-percentage').innerText = `${((outflows / (inflows || 1)) * 100).toFixed(0)}% of income spent`;
    
    // Calculate global budget coverage ratios
    const totalBudgetLimit = Object.values(budgets).reduce((a, b) => a + b, 0);
    const totalSpentInBudgeted = list
        .filter(t => t.type === 'expense' && budgets[t.category] !== undefined)
        .reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    
    const budgetUsagePct = totalBudgetLimit > 0 ? Math.min((totalSpentInBudgeted / totalBudgetLimit) * 100, 100) : 0;
    
    // Circular Progress render
    const circle = document.getElementById('kpi-budget-circle');
    if (circle) {
        // SVG circle stroke-dasharray math (radius is 15.9155, circumference is 100)
        circle.setAttribute('stroke-dasharray', `${budgetUsagePct.toFixed(0)}, 100`);
    }
    document.getElementById('kpi-budget-percent').innerText = `${budgetUsagePct.toFixed(0)}%`;
    document.getElementById('budget-ratio-text').innerText = `${formatCurrency(totalSpentInBudgeted)} / ${formatCurrency(totalBudgetLimit)} limit`;
    
    const budgetStatus = document.getElementById('budget-status-text');
    if (budgetUsagePct >= 100) {
        budgetStatus.innerText = 'Budget Depleted!';
        budgetStatus.className = 'budget-status text-down amount-expense';
    } else if (budgetUsagePct >= 80) {
        budgetStatus.innerText = 'Warning Limits reached!';
        budgetStatus.className = 'budget-status amount-expense';
    } else {
        budgetStatus.innerText = 'Within Safe Limits';
        budgetStatus.className = 'budget-status trend-up';
    }
    
    // Render Recent Operations (Limit to 5 entries)
    renderRecentTable(list);
    
    // Render Insights Feed
    renderInsightsFeed();
    
    // Render Budget Monitors
    renderBudgetThresholds();
    
    // Render Charts
    const trendCanvas = document.getElementById('trendChart');
    const catCanvas = document.getElementById('categoryChart');
    
    if (trendCanvas) renderTrendChart(trendCanvas, list, activeTrendRange);
    if (catCanvas) renderCategoryChart(catCanvas, list);
}

function renderRecentTable(list) {
    const tbody = document.getElementById('recent-ledger-tbody');
    if (!tbody) return;
    
    const sorted = [...list].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
    
    if (sorted.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-secondary);">No transactions logged yet. Click Add Transaction!</td></tr>`;
        return;
    }
    
    tbody.innerHTML = sorted.map(t => {
        const catConfig = CATEGORY_CONFIG[t.category] || CATEGORY_CONFIG.Other;
        const color = catConfig.color;
        const bg = catConfig.bg;
        const sign = t.type === 'income' ? '+' : '-';
        const amtClass = t.type === 'income' ? 'amount-income' : 'amount-expense';
        
        return `
            <tr>
                <td>
                    <div class="transaction-row-info">
                        <div class="category-icon-badge" style="background: ${bg};">
                            ${getCategorySVG(t.category)}
                        </div>
                        <div class="title-subtext">
                            <h4>${escapeHTML(t.title)}</h4>
                            <span>${escapeHTML(t.notes || 'No description')}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge-tag" style="border-color: ${color}40; color: ${color}; background: ${bg};">
                        ${escapeHTML(t.category)}
                    </span>
                </td>
                <td>${formatFriendlyDate(t.date)}</td>
                <td>${escapeHTML(t.method)}</td>
                <td>
                    <span class="amount-text ${amtClass}">
                        ${sign}${formatCurrency(t.amount)}
                    </span>
                </td>
                <td class="align-right">
                    <div class="row-actions">
                        <button class="btn-icon-action edit-action" data-id="${t.id}" title="Edit Record">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="btn-icon-action delete-action" data-id="${t.id}" title="Delete Record">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Bind action events
    bindRowActions(tbody);
}

function renderInsightsFeed() {
    const feed = document.getElementById('insights-container');
    if (!feed) return;
    
    const items = generateInsights();
    
    feed.innerHTML = items.map(ins => {
        // Choose badge classes
        const classes = {
            tip: 'insight-tip',
            success: 'insight-success',
            warning: 'insight-warning',
            critical: 'insight-critical'
        }[ins.type] || '';
        
        return `
            <div class="insight-item ${classes}">
                <div class="insight-item-header">
                    <span class="insight-title">${escapeHTML(ins.title)}</span>
                    <span class="insight-time">${escapeHTML(ins.time)}</span>
                </div>
                <p class="insight-body">${escapeHTML(ins.body)}</p>
            </div>
        `;
    }).join('');
}

function renderBudgetThresholds() {
    const container = document.getElementById('budget-limits-container');
    if (!container) return;
    
    const progressList = getCategoryBudgetProgress();
    
    container.innerHTML = progressList.map(item => {
        // Cap percent drawing bar to 100% max width
        const fillPct = Math.min(item.percent, 100);
        
        // Choose classes based on utilization
        let barClass = 'progress-normal';
        if (item.status === 'danger') barClass = 'progress-exceeded';
        else if (item.status === 'warning') barClass = 'progress-warning';
        
        return `
            <div class="budget-threshold-item">
                <div class="threshold-details">
                    <span class="threshold-cat-name">
                        <span class="pulse-badge" style="background: ${item.color}; box-shadow: none;"></span>
                        ${escapeHTML(item.label)}
                    </span>
                    <span class="threshold-amounts">
                        <span>${formatCurrency(item.spent)}</span> / ${formatCurrency(item.limit)}
                    </span>
                </div>
                <div class="progress-track-bar">
                    <div class="progress-fill-bar ${barClass}" style="width: ${fillPct.toFixed(0)}%; background-color: ${item.color}"></div>
                </div>
            </div>
        `;
    }).join('');
}

// -------------------------------------------------------------
// 2. LEDGER VIEW MANAGEMENT PIPELINES
// -------------------------------------------------------------

function refreshLedgerData() {
    const list = getTransactions();
    
    // 1. Filter transactions based on filters state
    let filtered = list.filter(t => {
        // Search matches
        const matchesSearch = t.title.toLowerCase().includes(ledgerFilters.search.toLowerCase()) ||
                            (t.notes || '').toLowerCase().includes(ledgerFilters.search.toLowerCase()) ||
                            (t.tags || []).some(tg => tg.toLowerCase().includes(ledgerFilters.search.toLowerCase())) ||
                            t.category.toLowerCase().includes(ledgerFilters.search.toLowerCase());
                            
        // Type filter
        const matchesType = ledgerFilters.type === 'all' ? true : t.type === ledgerFilters.type;
        
        // Category filter
        const matchesCategory = ledgerFilters.category === 'all' ? true : t.category === ledgerFilters.category;
        
        // Method filter
        const matchesMethod = ledgerFilters.method === 'all' ? true : t.method === ledgerFilters.method;
        
        return matchesSearch && matchesType && matchesCategory && matchesMethod;
    });
    
    // 2. Sort transactions
    filtered.sort((a, b) => {
        if (ledgerFilters.sort === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (ledgerFilters.sort === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (ledgerFilters.sort === 'amount-desc') return parseFloat(b.amount) - parseFloat(a.amount);
        if (ledgerFilters.sort === 'amount-asc') return parseFloat(a.amount) - parseFloat(b.amount);
        return 0;
    });
    
    // Update count display
    document.getElementById('ledger-stats-sum-text').innerText = `Showing ${filtered.length} of ${list.length} transaction records`;
    
    // Render table
    const tbody = document.getElementById('full-ledger-tbody');
    const emptyState = document.getElementById('ledger-empty-state');
    
    if (filtered.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    tbody.innerHTML = filtered.map(t => {
        const catConfig = CATEGORY_CONFIG[t.category] || CATEGORY_CONFIG.Other;
        const color = catConfig.color;
        const bg = catConfig.bg;
        const sign = t.type === 'income' ? '+' : '-';
        const amtClass = t.type === 'income' ? 'amount-income' : 'amount-expense';
        
        const tagsBadges = (t.tags || []).map(tg => `<span class="badge-tag">${escapeHTML(tg)}</span>`).join('');
        
        return `
            <tr>
                <td>
                    <div class="transaction-row-info">
                        <div class="category-icon-badge" style="background: ${bg};">
                            ${getCategorySVG(t.category)}
                        </div>
                        <div class="title-subtext">
                            <h4>${escapeHTML(t.title)}</h4>
                            <span>${escapeHTML(t.notes || 'No description')}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="badge-tag" style="border-color: ${color}40; color: ${color}; background: ${bg};">
                        ${escapeHTML(t.category)}
                    </span>
                </td>
                <td>${formatFriendlyDate(t.date)}</td>
                <td>${escapeHTML(t.method)}</td>
                <td>
                    <div class="badge-tags-list">${tagsBadges || '<span style="color: var(--text-secondary); font-size: 0.8rem;">—</span>'}</div>
                </td>
                <td>
                    <span class="amount-text ${amtClass}">
                        ${sign}${formatCurrency(t.amount)}
                    </span>
                </td>
                <td class="align-right">
                    <div class="row-actions">
                        <button class="btn-icon-action edit-action" data-id="${t.id}" title="Edit Record">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button class="btn-icon-action delete-action" data-id="${t.id}" title="Delete Record">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    
    // Bind action events
    bindRowActions(tbody);
}

function bindRowActions(parentContainer) {
    // 1. Edit Action Handler
    parentContainer.querySelectorAll('.edit-action').forEach(btn => {
        btn.addEventListener('click', () => {
            const transId = btn.getAttribute('data-id');
            const list = getTransactions();
            const record = list.find(t => t.id === transId);
            
            if (record) openTransactionModal(record);
        });
    });
    
    // 2. Delete Action Handler
    parentContainer.querySelectorAll('.delete-action').forEach(btn => {
        btn.addEventListener('click', () => {
            const transId = btn.getAttribute('data-id');
            if (confirm("Delete this transaction permanently?")) {
                const updatedList = deleteTransaction(transId);
                showToast("Success", "Transaction destroyed cleanly", "success");
                
                // Repaint current viewport
                if (activeTab === 'dashboard') refreshDashboardData();
                else refreshLedgerData();
            }
        });
    });
}

// -------------------------------------------------------------
// 3. BUDGET MANAGEMENT VIEWPORT RENDERING
// -------------------------------------------------------------

function refreshBudgetsViewport() {
    const container = document.getElementById('full-budget-management-cards');
    if (!container) return;
    
    const progressList = getCategoryBudgetProgress();
    
    container.innerHTML = progressList.map(item => {
        const fillPct = Math.min(item.percent, 100);
        
        let statusText = 'Safe';
        let badgeClass = 'badge-status-safe';
        let barClass = 'progress-normal';
        
        if (item.status === 'danger') {
            statusText = 'Budget Breached';
            badgeClass = 'badge-status-danger';
            barClass = 'progress-exceeded';
        } else if (item.status === 'warning') {
            statusText = 'Limit Warning';
            badgeClass = 'badge-status-warning';
            barClass = 'progress-warning';
        }
        
        return `
            <div class="glass-card budget-limit-card animate-slide-up">
                <div class="budget-limit-card-header">
                    <h3 style="color: ${item.color}">
                        <span class="pulse-badge" style="background: ${item.color}; box-shadow: none;"></span>
                        ${escapeHTML(item.label)}
                    </h3>
                    <div class="budget-limit-card-amounts">
                        <span class="budget-limit-spend">${formatCurrency(item.spent)}</span>
                        <span class="budget-limit-total">of ${formatCurrency(item.limit)} monthly limit</span>
                    </div>
                </div>
                
                <div class="budget-limit-progress-bar">
                    <div class="progress-fill-bar ${barClass}" style="width: ${fillPct.toFixed(0)}%; background-color: ${item.color}"></div>
                </div>
                
                <div class="budget-limit-card-footer">
                    <span class="budget-limit-percent">${item.percent.toFixed(0)}% consumed</span>
                    <span class="budget-limit-status-badge ${badgeClass}">${statusText}</span>
                </div>
            </div>
        `;
    }).join('');
}

// -------------------------------------------------------------
// 4. MODALS & FORMS HANDLERS
// -------------------------------------------------------------

function openTransactionModal(record = null) {
    const modal = document.getElementById('transaction-modal');
    const form = document.getElementById('transaction-form');
    const titleHeader = document.getElementById('modal-title');
    
    form.reset();
    
    // Load categories config to dropdown
    const catSelect = document.getElementById('trans-category');
    catSelect.innerHTML = Object.keys(CATEGORY_CONFIG).map(catKey => {
        const config = CATEGORY_CONFIG[catKey];
        return `<option value="${catKey}">${escapeHTML(config.label)}</option>`;
    }).join('');
    
    if (record) {
        // Edit Mode loading
        titleHeader.innerText = 'Modify Transaction Record';
        document.getElementById('trans-id').value = record.id;
        document.getElementById('trans-title').value = record.title;
        
        // Segment control radio
        if (record.type === 'income') {
            document.getElementById('type-radio-income').checked = true;
        } else {
            document.getElementById('type-radio-expense').checked = true;
        }
        
        document.getElementById('trans-amount').value = record.amount;
        document.getElementById('trans-category').value = record.category;
        document.getElementById('trans-date').value = record.date;
        document.getElementById('trans-method').value = record.method;
        document.getElementById('trans-tags').value = (record.tags || []).join(', ');
        document.getElementById('trans-notes').value = record.notes || '';
    } else {
        // Add Mode resetting defaults
        titleHeader.innerText = 'Log Financial Transaction';
        document.getElementById('trans-id').value = '';
        
        // Default today's date formatted to local timezone ISO string
        document.getElementById('trans-date').value = new Date().toISOString().slice(0, 10);
        document.getElementById('type-radio-expense').checked = true;
    }
    
    modal.classList.remove('hidden');
}

function closeTransactionModal() {
    document.getElementById('transaction-modal').classList.add('hidden');
}

function openBudgetModal() {
    const modal = document.getElementById('budget-modal');
    const container = document.getElementById('budget-fields-holder');
    const budgets = getBudgets();
    
    // Filter only expense categories for budget allocations
    container.innerHTML = Object.keys(CATEGORY_CONFIG)
        .filter(catKey => CATEGORY_CONFIG[catKey].type === 'expense')
        .map(catKey => {
            const config = CATEGORY_CONFIG[catKey];
            const currentLimit = budgets[catKey] || 0;
            
            return `
                <div class="budget-modal-row">
                    <div class="budget-modal-info">
                        <span class="pulse-badge" style="background: ${config.color}; box-shadow: none;"></span>
                        <span>${escapeHTML(config.label)}</span>
                    </div>
                    <div class="budget-modal-input-wrapper">
                        <span>$</span>
                        <input type="number" name="budget-${catKey}" step="10" min="0" value="${currentLimit}" required>
                    </div>
                </div>
            `;
        }).join('');
        
    modal.classList.remove('hidden');
}

function closeBudgetModal() {
    document.getElementById('budget-modal').classList.add('hidden');
}

// -------------------------------------------------------------
// 5. BOOTSTRAPPING & DOM EVENT LISTENERS
// -------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    
    // Initialize LocalStorage database tables
    const list = getTransactions();
    
    // Build Navigation routing clicks
    const tabs = ['dashboard', 'ledger', 'budgets'];
    tabs.forEach(tab => {
        const link = document.getElementById(`nav-${tab}`);
        if (link) {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Swap active tab visual
                tabs.forEach(t => document.getElementById(`nav-${t}`).classList.remove('active'));
                link.classList.add('active');
                
                // Switch viewports visibility
                tabs.forEach(t => {
                    const el = document.getElementById(`${t}-tab-content`);
                    if (el) el.classList.add('hidden');
                });
                
                const activeEl = document.getElementById(`${tab}-tab-content`);
                if (activeEl) activeEl.classList.remove('hidden');
                
                activeTab = tab;
                
                // Repaint dynamic data components
                if (tab === 'dashboard') refreshDashboardData();
                else if (tab === 'ledger') refreshLedgerData();
                else if (tab === 'budgets') refreshBudgetsViewport();
            });
        }
    });
    
    // Setup Global Search redirects to Ledger automatically
    const globalSearchInput = document.getElementById('global-search');
    if (globalSearchInput) {
        globalSearchInput.addEventListener('input', (e) => {
            const query = e.target.value;
            ledgerFilters.search = query;
            document.getElementById('ledger-search-input').value = query;
            
            // Redirect views if not already in ledger
            if (activeTab !== 'ledger') {
                document.getElementById('nav-ledger').click();
            } else {
                refreshLedgerData();
            }
        });
    }
    
    // Setup Ledger Filter Select inputs
    document.getElementById('ledger-search-input')?.addEventListener('input', (e) => {
        ledgerFilters.search = e.target.value;
        refreshLedgerData();
    });
    
    // Ledger categories setup filter dropdown
    const catFilter = document.getElementById('filter-category');
    if (catFilter) {
        catFilter.innerHTML = '<option value="all">All Categories</option>' + 
            Object.keys(CATEGORY_CONFIG).map(catKey => {
                const config = CATEGORY_CONFIG[catKey];
                return `<option value="${catKey}">${escapeHTML(config.label)}</option>`;
            }).join('');
            
        catFilter.addEventListener('change', (e) => {
            ledgerFilters.category = e.target.value;
            refreshLedgerData();
        });
    }
    
    // Rest of filters change bindings
    document.getElementById('filter-method')?.addEventListener('change', (e) => {
        ledgerFilters.method = e.target.value;
        refreshLedgerData();
    });
    
    document.getElementById('filter-sort')?.addEventListener('change', (e) => {
        ledgerFilters.sort = e.target.value;
        refreshLedgerData();
    });
    
    // Type toggles buttons
    document.querySelectorAll('.filter-type-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-type-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            ledgerFilters.type = btn.getAttribute('data-type');
            refreshLedgerData();
        });
    });
    
    // Reset Filters button
    document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
        ledgerFilters = { search: '', type: 'all', category: 'all', method: 'all', sort: 'date-desc' };
        
        // Reset HTML bindings
        document.getElementById('ledger-search-input').value = '';
        document.getElementById('filter-category').value = 'all';
        document.getElementById('filter-method').value = 'all';
        document.getElementById('filter-sort').value = 'date-desc';
        document.querySelectorAll('.filter-type-btn').forEach(b => {
            b.classList.remove('active');
            if (b.getAttribute('data-type') === 'all') b.classList.add('active');
        });
        
        refreshLedgerData();
        showToast("Success", "Ledger filters reset to defaults", "info");
    });
    
    // Quick Add Button clicks
    document.getElementById('btn-quick-add')?.addEventListener('click', () => openTransactionModal());
    document.getElementById('btn-close-transaction-modal')?.addEventListener('click', closeTransactionModal);
    document.getElementById('btn-cancel-transaction')?.addEventListener('click', closeTransactionModal);
    
    // Adjust Budgets quick clicks
    document.getElementById('btn-adjust-budgets')?.addEventListener('click', openBudgetModal);
    document.getElementById('btn-close-budget-modal')?.addEventListener('click', closeBudgetModal);
    document.getElementById('btn-cancel-budget')?.addEventListener('click', closeBudgetModal);
    
    // Form Commits transaction
    document.getElementById('transaction-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const tagsText = document.getElementById('trans-tags').value;
        const tags = tagsText ? tagsText.split(',').map(tg => tg.trim()).filter(Boolean) : [];
        
        const payload = {
            id: document.getElementById('trans-id').value || undefined,
            title: document.getElementById('trans-title').value,
            type: document.querySelector('input[name="trans-type"]:checked').value,
            amount: parseFloat(document.getElementById('trans-amount').value),
            category: document.getElementById('trans-category').value,
            date: document.getElementById('trans-date').value,
            method: document.getElementById('trans-method').value,
            tags: tags,
            notes: document.getElementById('trans-notes').value
        };
        
        const committed = commitTransaction(payload);
        closeTransactionModal();
        
        showToast("Success", payload.id ? "Transaction updated" : "Transaction committed to database", "success");
        
        // Check if transaction budget limit warnings apply
        if (payload.type === 'expense') {
            const budgets = getBudgets();
            const catSpent = committed.filter(t => t.type === 'expense' && t.category === payload.category)
                                      .reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
            const limit = budgets[payload.category] || 0;
            
            if (limit > 0) {
                const label = CATEGORY_CONFIG[payload.category]?.label || payload.category;
                if (catSpent >= limit) {
                    showToast("CRITICAL BREACH", `${label} budget of ${formatCurrency(limit)} has been depleted! spent: ${formatCurrency(catSpent)}`, "danger");
                } else if (catSpent >= (limit * 0.8)) {
                    showToast("BUDGET WARNING", `${label} spending has exceeded 80% of monthly allocation limits!`, "warning");
                }
            }
        }
        
        // Re-calculate current viewport state
        if (activeTab === 'dashboard') refreshDashboardData();
        else refreshLedgerData();
    });
    
    // Form Commits Category Budgets adjustments
    document.getElementById('budget-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const form = e.target;
        const budgets = getBudgets();
        
        Object.keys(CATEGORY_CONFIG)
            .filter(catKey => CATEGORY_CONFIG[catKey].type === 'expense')
            .forEach(catKey => {
                const input = form.querySelector(`[name="budget-${catKey}"]`);
                if (input) {
                    budgets[catKey] = parseFloat(input.value);
                }
            });
            
        saveBudgets(budgets);
        closeBudgetModal();
        
        showToast("Success", "Category budget allocations saved", "success");
        
        if (activeTab === 'dashboard') refreshDashboardData();
        else if (activeTab === 'budgets') refreshBudgetsViewport();
    });
    
    // Theme Toggle Toggles classes
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        // Load persistent theme settings
        const currentTheme = localStorage.getItem('wealth_navigator_theme') || 'dark';
        if (currentTheme === 'light') {
            document.body.className = 'light-theme';
            document.getElementById('theme-label-text').innerText = 'Light Mode';
        } else {
            document.body.className = 'dark-theme';
            document.getElementById('theme-label-text').innerText = 'Dark Mode';
        }
        
        themeBtn.addEventListener('click', () => {
            const isDark = document.body.classList.contains('dark-theme');
            const list = getTransactions();
            
            if (isDark) {
                document.body.className = 'light-theme';
                document.getElementById('theme-label-text').innerText = 'Light Mode';
                localStorage.setItem('wealth_navigator_theme', 'light');
                showToast("Theme switched", "Active color theme is now Light Glass", "info");
            } else {
                document.body.className = 'dark-theme';
                document.getElementById('theme-label-text').innerText = 'Dark Mode';
                localStorage.setItem('wealth_navigator_theme', 'dark');
                showToast("Theme switched", "Active color theme is now Dark Obsidian", "info");
            }
            
            // Re-render charts to recalculate styles
            updateChartsTheme(list, activeTrendRange);
        });
    }
    
    // Quick and Full CSV Export Triggers
    document.getElementById('btn-export-csv-quick')?.addEventListener('click', () => {
        exportToCSV(getTransactions());
        showToast("Export Initiated", "CSV download started successfully", "success");
    });
    
    document.getElementById('btn-export-csv-full')?.addEventListener('click', () => {
        exportToCSV(getTransactions());
        showToast("Export Initiated", "CSV download started successfully", "success");
    });
    
    // Quick ledger redirects button in dashboard
    document.getElementById('btn-go-to-ledger')?.addEventListener('click', () => {
        document.getElementById('nav-ledger').click();
    });
    
    // Import Backup JSON file triggers
    const fileImport = document.getElementById('file-import-json');
    document.getElementById('btn-import-json')?.addEventListener('click', () => {
        fileImport.click();
    });
    
    if (fileImport) {
        fileImport.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const parsed = JSON.parse(event.target.result);
                    
                    // Simple checks to validate JSON structure
                    if (Array.isArray(parsed) && parsed.every(t => t.id && t.title && t.amount)) {
                        saveTransactions(parsed);
                        showToast("Backup Restored", `Restored ${parsed.length} transaction logs successfully`, "success");
                        
                        // Repaint active views
                        if (activeTab === 'dashboard') refreshDashboardData();
                        else refreshLedgerData();
                    } else {
                        showToast("Restore Failed", "JSON format schema invalid", "danger");
                    }
                } catch (err) {
                    showToast("Restore Failed", "Parser encountered corrupted files", "danger");
                }
            };
            reader.readAsText(file);
            
            // Clear input selection so same file triggers change on re-attempt
            fileImport.value = '';
        });
    }
    
    // Chart timeframe controls month vs week
    document.querySelectorAll('.btn-chart-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.btn-chart-toggle').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            activeTrendRange = btn.getAttribute('data-range');
            renderTrendChart(document.getElementById('trendChart'), getTransactions(), activeTrendRange);
        });
    });
    
    // Trigger initial paint of the dashboard on startup
    refreshDashboardData();
});
