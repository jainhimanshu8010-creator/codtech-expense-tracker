/* --- CHART.JS INTELLIGENCE INTERFACE MODULE --- */

import { CATEGORY_CONFIG } from './utils.js';

let trendChartInstance = null;
let categoryChartInstance = null;

// Returns current theme variables dynamically
function getThemeTokens() {
    const isDark = document.body.classList.contains('dark-theme');
    return {
        text: isDark ? '#9ca3af' : '#64748b',
        grid: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)',
        border: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.08)',
        tooltipBg: isDark ? 'rgba(17, 24, 39, 0.95)' : 'rgba(255, 255, 255, 0.95)',
        tooltipBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.12)',
        tooltipText: isDark ? '#f3f4f6' : '#0f172a'
    };
}

/**
 * Builds or refreshes the interactive Category Distribution Doughnut chart.
 * @param {HTMLCanvasElement} canvas - Canvas element context.
 * @param {Array} transactions - Active transactions list.
 */
export function renderCategoryChart(canvas, transactions) {
    if (!canvas) return;
    
    const theme = getThemeTokens();
    
    // Group expenses by category
    const expenseList = transactions.filter(t => t.type === 'expense');
    const totals = {};
    
    expenseList.forEach(t => {
        totals[t.category] = (totals[t.category] || 0) + parseFloat(t.amount || 0);
    });
    
    const labels = Object.keys(totals);
    const data = Object.values(totals);
    
    // Map hex colors matching CATEGORY_CONFIG
    const colors = labels.map(cat => CATEGORY_CONFIG[cat]?.color || '#6b7280');
    
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }
    
    if (labels.length === 0) {
        // Draw empty indicator state
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px Inter';
        ctx.fillStyle = theme.text;
        ctx.textAlign = 'center';
        ctx.fillText('No expenses logged for charts', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    categoryChartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
            labels: labels.map(l => CATEGORY_CONFIG[l]?.label || l),
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: document.body.classList.contains('dark-theme') ? 2 : 1,
                borderColor: theme.border,
                hoverOffset: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: theme.text,
                        font: { family: 'Inter', size: 11, weight: '500' },
                        boxWidth: 12,
                        padding: 15
                    }
                },
                tooltip: {
                    backgroundColor: theme.tooltipBg,
                    titleColor: theme.tooltipText,
                    bodyColor: theme.tooltipText,
                    borderColor: theme.tooltipBorder,
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 12,
                    boxPadding: 8,
                    usePointStyle: true,
                    callbacks: {
                        label: function(context) {
                            const val = context.raw;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((val / total) * 100).toFixed(1);
                            return ` Spent: $${val.toFixed(2)} (${pct}%)`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

/**
 * Builds or refreshes the Gradient Area Trend Chart (Daily Inflows vs. Outflows).
 * @param {HTMLCanvasElement} canvas - Canvas element.
 * @param {Array} transactions - Active transactions list.
 * @param {string} timeframe - Target range ('month' or 'week').
 */
export function renderTrendChart(canvas, transactions, timeframe = 'month') {
    if (!canvas) return;
    
    const theme = getThemeTokens();
    const ctx = canvas.getContext('2d');
    
    // Sort transactions by date ascending
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Determine bounds (May 2026 for simulated data)
    // We group by calendar dates
    const dailyInflows = {};
    const dailyOutflows = {};
    const datesSet = new Set();
    
    // Initialize standard ranges
    const year = 2026;
    const month = 4; // 0-indexed May
    const startDay = timeframe === 'week' ? 20 : 1; // Show recent week vs whole month
    const endDay = 28; // Current simulation date
    
    for (let d = startDay; d <= endDay; d++) {
        const dateStr = `2026-05-${d.toString().padStart(2, '0')}`;
        datesSet.add(dateStr);
        dailyInflows[dateStr] = 0;
        dailyOutflows[dateStr] = 0;
    }
    
    // Add real logs
    sorted.forEach(t => {
        if (datesSet.has(t.date)) {
            if (t.type === 'income') {
                dailyInflows[t.date] += parseFloat(t.amount || 0);
            } else {
                dailyOutflows[t.date] += parseFloat(t.amount || 0);
            }
        }
    });
    
    const sortedLabels = Array.from(datesSet).sort();
    const labelDays = sortedLabels.map(d => {
        const dateObj = new Date(d);
        return dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
    });
    
    const inflowsData = sortedLabels.map(d => dailyInflows[d]);
    const outflowsData = sortedLabels.map(d => dailyOutflows[d]);
    
    if (trendChartInstance) {
        trendChartInstance.destroy();
    }
    
    // Build premium gradient fills
    const inflowGrad = ctx.createLinearGradient(0, 0, 0, 300);
    inflowGrad.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
    inflowGrad.addColorStop(1, 'rgba(16, 185, 129, 0.00)');
    
    const outflowGrad = ctx.createLinearGradient(0, 0, 0, 300);
    outflowGrad.addColorStop(0, 'rgba(99, 102, 241, 0.25)');
    outflowGrad.addColorStop(1, 'rgba(99, 102, 241, 0.00)');
    
    trendChartInstance = new Chart(canvas, {
        type: 'line',
        data: {
            labels: labelDays,
            datasets: [
                {
                    label: 'Inflows (Stipend/Freelance)',
                    data: inflowsData,
                    borderColor: '#10b981',
                    borderWidth: 3,
                    backgroundColor: inflowGrad,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#10b981',
                    pointHoverRadius: 7,
                    pointHoverBorderWidth: 2,
                    pointHoverBorderColor: '#ffffff'
                },
                {
                    label: 'Outflows (Expenses)',
                    data: outflowsData,
                    borderColor: '#6366f1',
                    borderWidth: 3,
                    backgroundColor: outflowGrad,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointHoverRadius: 7,
                    pointHoverBorderWidth: 2,
                    pointHoverBorderColor: '#ffffff'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: theme.text,
                        font: { family: 'Inter', size: 11, weight: '500' },
                        boxWidth: 10,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    backgroundColor: theme.tooltipBg,
                    titleColor: theme.tooltipText,
                    bodyColor: theme.tooltipText,
                    borderColor: theme.tooltipBorder,
                    borderWidth: 1,
                    padding: 12,
                    cornerRadius: 12,
                    usePointStyle: true,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.dataset.label}: $${context.raw.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: {
                        color: theme.text,
                        font: { family: 'Inter', size: 10 }
                    }
                },
                y: {
                    grid: { color: theme.grid },
                    border: { dash: [4, 4] },
                    ticks: {
                        color: theme.text,
                        font: { family: 'Inter', size: 10 },
                        callback: function(value) { return '$' + value; }
                    }
                }
            }
        }
    });
}

/**
 * Forces all active charts to fetch updated themes (called on Dark/Light toggle).
 */
export function updateChartsTheme(transactions, activeTimeframe = 'month') {
    const trendCanvas = document.getElementById('trendChart');
    const catCanvas = document.getElementById('categoryChart');
    
    if (trendCanvas) renderTrendChart(trendCanvas, transactions, activeTimeframe);
    if (catCanvas) renderCategoryChart(catCanvas, transactions);
}
