// api.js

window.AAZHI_API = {

    // Backend URL
    BASE_URL: "http://127.0.0.1:8000",

    // Common API request function
    request: async function (endpoint, options = {}) {

        const response = await fetch(
            this.BASE_URL + endpoint,
            {
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers
                },

                ...options
            }
        );

        if (!response.ok) {

            throw new Error(
                "API Error: " + response.status
            );

        }

        return await response.json();

    },


    // Get all fishing records
    getRecords: async function () {

        return await this.request("/records/");

    },


    // Create a fishing record
    createRecord: async function (record) {

        return await this.request(
            "/records/",
            {
                method: "POST",

                body: JSON.stringify({

                    fisherman_id: record.fisherman_id || 1,

                    fish_type: record.fish_type,

                    quantity: record.quantity,

                    date: record.date

                })

            }
        );

    },
    
    // Create an expense record
    createExpense: async function (expense) {

        return await this.request(
            "/expenses/",
            {
                method: "POST",

                body: JSON.stringify({

                    record_id: expense.record_id,

                    expense_type: expense.expense_type,

                    amount: expense.amount,

                    description: expense.description || ""

                })

            }
        );

    },


    // Get fisherman summary
    getSummary: async function (fishermanId = 1) {

    return await this.request(
        `/dashboard/${fishermanId}`
    );

},


    // Test backend connection
    testConnection: async function () {

        try {

            const response = await fetch(this.BASE_URL);

            console.log("Backend connection successful!");

            return response.ok;

        } catch (error) {

            console.error("Backend connection failed:", error);

            return false;

        }

    }

};