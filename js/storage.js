/* --- STORAGE SERVICE & SEED DATABASE SYSTEM --- */

const TRANS_KEY = 'wealth_navigator_transactions';
const BUDGETS_KEY = 'wealth_navigator_budgets';

// Default initial category budgets limits setup
const DEFAULT_BUDGETS = {
    Food: 400.00,
    Housing: 1200.00,
    Utilities: 300.00,
    Transport: 250.00,
    Entertainment: 350.00,
    Shopping: 400.00,
    Health: 200.00,
    Other: 200.00
};

// Realistic seed data relative to May 2026 (matching current simulated system date)
function getMockTransactions() {
    const baseDate = '2026-05';
    return [
        {
            id: 't-1',
            title: 'Monthly Tech Internship Stipend',
            type: 'income',
            category: 'Salary',
            amount: 3200.00,
            date: `${baseDate}-01`,
            method: 'Bank',
            tags: ['internship', 'stipend', 'primary'],
            notes: 'Stipend credit from corporate finance office.'
        },
        {
            id: 't-2',
            title: 'Freelance Landing Page Design',
            type: 'income',
            category: 'Freelance',
            amount: 750.00,
            date: `${baseDate}-05`,
            method: 'UPI',
            tags: ['freelance', 'uiux', 'bonus'],
            notes: 'Contract payment for client port portfolio website.'
        },
        {
            id: 't-3',
            title: 'Luxury Apartment Monthly Rent',
            type: 'expense',
            category: 'Housing',
            amount: 1100.00,
            date: `${baseDate}-01`,
            method: 'Bank',
            tags: ['rent', 'fixed', 'housing'],
            notes: 'Covers rent for the downtown workspace loft.'
        },
        {
            id: 't-4',
            title: 'Organic Groceries Whole Foods',
            type: 'expense',
            category: 'Food',
            amount: 154.30,
            date: `${baseDate}-04`,
            method: 'Card',
            tags: ['groceries', 'organic', 'weekly'],
            notes: 'Weekly standard pantry re-stock.'
        },
        {
            id: 't-5',
            title: 'Electric & Gas Grid Utility Bills',
            type: 'expense',
            category: 'Utilities',
            amount: 142.80,
            date: `${baseDate}-02`,
            method: 'Bank',
            tags: ['utilities', 'bills', 'essential'],
            notes: 'Grid power supply and billing period payment.'
        },
        {
            id: 't-6',
            title: 'Gasoline Refill Shell Station',
            type: 'expense',
            category: 'Transport',
            amount: 45.00,
            date: `${baseDate}-08`,
            method: 'Card',
            tags: ['fuel', 'transport', 'car'],
            notes: 'Premium unleaded gasoline refill.'
        },
        {
            id: 't-7',
            title: 'IMAX Movie Tickets & Dining Out',
            type: 'expense',
            category: 'Entertainment',
            amount: 88.50,
            date: `${baseDate}-09`,
            method: 'UPI',
            tags: ['entertainment', 'movies', 'dinner'],
            notes: 'Dinner date and movie ticket bookings.'
        },
        {
            id: 't-8',
            title: 'Gym Membership & Premium Protein Powder',
            type: 'expense',
            category: 'Health',
            amount: 95.00,
            date: `${baseDate}-06`,
            method: 'Card',
            tags: ['fitness', 'health', 'supplements'],
            notes: 'Monthly gym entry fee + supplement restock.'
        },
        {
            id: 't-9',
            title: 'Designer Leather Boots & Outerwear',
            type: 'expense',
            category: 'Shopping',
            amount: 210.00,
            date: `${baseDate}-12`,
            method: 'Card',
            tags: ['clothing', 'shopping', 'wardrobe'],
            notes: 'Covers leather footwear and windbreaker jacket.'
        },
        {
            id: 't-10',
            title: 'Weekly Gourmet Dinner Outing',
            type: 'expense',
            category: 'Food',
            amount: 112.50,
            date: `${baseDate}-15`,
            method: 'UPI',
            tags: ['dining-out', 'food', 'weekend'],
            notes: 'Fine dining culinary outing with colleagues.'
        },
        {
            id: 't-11',
            title: 'High-speed Fiber Internet Subscription',
            type: 'expense',
            category: 'Utilities',
            amount: 69.99,
            date: `${baseDate}-10`,
            method: 'Card',
            tags: ['internet', 'bills', 'work-from-home'],
            notes: '1Gbps symmetrical fiber broadband connection.'
        },
        {
            id: 't-12',
            title: 'Metro Transit Card Smart Recharge',
            type: 'expense',
            category: 'Transport',
            amount: 30.00,
            date: `${baseDate}-18`,
            method: 'UPI',
            tags: ['subway', 'transit', 'commute'],
            notes: 'Prepaid smart transit card loading.'
        },
        {
            id: 't-13',
            title: 'Spotify & Netflix Subscriptions Bundle',
            type: 'expense',
            category: 'Entertainment',
            amount: 34.98,
            date: `${baseDate}-20`,
            method: 'Card',
            tags: ['subscriptions', 'entertainment', 'digital'],
            notes: 'Monthly standard media subscription renewals.'
        },
        {
            id: 't-14',
            title: 'Tech Gadget Accessories & Charger',
            type: 'expense',
            category: 'Shopping',
            amount: 45.90,
            date: `${baseDate}-22`,
            method: 'Cash',
            tags: ['shopping', 'gadgets', 'usb-c'],
            notes: 'USB-C charging hubs and braided cables.'
        },
        {
            id: 't-15',
            title: 'Over-the-counter Health Supplements',
            type: 'expense',
            category: 'Health',
            amount: 38.40,
            date: `${baseDate}-25`,
            method: 'Cash',
            tags: ['medical', 'supplements', 'pharmacy'],
            notes: 'Essential multivitamins and omega oils.'
        },
        {
            id: 't-16',
            title: 'Starbucks Coffee & Cafe Study Session',
            type: 'expense',
            category: 'Food',
            amount: 14.80,
            date: `${baseDate}-26`,
            method: 'UPI',
            tags: ['coffee', 'cafe', 'study'],
            notes: 'Matcha latte and butter croissant.'
        }
    ];
}

/**
 * Initializes localStorage data structure if empty and loads mock seed values.
 */
export function initializeDatabase() {
    if (!localStorage.getItem(TRANS_KEY)) {
        localStorage.setItem(TRANS_KEY, JSON.stringify(getMockTransactions()));
    }
    if (!localStorage.getItem(BUDGETS_KEY)) {
        localStorage.setItem(BUDGETS_KEY, JSON.stringify(DEFAULT_BUDGETS));
    }
}

/**
 * Retrieves all stored transactions lists.
 * @returns {Array} - Array of transaction objects.
 */
export function getTransactions() {
    initializeDatabase();
    try {
        return JSON.parse(localStorage.getItem(TRANS_KEY)) || [];
    } catch (e) {
        console.error("Corrupted local transaction logs reset database", e);
        return [];
    }
}

/**
 * Overwrites the transaction list database.
 * @param {Array} transactions - Array of updated objects.
 */
export function saveTransactions(transactions) {
    localStorage.setItem(TRANS_KEY, JSON.stringify(transactions));
}

/**
 * Retrieves all category budgets mappings.
 * @returns {Object} - Object containing category limits.
 */
export function getBudgets() {
    initializeDatabase();
    try {
        return JSON.parse(localStorage.getItem(BUDGETS_KEY)) || DEFAULT_BUDGETS;
    } catch (e) {
        console.error("Corrupted local budget logs resetting", e);
        return DEFAULT_BUDGETS;
    }
}

/**
 * Overwrites category limits.
 * @param {Object} budgets - Category key-value limits map.
 */
export function saveBudgets(budgets) {
    localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets));
}

/**
 * Appends a new transaction, or edits an existing one if ID matches.
 * @param {Object} transaction - Transaction object details.
 * @returns {Array} - The updated transactions list.
 */
export function commitTransaction(transaction) {
    const list = getTransactions();
    
    if (transaction.id) {
        // Edit Mode
        const idx = list.findIndex(t => t.id === transaction.id);
        if (idx !== -1) {
            list[idx] = { ...list[idx], ...transaction };
        }
    } else {
        // Add Mode
        const newId = 't-' + Math.random().toString(36).substr(2, 9);
        list.push({ ...transaction, id: newId });
    }
    
    saveTransactions(list);
    return list;
}

/**
 * Destroys a transaction record by identifier.
 * @param {string} id - Target Transaction ID.
 * @returns {Array} - The updated transactions list.
 */
export function deleteTransaction(id) {
    let list = getTransactions();
    list = list.filter(t => t.id !== id);
    saveTransactions(list);
    return list;
}
