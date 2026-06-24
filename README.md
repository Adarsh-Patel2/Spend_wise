# SpendWise — Personal Expense Tracker

SpendWise is a responsive, visually stunning personal expense tracker application built using standard vanilla web technologies (HTML, CSS, and JavaScript). The application leverages glassmorphism aesthetics, a curated color palette, and micro-interactions to deliver a premium user experience.

---

## Features

1. **Dashboard Overview**:
   - **Total Spent**: Automatically calculates and showcases total expenses in a highlighted gradient card.
   - **Total Transactions**: Logs count of records dynamically.
   - **Top Category**: Visualizes the category that has the largest budget share.

2. **Add & Manage Expenses**:
   - Validation for Expense Name, Category, Date, and Amount (must be greater than 0).
   - Form defaults to today's local date automatically.
   - Dynamic delete action with slide-out transition animations.
   - A single-click **Clear All** button with security confirmation prompts.

3. **Data Persistency**:
   - Full client-side sync. Transactions, amounts, and dates are saved immediately to `localStorage`.
   - Automatic background loading whenever the page is refreshed.

4. **Category Breakdown Chart**:
   - Rendered using **Chart.js** via CDN.
   - Displays a clean Doughnut representation of expenses by category with percentages.
   - Animates dynamically as you add or remove items.
   - Transitions styles and fonts cleanly between dark and light themes.

5. **Advanced Filters & Search**:
   - **Search Box**: Fast text-based search on item names.
   - **Category Filter**: Quickly isolate food, transport, bills, or shopping.
   - **Sort Dropdown**: Sort items by date (newest/oldest) or amount (ascending/descending).

6. **Responsive Layouts**:
   - Fully optimized for mobile, tablet, and desktop viewports.
   - **Responsive Cards on Mobile**: Converts the transactions table to beautiful card items under `768px` for comfortable thumb gestures and legibility.

7. **Theme Toggle**:
   - Fluid light and dark mode styling. Saves theme preferences to `localStorage`.

---

## Folder Structure

```
expense-tracker/
│
├── index.html   # Main application structure & layouts
├── style.css    # Colors, fonts, variables, media-queries, transitions
├── script.js    # LocalStorage storage, calculations, Chart.js API, DOM
└── README.md    # Documentation
```

---

## Setup Instructions

Since SpendWise relies on client-side vanilla assets, you can run the tracker without compiling, installing dependencies, or running complex build pipelines.

1. Clone or open the workspace folder:
   `C:\Users\adars\.gemini\antigravity\scratch\expense-tracker`
2. Run a local development server or open the `index.html` file in any web browser.
   - If using VS Code, you can right-click `index.html` and click **Open with Live Server**.
   - Or, simply double-click `index.html` to run it.

---

## Technologies Used

- **HTML5**: Semantic elements like `<header>`, `<main>`, `<section>`, and validation attributes.
- **CSS3 Variables & Grid/Flexbox**: Custom responsive tokens, responsive tables, media queries.
- **Vanilla ES6+ JavaScript**: Modern list operations, event listeners, HSL calculations, theme toggling.
- **Lucide Icons**: Ultra-clean vector SVG icon pack via CDN.
- **Chart.js**: Client-side canvas-drawn doughnut diagram via CDN.
