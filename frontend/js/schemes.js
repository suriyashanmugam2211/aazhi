
// =========================================
// AAZHI - Government Schemes Module
// Prototype scheme assistance
// =========================================

(() => {
    "use strict";

    const schemes = [
        {
            id: 1,
            name: "PM Matsya Sampada Yojana",
            category: "Fisheries development",
            description:
                "A government programme supporting fisheries development and related activities.",
            eligibility:
                "Eligibility depends on the relevant component, applicant category and current guidelines.",
            states: ["Tamil Nadu", "Kerala", "Andhra Pradesh", "All States"]
        },
        {
            id: 2,
            name: "Fishermen Welfare Assistance",
            category: "Welfare support",
            description:
                "Illustrative entry for welfare assistance available through relevant state fisheries departments.",
            eligibility:
                "Requirements and benefits vary by state and the specific welfare programme.",
            states: ["Tamil Nadu", "Kerala", "All States"]
        },
        {
            id: 3,
            name: "Fishermen Group Support",
            category: "Livelihood support",
            description:
                "Illustrative entry for assistance programmes supporting fishing communities and groups.",
            eligibility:
                "Applicant and group requirements must be checked against the official scheme notification.",
            states: ["Andhra Pradesh", "Tamil Nadu", "All States"]
        }
    ];

    function createElement(tag, className, text) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (text !== undefined) element.textContent = text;

        return element;
    }

    function renderSchemes(container) {
        container.replaceChildren();

        const intro = createElement(
            "p",
            "schemes-intro",
            "Explore fisheries and fishermen welfare assistance. These entries are examples for the prototype."
        );

        const stateLabel = createElement(
            "label",
            "schemes-label",
            "Select your state"
        );

        const stateSelect = document.createElement("select");
        stateSelect.id = "schemeState";
        stateSelect.className = "schemes-select";

        [
            "Tamil Nadu",
            "Kerala",
            "Andhra Pradesh",
            "All States"
        ].forEach(state => {
            const option = document.createElement("option");
            option.value = state;
            option.textContent = state;
            stateSelect.appendChild(option);
        });

        const schemeList = createElement("div", "scheme-list");

        const profileHeading = createElement(
            "h3",
            "schemes-section-title",
            "Your Application Profile"
        );

        const profileForm = document.createElement("form");
        profileForm.className = "scheme-profile-form";

        const nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.placeholder = "Fisherman's name";
        nameInput.required = true;
        nameInput.maxLength = 80;

        const boatInput = document.createElement("input");
        boatInput.type = "text";
        boatInput.placeholder = "Boat type (e.g. motorised / non-motorised)";
        boatInput.required = true;
        boatInput.maxLength = 80;

        const familyInput = document.createElement("input");
        familyInput.type = "number";
        familyInput.placeholder = "Family members";
        familyInput.min = "1";
        familyInput.max = "30";
        familyInput.required = true;

        const draftButton = document.createElement("button");
        draftButton.type = "submit";
        draftButton.textContent = "Prepare Application Draft";

        const draftOutput = createElement("div", "scheme-draft-output");
        draftOutput.hidden = true;

        function displaySchemes() {
            schemeList.replaceChildren();

            const selectedState = stateSelect.value;

            const filtered = schemes.filter(scheme =>
                scheme.states.includes(selectedState) ||
                scheme.states.includes("All States")
            );

            filtered.forEach(scheme => {
                const card = createElement("article", "scheme-card");

                const title = createElement("h3", "", scheme.name);
                const category = createElement(
                    "span",
                    "scheme-category",
                    scheme.category
                );

                const description = createElement(
                    "p",
                    "",
                    scheme.description
                );

                const eligibility = createElement(
                    "p",
                    "",
                    `Eligibility: ${scheme.eligibility}`
                );

                card.append(
                    title,
                    category,
                    description,
                    eligibility
                );

                schemeList.appendChild(card);
            });
        }

        stateSelect.addEventListener("change", displaySchemes);

        profileForm.append(
            nameInput,
            boatInput,
            familyInput,
            draftButton
        );

        profileForm.addEventListener("submit", event => {
            event.preventDefault();

            const familySize = Number(familyInput.value);

            if (
                !nameInput.value.trim() ||
                !boatInput.value.trim() ||
                !Number.isInteger(familySize) ||
                familySize < 1 ||
                familySize > 30
            ) {
                alert("Please enter valid profile information.");
                return;
            }

            // Draft is generated for review only.
            // No application is submitted to any government portal.

            draftOutput.replaceChildren();

            const title = createElement(
                "h3",
                "",
                "Application Draft – Review Before Use"
            );

            const disclaimer = createElement(
                "p",
                "scheme-disclaimer",
                "This is a sample draft, not an official application or proof of eligibility."
            );

            const draft = createElement(
                "div",
                "scheme-draft-text",
                `Applicant name: ${nameInput.value.trim()}\n` +
                `State: ${stateSelect.value}\n` +
                `Boat type: ${boatInput.value.trim()}\n` +
                `Family members: ${familySize}\n\n` +
                "I request information and assistance regarding the relevant fishermen welfare scheme. Please review my eligibility and guide me through the official application process."
            );

            const copyButton = document.createElement("button");
            copyButton.type = "button";
            copyButton.textContent = "Copy Draft";

            copyButton.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(draft.textContent);
                    copyButton.textContent = "Copied!";
                } catch {
                    alert("Copy is unavailable. Please select and copy the draft manually.");
                }
            });

            draftOutput.append(title, disclaimer, draft, copyButton);
            draftOutput.hidden = false;
        });

        container.append(
            intro,
            stateLabel,
            stateSelect,
            schemeList,
            profileHeading,
            profileForm,
            draftOutput
        );

        displaySchemes();
    }

    window.AAZHI_SCHEMES = {
        render: renderSchemes
    };

})();
