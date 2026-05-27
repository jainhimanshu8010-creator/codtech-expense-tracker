# Premium Expense Tracker Dashboard

A state-of-the-art, glassmorphic, and highly interactive **Expense Tracker Dashboard** designed as a standout internship project. This application provides users with real-time financial tracking, category-wise budgets, beautiful charts, and dynamic insights, all wrapped in a visually stunning dark/light responsive interface.

## Core Features & Architecture

To make this a highly impressive internship submission, we will build a modular, high-performance Single-Page Application (SPA) using clean, structured HTML5, modern CSS3 variables, and vanilla JavaScript (ES6 modules). This ensures a friction-free evaluation experience (no complex server or build setup needed for the evaluator; they can simply open the HTML file in any browser) while demonstrating senior-level frontend engineering.

### Key Capabilities
1. **Financial Overview Panel**: Card-based key performance indicators (KPIs) showing Total Balance, Total Income, Total Expenses, and Monthly Savings Progress (circular progress indicator).
2. **Interactive Visualizations**: Dynamic charts powered by Chart.js:
   - *Expense Breakdown*: Stunning glassmorphic Doughnut chart for category shares.
   - *Monthly Trend*: Smooth, gradient-filled Area line chart for daily/weekly spending trends.
   - *Budget vs. Actual*: Interactive vertical Bar chart comparing spending against limits per category.
3. **Transaction Ledger**:
   - Multi-field input (Amount, Category, Date, Payment Method, Tags, and Description).
   - Rich list layout with custom category SVG icons and indicator badges.
   - Advanced search, multi-category filtering, date sorting, and payment-method filtering.
   - Edit, delete, and duplicate actions for every transaction.
4. **Category Budgeting System**:
   - Set custom monthly budgets for specific categories.
   - Smart visual alert notifications (soft crimson glass glow) when spending in any category exceeds 80% or 100% of the allocated budget.
5. **AI-Style Financial Insights Engine**:
   - Automated rule-based engine parsing transactions to show actionable insights (e.g., *"Your dining out expense has increased by 14% this week. Consider cooking at home to save $45!"*, *"You are on track to save 20% more than last month!"*).
6. **Data Portability**: Clean CSV export of filtered transactions and JSON backup upload/download.
7. **Premium Look & Feel**:
   - Custom fonts (Outfit / Inter) imported from Google Fonts.
   - Sophisticated Dark / Light theme transition with persistent state using local storage.
   - Complete glassmorphism styling (`backdrop-filter: blur(12px)`) with subtle interactive hover animations.
   - Beautiful, pre-populated mock database on first launch so the dashboard looks "alive" immediately.

---

## Technical File Structure

We will organize the code using a clean, modern separation of concerns:

```
codtech internship/
├── index.html                  # Main layout and SPA structure (Semantic HTML5)
├── css/
│   ├── main.css                # Base variables, layout grid, typography, and utility classes
│   ├── components.css          # Styled UI components (modals, forms, tables, buttons, cards)
│   └── theme.css               # Smooth Dark/Light transition style rules & color tokens
└── js/
    ├── app.js                  # Main coordinator: event listeners, page route controllers
    ├── storage.js              # Persistence service & mock data initialization
    ├── charts.js               # Chart.js initialization, color themes, and updates
    ├── insights.js             # Financial analysis, category budgets, and recommendation generator
    └── utils.js                # Formatter functions (currency, dates, export helpers)
```

---

## Proposed Changes

### Core Dashboard Component

#### [NEW] [index.html](file:///c:/Users/jainh/OneDrive/codtech%20internship/index.html)
The primary layout containing the grid dashboard, control headers, sidebar configuration, main content panels, modal forms, and chart mounts. It will use semantic elements (`<header>`, `<main>`, `<aside>`, `<section>`, etc.) and include descriptive IDs for accessibility and testing.

#### [NEW] [css/main.css](file:///c:/Users/jainh/OneDrive/codtech%20internship/css/main.css)
Declares root tokens (colors, blur intensities, border radiuses, font weights), base resets, global typography (Outfit/Inter), core flexbox and grid layouts, card wrappers, and dynamic responsiveness media queries.

#### [NEW] [css/components.css](file:///c:/Users/jainh/OneDrive/codtech%20internship/css/components.css)
Contains localized styling rules for interactive dashboard parts:
- Glassmorphic modular forms and floating labels.
- Transaction cards and data grids.
- Action buttons with custom transition/hover states.
- Floating modal dialogs and notification toasts.
- Circular progress bars.

#### [NEW] [css/theme.css](file:///c:/Users/jainh/OneDrive/codtech%20internship/css/theme.css)
Encapsulates theme values (e.g., glass borders, background gradients, text weights) under `.light-theme` and `.dark-theme` classes to enable fluid transitions when toggling modes.

### Logic & Data Management

#### [NEW] [js/storage.js](file:///c:/Users/jainh/OneDrive/codtech%20internship/js/storage.js)
Coordinates read/write operations to `window.localStorage`. It generates a set of 15+ realistic mock transactions across various categories (e.g., Food, Shopping, Transport, Utilities, Entertainment, Salary) spread over the current month so that the dashboard renders full, vibrant metrics and trends upon initial load.

#### [NEW] [js/charts.js](file:///c:/Users/jainh/OneDrive/codtech%20internship/js/charts.js)
Integrates and manages Chart.js. Handles dynamic resizing, colors mapped to selected theme (light/dark), tooltips styled in line with the dashboard's glass design, and direct lifecycle methods to redraw graphs as transactions are added/filtered.

#### [NEW] [js/insights.js](file:///c:/Users/jainh/OneDrive/codtech%20internship/js/insights.js)
Analyzes transaction lists to produce high-value internship project highlights:
- Generates descriptive notices for budget breaches.
- Highlights primary expense areas.
- Identifies unusual spending velocity or growth.
- Computes savings rate recommendations.

#### [NEW] [js/utils.js](file:///c:/Users/jainh/OneDrive/codtech%20internship/js/utils.js)
Standard helper functions including standard currency formatting (supports USD, INR, EUR, etc.), date parser utilities, SVG icon maps, and CSV generation/download handling.

#### [NEW] [js/app.js](file:///c:/Users/jainh/OneDrive/codtech%20internship/js/app.js)
Bootstraps the application: hooks forms, buttons, inputs, category selectors, modals, theme toggles, search fields, and binds user inputs to state changes, triggering table updates, chart repaints, and insights updates.

---

## Verification Plan

### Automated/Code Verifications
- **HTML/CSS Validation**: Check semantic markup, valid CSS properties (no broken flex grids or variables).
- **Responsive Review**: Validate layout breaks across Desktop (1440px+), Tablet (768px - 1024px), and Mobile (375px - 480px).
- **Code Cleanliness**: Ensure strict separation of structure, style, and logic, using clear modular syntax (ES6 exports).

### Manual Verification
- **Functional Scenarios**:
  - Add new income/expense, verify KPI updates and chart adjustments.
  - Set a tight budget for a category, log an expense that triggers the warning notification.
  - Search transactions by name, then filter by category and confirm matching results.
  - Toggle between dark/light modes, confirming readability, chart updates, and state persistence on page reload.
  - Export data as CSV and check that fields parse cleanly in spreadsheet software.
