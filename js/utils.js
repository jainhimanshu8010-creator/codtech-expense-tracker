/* --- CORE UTILITIES & SYSTEM FORMATTERS --- */

// Hardcoded categories configurations to use globally in select dropdowns and icons mapping
export const CATEGORY_CONFIG = {
    Salary: { color: '#10b981', label: 'Salary Inflow', type: 'income', bg: 'rgba(16, 185, 129, 0.1)' },
    Freelance: { color: '#6366f1', label: 'Freelance & Investments', type: 'income', bg: 'rgba(99, 102, 241, 0.1)' },
    Food: { color: '#f59e0b', label: 'Food & Dining', type: 'expense', bg: 'rgba(245, 158, 11, 0.1)' },
    Housing: { color: '#ef4444', label: 'Housing & Rent', type: 'expense', bg: 'rgba(239, 68, 68, 0.1)' },
    Utilities: { color: '#06b6d4', label: 'Utilities & Bills', type: 'expense', bg: 'rgba(6, 182, 212, 0.1)' },
    Transport: { color: '#8b5cf6', label: 'Transportation', type: 'expense', bg: 'rgba(139, 92, 246, 0.1)' },
    Entertainment: { color: '#ec4899', label: 'Entertainment & Leisure', type: 'expense', bg: 'rgba(236, 72, 153, 0.1)' },
    Shopping: { color: '#f43f5e', label: 'Shopping', type: 'expense', bg: 'rgba(244, 63, 94, 0.1)' },
    Health: { color: '#14b8a6', label: 'Medical & Health', type: 'expense', bg: 'rgba(20, 184, 166, 0.1)' },
    Other: { color: '#6b7280', label: 'Miscellaneous', type: 'expense', bg: 'rgba(107, 114, 128, 0.1)' }
};

/**
 * Formats a numeric value into dynamic currency representations.
 * Defaults to USD, supports any local formatting locale.
 * @param {number} value - Decimal value.
 * @param {string} currencyCode - Standard Currency symbol (USD, INR, EUR, etc).
 * @returns {string} - Formatted currency.
 */
export function formatCurrency(value, currencyCode = 'USD') {
    const localeMap = {
        USD: 'en-US',
        INR: 'en-IN',
        EUR: 'de-DE',
        GBP: 'en-GB'
    };
    const locale = localeMap[currencyCode] || 'en-US';
    
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currencyCode,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

/**
 * Formats raw date strings (YYYY-MM-DD) into user-friendly textual dates.
 * @param {string} dateString - Date string from input.
 * @returns {string} - Formatted date.
 */
export function formatFriendlyDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date)) return dateString;
    
    // Check if it's the current year to omit it (helps fit mobile cards)
    const currentYear = new Date().getFullYear();
    const options = {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() === currentYear ? undefined : 'numeric'
    };
    
    return date.toLocaleDateString('en-US', options);
}

/**
 * Securely sanitizes text strings to prevent cross-site scripting attacks (XSS)
 * @param {string} str - Raw text.
 * @returns {string} - Sanitized string.
 */
export function escapeHTML(str) {
    if (!str) return '';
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

/**
 * Returns a clean, high-quality, themed SVG path corresponding to transaction categories.
 * @param {string} category - Category slug/key.
 * @returns {string} - Full SVG element string.
 */
export function getCategorySVG(category) {
    const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.Other;
    const color = config.color;
    
    // Custom fine-tuned vector drawings for each category
    const icons = {
        Salary: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 14h.01M10 14h.01M14 14h.01M18 14h.01"/></svg>`,
        Freelance: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
        Food: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M12 2a10 10 0 0 0-10 10M12 2a10 10 0 0 1 10 10M12 22a10 10 0 0 0-10-10M12 22a10 10 0 0 1 10-10"/></svg>`,
        Housing: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
        Utilities: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
        Transport: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>`,
        Entertainment: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>`,
        Shopping: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
        Health: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
        Other: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`
    };
    
    return icons[category] || icons.Other;
}

/**
 * Triggers a download of formatted CSV contents based on list array.
 * @param {Array} transactionsList - Array of transactions objects.
 */
export function exportToCSV(transactionsList) {
    if (!transactionsList || transactionsList.length === 0) return;
    
    // Columns configuration
    const headers = ['ID', 'Title', 'Type', 'Category', 'Amount', 'Date', 'PaymentMethod', 'Tags', 'Notes'];
    
    const rows = transactionsList.map(t => [
        t.id,
        `"${t.title.replace(/"/g, '""')}"`,
        t.type,
        t.category,
        t.amount,
        t.date,
        t.method,
        `"${(t.tags || []).join(', ').replace(/"/g, '""')}"`,
        `"${(t.notes || '').replace(/"/g, '""')}"`
    ]);
    
    const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `WealthNavigator_Ledger_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
