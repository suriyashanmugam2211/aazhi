
// =========================================
// AAZHI - Main Application Logic
// =========================================

(() => {
    "use strict";

    const RECORDS_KEY = "aazhi_records";
    const LANGUAGE_KEY = "aazhi_language";

    const languageSelect = document.getElementById("language");
    const connectionStatus = document.getElementById("connectionStatus");
    const statusText = document.getElementById("statusText");

    // -------------------------------------
    // Read saved records safely
    // -------------------------------------

    function getRecords() {
        try {
            const saved = JSON.parse(localStorage.getItem(RECORDS_KEY) || "[]");
            return Array.isArray(saved) ? saved : [];
        } catch (error) {
            console.error("Could not read AAZHI records:", error);
            return [];
        }
    }

    // -------------------------------------
    // Online / Offline status
    // -------------------------------------

    function updateConnectionStatus() {
        const online = navigator.onLine;

        if (!connectionStatus || !statusText) return;

        connectionStatus.classList.toggle("is-offline", !online);
        statusText.textContent = online ? "Online" : "Offline";
    }

    window.addEventListener("online", updateConnectionStatus);
    window.addEventListener("offline", updateConnectionStatus);

    updateConnectionStatus();

    // -------------------------------------
    // Remember selected language
    // -------------------------------------

    if (languageSelect) {
        try {
            const savedLanguage = localStorage.getItem(LANGUAGE_KEY);

            if (
                savedLanguage &&
                [...languageSelect.options].some(option => option.value === savedLanguage)
            ) {
                languageSelect.value = savedLanguage;
            }
        } catch (error) {
            console.warn("Language preference could not be loaded.");
        }

        languageSelect.addEventListener("change", () => {
            try {
                localStorage.setItem(LANGUAGE_KEY, languageSelect.value);
            } catch (error) {
                console.warn("Language preference could not be saved.");
            }

            window.dispatchEvent(
                new CustomEvent("aazhi:language-changed", {
                    detail: { language: languageSelect.value }
                })
            );
        });
    }

    // -------------------------------------
    // Toast notification
    // -------------------------------------

    let toastTimer;

    function showToast(message) {
        let toast = document.querySelector(".aazhi-toast");

        if (!toast) {
            toast = document.createElement("div");
            toast.className = "aazhi-toast";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.appendChild(toast);
        }

        toast.textContent = message;
        toast.hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 3200);
    }

    // -------------------------------------
    // Create feature modal
    // -------------------------------------

    const backdrop = document.createElement("div");
    backdrop.className = "aazhi-modal-backdrop";
    backdrop.hidden = true;

    backdrop.innerHTML = `
        <section class="aazhi-modal"
                 role="dialog"
                 aria-modal="true"
                 aria-labelledby="aazhiModalTitle">

            <div class="aazhi-modal-header">
                <h2 id="aazhiModalTitle">AAZHI</h2>

                <button type="button"
                        class="aazhi-modal-close"
                        aria-label="Close">
                    ×
                </button>
            </div>

            <div class="aazhi-modal-body"></div>
        </section>
    `;

    document.body.appendChild(backdrop);

    const modalTitle = backdrop.querySelector("#aazhiModalTitle");
    const modalBody = backdrop.querySelector(".aazhi-modal-body");
    const closeModalButton = backdrop.querySelector(".aazhi-modal-close");

    function closeModal() {
        backdrop.hidden = true;
    }

    closeModalButton.addEventListener("click", closeModal);

    backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !backdrop.hidden) {
            closeModal();
        }
    });

    function addParagraph(parent, text) {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        parent.appendChild(paragraph);
    }

    function addStat(parent, value, label) {
        const card = document.createElement("div");
        card.className = "modal-stat";

        const number = document.createElement("strong");
        number.textContent = value;

        const description = document.createElement("span");
        description.textContent = label;

        card.append(number, description);
        parent.appendChild(card);
    }

    // -------------------------------------
    // Dashboard
    // -------------------------------------

    function showDashboard() {
        const records = getRecords();

        const catchItems = records.flatMap(record => record.catches || []);

        const totalCatchKg = catchItems
            .filter(item => String(item.unit).toLowerCase() === "kg")
            .reduce((total, item) => total + Number(item.quantity || 0), 0);

        const stats = document.createElement("div");
        stats.className = "modal-stat-grid";

        addStat(stats, String(records.length), "Saved fishing trips");
        addStat(stats, String(catchItems.length), "Catch entries");
        addStat(
            stats,
            `${totalCatchKg.toLocaleString()} kg`,
            "Recorded catch in kilograms"
        );

        modalBody.appendChild(stats);

        addParagraph(
            modalBody,
            "This is your recorded catch summary, not your income. To calculate earnings and profit, AAZHI also needs your sale amounts and money expenses."
        );
    }

    // -------------------------------------
    // Fishing record history
    // -------------------------------------

    function showHistory() {
        const records = getRecords().slice().reverse();

        if (records.length === 0) {
            addParagraph(modalBody, "No fishing records have been saved on this device yet.");
            return;
        }

        records.slice(0, 10).forEach(record => {
            const catches = (record.catches || []).map(item =>
                `${item.quantity} ${item.unit} ${item.fish_type}`
            );

            const expenses = (record.expenses || []).map(item =>
                `${item.quantity ?? ""} ${item.unit ?? ""} ${item.category}`.trim()
            );

            const summary = document.createElement("div");
            summary.className = "record-detail-line";

            const date = record.date || "Date not available";
            const details = [
                catches.length ? `Catch: ${catches.join(", ")}` : "",
                expenses.length ? `Expenses: ${expenses.join(", ")}` : ""
            ].filter(Boolean).join(" | ");

            summary.textContent = `${date} — ${details || "Saved voice record"}`;

            modalBody.appendChild(summary);
        });
    }

    // -------------------------------------
    // Schemes screen
    // -------------------------------------

    function showSchemes() {
        addParagraph(
            modalBody,
            "Government scheme assistance will show schemes relevant to your state and fisherman profile."
        );

        addParagraph(
            modalBody,
            "Prototype mode: scheme information and eligibility are not connected to a verified live government source yet."
        );

        addParagraph(
            modalBody,
            "Always review scheme details and eligibility before preparing or submitting an application."
        );
    }

    // -------------------------------------
    // Sea updates screen
    // -------------------------------------

    function showSeaUpdates() {
        addParagraph(
            modalBody,
            "This section is reserved for marine weather advisories, sea conditions and fish-price information."
        );

        addParagraph(
            modalBody,
            "Live data is not connected in this prototype. Do not use this screen to decide whether it is safe to go fishing."
        );

        addParagraph(
            modalBody,
            "Always check official marine warnings and local authorities before going out to sea."
        );
    }

    // -------------------------------------
    // Open a feature
    // -------------------------------------

    function openFeature(page) {
        modalBody.replaceChildren();

        const pages = {
           dashboard: {
    title: "My Earnings & Summary",
    render: () => {
        if (window.AAZHI_DASHBOARD) {
            window.AAZHI_DASHBOARD.render(modalBody);
        } else {
            addParagraph(modalBody, "Dashboard is loading...");
        }
    }
},
schemes: {
    title: "Government Schemes",
    render: () => {
        if (window.AAZHI_SCHEMES) {
            window.AAZHI_SCHEMES.render(modalBody);
        } else {
            addParagraph(modalBody, "Schemes are loading...");
        }
    }
},
            seaUpdates: {
                title: "Sea Updates",
                render: showSeaUpdates
            },
             history: {
                title: "My Fishing Records",
                render: showHistory
             }
        };

        const selectedPage = pages[page];

        if (!selectedPage) return;

        modalTitle.textContent = selectedPage.title;
        selectedPage.render();

        backdrop.hidden = false;
        closeModalButton.focus();
    }

    document.querySelectorAll("[data-page]").forEach(card => {
        card.addEventListener("click", () => {
            openFeature(card.dataset.page);
        });
    });

    // -------------------------------------
    // Listen for saved records from voice.js
    // -------------------------------------

    window.addEventListener("aazhi:record-saved", () => {
        showToast("Your record has been saved on this device.");
    });

    console.log("AAZHI application initialized successfully.");
})();
