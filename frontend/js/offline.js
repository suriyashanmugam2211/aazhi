// offline.js

window.AAZHI_OFFLINE = {

    PENDING_KEY: "aazhi_pending_sync",

    // Check internet connection
    isOnline: function () {

        return navigator.onLine;

    },

    // Get pending records
    getPendingRecords: function () {

        return JSON.parse(
            localStorage.getItem(this.PENDING_KEY) || "[]"
        );

    },

    // Save pending records
    savePendingRecords: function (records) {

        localStorage.setItem(
            this.PENDING_KEY,
            JSON.stringify(records)
        );

    },

    // Add a record to sync queue
    addToQueue: function (record) {

        const pending = this.getPendingRecords();

        pending.push(record);

        this.savePendingRecords(pending);

    },

    // Update online/offline status
    updateStatus: function () {

        const status = document.getElementById("connectionStatus");

        if (!status) return;

        if (navigator.onLine) {

            status.textContent = "Online";
            status.className = "online-status";

        } else {

            status.textContent = "Offline";
            status.className = "offline-status";

        }

    },

    // Sync pending records with backend
    syncPendingRecords: async function () {

        if (!navigator.onLine) {

            console.log("No internet. Records remain pending.");

            return;

        }

        const pending = this.getPendingRecords();

        if (pending.length === 0) {

            console.log("No pending records.");

            return;

        }

        const remaining = [];

        for (const record of pending) {

            try {

                await window.AAZHI_API.createRecord(record);

                console.log("Record synced:", record);

            } catch (error) {

                console.error("Sync failed:", error);

                remaining.push(record);

            }

        }

        this.savePendingRecords(remaining);

    },

    // Initialize offline support
    init: function () {

        this.updateStatus();

        window.addEventListener("online", () => {

            this.updateStatus();

            this.syncPendingRecords();

        });

        window.addEventListener("offline", () => {

            this.updateStatus();

        });

    }

};


// Initialize
document.addEventListener("DOMContentLoaded", () => {

    window.AAZHI_OFFLINE.init();

});