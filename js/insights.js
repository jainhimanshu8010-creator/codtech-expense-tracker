/* --- FINANCIAL INTELLIGENCE & RECOMMENDATION ENGINE --- */

import { getTransactions, getBudgets } from './storage.js';
import { CATEGORY_CONFIG, formatCurrency } from './utils.js';

/**
 * Parses all transactions data and generates highly dynamic insights alerts.
 * Runs on every database mutation or ledger update.
 * @returns {Array} - Array of insight objects containing title, body, status levels.
 */
export function generateInsights() {
    const list = getTransactions();
    const budgets = getBudgets();
    
    const insights = [];
    
    // 1. Base Calculations
    const inflows = list.filter(t => t.type === 'income').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const outflows = list.filter(t => t.type === 'expense').reduce((acc, t) => acc + parseFloat(t.amount || 0), 0);
    const balance = inflows - outflows;
    
    // Date marker
    const nowFriendly = 'Just Now';
    
    // 2. Savings Rate Insights
    if (inflows > 0) {
        const savingsRate = (balance / inflows) * 100;
        if (savingsRate >= 30) {
            insights.push({
                title: 'High Savings Rate Detected',
                body: `Excellent! You saved ${savingsRate.toFixed(1)}% (${formatCurrency(balance)}) of your total income. You are on a solid path to financial independence.`,
                time: nowFriendly,
                type: 'success'
            });
        } else if (savingsRate > 0 && savingsRate < 15) {
            insights.push({
                title: 'Savings Velocity Under Target',
                body: `Your savings rate is currently ${savingsRate.toFixed(1)}%. Financial planners recommend target savings of 20%+. Consider reviewing non-essential tags.`,
                time: nowFriendly,
                type: 'tip'
            });
        } else if (savingsRate <= 0) {
            insights.push({
                title: 'Negative Cash Flow Alert',
                body: `Warning: Outflows exceeded total inflows this month by ${formatCurrency(Math.abs(balance))}. You are drawing down reserves or credit.`,
                time: nowFriendly,
                type: 'critical'
            });
        }
    } else if (outflows > 0) {
        insights.push({
            title: 'No Income Streams Registered',
            body: `Logged spending is ${formatCurrency(outflows)} without active salary inflow streams. Seed some stipends to activate full insights.`,
            time: nowFriendly,
            type: 'tip'
        });
    }

    // 3. Category Budgets Threshold Checks
    const expensesByCategory = {};
    list.filter(t => t.type === 'expense').forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + parseFloat(t.amount || 0);
    });

    Object.keys(budgets).forEach(cat => {
        const spent = expensesByCategory[cat] || 0;
        const limit = budgets[cat] || 0;
        const pct = (spent / limit) * 100;
        const label = CATEGORY_CONFIG[cat]?.label || cat;
        
        if (pct >= 100) {
            insights.push({
                title: `Budget Exceeded: ${label}`,
                body: `Critical! Outflows in ${label} reached ${formatCurrency(spent)} which is ${pct.toFixed(0)}% of your ${formatCurrency(limit)} threshold. Limit all further spending.`,
                time: nowFriendly,
                type: 'critical'
            });
        } else if (pct >= 80) {
            insights.push({
                title: `Approaching Limits: ${label}`,
                body: `Alert: Spending in ${label} has consumed ${pct.toFixed(0)}% of your allowed ${formatCurrency(limit)} cap. You have only ${formatCurrency(limit - spent)} remaining.`,
                time: nowFriendly,
                type: 'warning'
            });
        }
    });

    // 4. Expense Driver Identifier
    if (outflows > 0) {
        let maxCat = '';
        let maxSpent = 0;
        
        Object.keys(expensesByCategory).forEach(cat => {
            if (expensesByCategory[cat] > maxSpent) {
                maxSpent = expensesByCategory[cat];
                maxCat = cat;
            }
        });
        
        if (maxCat) {
            const pct = (maxSpent / outflows) * 100;
            const catLabel = CATEGORY_CONFIG[maxCat]?.label || maxCat;
            if (pct >= 30) {
                insights.push({
                    title: `Primary Outflow Driver: ${catLabel}`,
                    body: `${catLabel} is your single largest expense center, making up ${pct.toFixed(1)}% (${formatCurrency(maxSpent)}) of all outlays. Trimming this category yields maximum savings.`,
                    time: nowFriendly,
                    type: 'tip'
                });
            }
        }
    }

    // Fallback default insights if list is small or empty
    if (insights.length === 0) {
        insights.push({
            title: 'Analyzing Accounts',
            body: 'Log a couple more transactions or custom budgets to unlock the full financial insights generator!',
            time: nowFriendly,
            type: 'tip'
        });
    }

    return insights;
}

/**
 * Formats data specifically for rendering category threshold progress indicators in dashboard.
 * @returns {Array} - Array of objects with category metrics.
 */
export function getCategoryBudgetProgress() {
    const list = getTransactions();
    const budgets = getBudgets();
    
    const expensesByCategory = {};
    list.filter(t => t.type === 'expense').forEach(t => {
        expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + parseFloat(t.amount || 0);
    });
    
    return Object.keys(budgets).map(cat => {
        const spent = expensesByCategory[cat] || 0;
        const limit = budgets[cat] || 0;
        const percent = limit > 0 ? (spent / limit) * 100 : 0;
        
        let status = 'safe';
        if (percent >= 100) status = 'danger';
        else if (percent >= 80) status = 'warning';
        
        return {
            category: cat,
            label: CATEGORY_CONFIG[cat]?.label || cat,
            color: CATEGORY_CONFIG[cat]?.color || '#6b7280',
            spent,
            limit,
            percent,
            status
        };
    });
}
