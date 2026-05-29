# Wealth Navigator // Premium Financial Intelligence Dashboard

Wealth Navigator is a state-of-the-art, single-page **Expense Tracker Dashboard** built using clean semantic HTML5, modern CSS3 variables for glassmorphic visual aesthetics, and modular Vanilla ES6 JavaScript. Designed specifically for an **Internship Project Submission**, it showcases excellent frontend engineering principles, separation of concerns, and clean UI/UX practices without relying on bloated node modules or build systems.

This application is ready to run out-of-the-box by simply opening `index.html` in any modern web browser.

---

## 🌟 Key Features

1. **Obsidian Glassmorphic Interface**: Fully dynamic UI designed with rich `backdrop-filter: blur()` effects, subtle vector gradients, Outfit/Inter typography, and premium micro-interactions.
2. **Dual Obsidian Theme Modes**: Seamlessly toggle between **Dark Obsidian** and **Light Glass** color schemes with automatic state persistence in `window.localStorage`.
3. **Interactive Charting Engine**: Visualizations powered by Chart.js (Category Share Doughnut & Daily Trend Area Line Graphs) with dynamically constructed area gradients, custom hover tooltips, and theme transitions.
4. **Smart Budgeting Alerts**: Set category-specific monthly budget caps and receive immediate system warning triggers (soft orange glows) or critical breaches (crimson pulses) when spending reaches 80% or 100%.
5. **Rule-Based Insights Feed**: A dynamic financial intelligence engine analyzes transaction databases to offer customized actionable metrics (e.g., negative cash flows, major spending drivers, savings velocity).
6. **Robust Search & Multi-Layer Filtration**: Sort and filter the ledger dataset in real-time by search terms, payment methods, transaction type, or specific categories on the fly.
7. **Portable Data Backup**: Download transaction logs instantly as formatted CSV files, or export/import a JSON file backup to restore account databases with one click.
8. **Alive on First Load**: Generates 15+ highly realistic pre-populated transaction logs (Salary, Rent, Utilities, Dining out, etc.) spread across the current month, ensuring the evaluator sees a vibrant, metrics-filled dashboard immediately.

---

## 📁 Technical Folder Structure

```
codtech internship/
├── index.html                  # Core viewport layout, sidebar navigation, modals, CDN mounts
├── README.md                   # Project details, setup guides, features documentation
├── css/
│   ├── main.css                # Base layouts, reset selectors, grid definitions, responsiveness queries
│   ├── components.css          # Cards, buttons, ledger tables, inputs, floating toasts, modals
│   └── theme.css               # Color variables tokens, gradients, dark/light toggle switches
└── js/
    ├── app.js                  # Main controller: event bindings, navigation routers, validation
    ├── storage.js              # Persistence service: localStorage operations, CRUD methods, seed data
    ├── charts.js               # Visualizations coordinator: Chart.js configurations, theme repaints
    ├── insights.js             # Financial analyst: budget calculations, insights generator rules
    └── utils.js                # Core helpers: currency converters, dynamic dates, CSV exporter, SVGs
```

---

## 🚀 How to Run the Application

### Option A: Local Browser Launch (Recommended)
1. Navigate to the project root directory: `codtech internship/`.
2. Locate the file `index.html`.
3. Double-click to open it in your preferred browser (Chrome, Firefox, Edge, Safari).
4. **No local servers, npm installs, or build scripts are required!**

### Option B: Dev Server (VSCode Live Server)
If you prefer developing with hot-reloading:
1. Open the project root folder in VSCode.
2. Click **Go Live** on the bottom status bar (using the Live Server extension).
3. The dashboard will automatically load at `http://127.0.0.1:5500/index.html`.

---

## 🧪 Evaluator Verification Checklist

To experience the full capability of Wealth Navigator, follow these quick interactive verification steps:

*   **KPI & Ledger Repaints**: Click the **Add Transaction** button in the header, input a new Expense (e.g. $100.00 for Food), and hit *Commit Record*. Confirm that the *Net Balance* decreases, the *Total Outflows* increases, and the *Category Distribution* chart instantly updates.
*   **Budget warning trigger**: Go to the *Budgets* tab. Locate *Food* (limit is set to $400.00). Open the transaction modal and add a food expense of $350.00. Notice that a floating toast appears alerting you that the budget is at 80%+. Add another $100.00 to trigger a Critical Breach alert.
*   **Dual Theme Toggle**: Click the theme switch in the sidebar footer. Watch the entire grid transition smoothly from a deep obsidian dark-mode to a clean light-mode. Verify that the Chart.js lines, grids, and tooltips seamlessly recolor. Reload the browser to confirm your theme preference persists.
*   **Filtration & Search**: Click *View Full Ledger*. Type `Whole Foods` or `stipend` in the search bar. Observe the instant filter transitions. Select *Outflow* or *Inflow* buttons to quickly filter by type.
*   **Data portability**: Click *Export CSV* on the ledger table. Open the downloaded spreadsheet to see your clean, organized transaction records. 
