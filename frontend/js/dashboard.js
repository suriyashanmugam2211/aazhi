
// =========================================
// AAZHI - Dashboard Module
// =========================================

(() => {
    "use strict";

    const RECORDS_KEY = "aazhi_records";

    function getRecords() {
        try {
            const records = JSON.parse(
                localStorage.getItem(RECORDS_KEY) || "[]"
            );

            return Array.isArray(records) ? records : [];
        } catch {
            return [];
        }
    }

    function getFinancialData(records) {
        let totalRevenue = 0;
        let totalExpenses = 0;
        let totalCatchKg = 0;

        records.forEach(record => {
            (record.catches || []).forEach(item => {
                if (String(item.unit).toLowerCase() === "kg") {
                    totalCatchKg += Number(item.quantity) || 0;
                }
            });

            // Sales revenue should come from confirmed sale amounts.
            (record.sales || []).forEach(sale => {
                totalRevenue += Number(sale.total_amount) || 0;
            });

            // Expenses should use monetary amounts, not physical quantities.
            (record.expenses || []).forEach(expense => {
                totalExpenses += Number(expense.amount) || 0;
            });
        });

        return {
            trips: records.length,
            totalCatchKg,
            totalRevenue,
            totalExpenses,
            profit: totalRevenue - totalExpenses
        };
    }

    function createStatCard(label, value, description) {
        const card = document.createElement("div");
        card.className = "dashboard-stat-card";

        const title = document.createElement("p");
        title.textContent = label;

        const amount = document.createElement("h3");
        amount.textContent = value;

        const note = document.createElement("small");
        note.textContent = description;

        card.append(title, amount, note);

        return card;
    }

    async function renderDashboard(container) {

    container.textContent = "Loading dashboard...";

    try {

        // Get data from backend
        const data = await window.AAZHI_API.getSummary(1);

        container.replaceChildren();

        const statsGrid = document.createElement("div");
        statsGrid.className = "dashboard-stats-grid";

        statsGrid.append(
            createStatCard(
                "Fishing Trips",
                data.total_fishing_records,
                "Total saved trips"
            ),

            createStatCard(
                "Total Catch",
                `${data.total_fish_caught} kg`,
                "Recorded catch"
            ),

            createStatCard(
                "Sales Revenue",
                `₹${data.total_income.toLocaleString("en-IN")}`,
                "Recorded fish sales"
            ),

            createStatCard(
                "Expenses",
                `₹${data.total_expenses.toLocaleString("en-IN")}`,
                "Recorded money spent"
            ),

            createStatCard(
                "Estimated Profit",
                `₹${data.net_profit.toLocaleString("en-IN")}`,
                "Income minus expenses"
            )
        );

        const heading = document.createElement("h3");
        heading.className = "dashboard-section-title";
        heading.textContent = "Your Fishing Summary";

        container.append(heading, statsGrid);

        const historyHeading = document.createElement("h3");
        historyHeading.className = "dashboard-section-title";
        historyHeading.textContent = "Recent Fishing Trips";

        container.appendChild(historyHeading);

        // Get individual fishing records
        const records = await window.AAZHI_API.getRecords();

        if (records.length === 0) {

            const empty = document.createElement("p");
            empty.className = "dashboard-empty";
            empty.textContent = "No fishing trips recorded yet.";

            container.appendChild(empty);
            return;
        }

        const history = document.createElement("div");
        history.className = "dashboard-history";

        records.slice().reverse().slice(0, 10).forEach(record => {

            const item = document.createElement("article");
            item.className = "dashboard-history-item";

            const date = document.createElement("strong");
            date.textContent = record.date || "Date unavailable";

            const catchInfo = document.createElement("p");

            catchInfo.textContent =
                `${record.quantity} kg ${record.fish_type}`;

            item.append(date, catchInfo);
            history.appendChild(item);

        });

        container.appendChild(history);

    } catch (error) {

        console.error("Dashboard loading failed:", error);

        container.textContent =
            "Unable to load dashboard. Please check your internet connection and backend server.";

    }
}

    // Public function used by app.js
    window.AAZHI_DASHBOARD = {
        render: renderDashboard
    };

})();
