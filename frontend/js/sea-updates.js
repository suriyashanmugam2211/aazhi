// sea-updates.js

window.AAZHI_SEA = {

    // Sample weather information
    getWeather: function () {

        return {
            location: "Tamil Nadu Coast",
            temperature: "29°C",
            wind: "Moderate Wind",
            seaCondition: "Moderate Waves",
            advisory: "Check official marine warnings before fishing."
        };

    },

    // Sample fish market prices
    getFishPrices: function () {

        return [
            { name: "Sardine", price: 120 },
            { name: "Mackerel", price: 180 },
            { name: "Tuna", price: 250 },
            { name: "Pomfret", price: 400 },
            { name: "Prawn", price: 350 }
        ];

    },

    // Display information
    render: function (container) {

        container.innerHTML = "";

        const weather = this.getWeather();

        const heading = document.createElement("h3");
        heading.textContent = "Sea Weather Updates";
        container.appendChild(heading);

        const weatherInfo = document.createElement("div");

        weatherInfo.innerHTML = `
            <p><strong>Location:</strong> ${weather.location}</p>
            <p><strong>Temperature:</strong> ${weather.temperature}</p>
            <p><strong>Wind:</strong> ${weather.wind}</p>
            <p><strong>Sea:</strong> ${weather.seaCondition}</p>
            <p><strong>Safety:</strong> ${weather.advisory}</p>
        `;

        container.appendChild(weatherInfo);

        const priceHeading = document.createElement("h3");
        priceHeading.textContent = "Fish Market Prices";

        container.appendChild(priceHeading);

        const prices = this.getFishPrices();

        prices.forEach(fish => {

            const item = document.createElement("p");

            item.textContent =
                `${fish.name}: ₹${fish.price}/kg`;

            container.appendChild(item);

        });

        const note = document.createElement("small");

        note.textContent =
            "Note: These are sample prices and weather details for the prototype, not live data.";

        container.appendChild(note);

    }

};