
// =========================================
// AAZHI - Voice Recording Module
// Updated voice recognition prototype
// =========================================

(() => {
    "use strict";

    const RECORDS_KEY = "aazhi_records";

    const micButton = document.getElementById("micButton");
    const micInstruction = document.getElementById("micInstruction");
    const recognizedText = document.getElementById("recognizedText");

    const confirmationSection = document.getElementById("confirmationSection");
    const recordDetails = document.getElementById("recordDetails");

    const confirmButton = document.getElementById("confirmButton");
    const changeButton = document.getElementById("changeButton");
    const languageSelect = document.getElementById("language");

    const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

    let recognition = null;
    let isListening = false;
    let isSaving = false;
    let pendingRecord = null;

    // Supported languages
    const speechLanguages = {
        ta: "ta-IN",
        en: "en-IN",
        ml: "ml-IN",
        te: "te-IN",
        kn: "kn-IN",
        hi: "hi-IN",
        bn: "bn-IN",
        or: "or-IN",
        mr: "mr-IN",
        gu: "gu-IN"
    };

    // Fish dictionary
    const fishDictionary = [
        { name: "sardine", aliases: ["sardine", "sardines", "மத்தி", "ചാള"] },
        { name: "mackerel", aliases: ["mackerel", "mackerels", "அயிலை", "അയല"] },
        { name: "tuna", aliases: ["tuna", "tunafish", "சூரை"] },
        { name: "anchovy", aliases: ["anchovy", "anchovies", "நெத்திலி", "നത്തോലി"] },
        { name: "pomfret", aliases: ["pomfret", "வாவல்", "ആവോലി"] },
        { name: "prawn", aliases: ["prawn", "prawns", "shrimp", "இறால்", "ചെമ്മീൻ"] },
        { name: "crab", aliases: ["crab", "crabs", "நண்டு", "ഞണ്ട്"] }
    ];

    // Expense dictionary
    const expenseDictionary = [
        { name: "diesel", aliases: ["diesel", "fuel", "டீசல்", "ഡീസൽ"] },
        { name: "ice", aliases: ["ice", "ஐஸ்", "ഐസ്"] },
        { name: "net", aliases: ["net", "வலை", "വല"] }
    ];

    // Display helpers
    function setInstruction(message) {
        if (micInstruction) {
            micInstruction.textContent = message;
        }
    }

    function setListeningState(listening) {
        isListening = listening;

        if (!micButton) return;

        micButton.classList.toggle("is-listening", listening);
        micButton.setAttribute("aria-pressed", String(listening));
        micButton.setAttribute(
            "aria-label",
            listening ? "Stop recording" : "Start recording"
        );

        micButton.textContent = listening ? "⏹️" : "🎤";
    }

    function addDetailLine(label, value) {
        const line = document.createElement("div");
        line.className = "record-detail-line";

        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;

        const text = document.createElement("span");
        text.textContent = value;

        line.append(strong, text);
        recordDetails.appendChild(line);
    }

    function escapeRegExp(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    function normalizeUnit(unit) {
        const value = unit.toLowerCase();

        if ([
            "kg", "kgs", "kilo", "kilos",
            "kilogram", "kilograms",
            "கிலோ", "கிலோகிராம்",
            "కిలో", "కిలోలు"
        ].includes(value)) {
            return "kg";
        }

        if ([
            "l", "litre", "litres",
            "liter", "liters",
            "லிட்டர்", "లీటర్లు"
        ].includes(value)) {
            return "litres";
        }

        return unit;
    }

    // Extract physical quantity
    function extractQuantityForAliases(text, aliases, allowedUnits) {
        const unitPattern = allowedUnits
            .map(escapeRegExp)
            .join("|");

        for (const alias of aliases) {
            const escapedAlias = escapeRegExp(alias);

            const patterns = [
                new RegExp(
                    `(\\d+(?:\\.\\d+)?)\\s*(${unitPattern})\\s*(?:of\\s+)?${escapedAlias}`,
                    "i"
                ),
                new RegExp(
                    `${escapedAlias}\\s*(\\d+(?:\\.\\d+)?)\\s*(${unitPattern})`,
                    "i"
                )
            ];

            for (const pattern of patterns) {
                const match = text.match(pattern);

                if (match) {
                    return {
                        quantity: Number(match[1]),
                        unit: normalizeUnit(match[2])
                    };
                }
            }
        }

        return null;
    }

    // Extract monetary expense amount
    function extractExpenseAmount(text, aliases) {
        const currencyPattern = "(?:rupees?|rs\\.?|₹|ரூபாய்)";

        for (const alias of aliases) {
            const escapedAlias = escapeRegExp(alias);

            const patterns = [
                new RegExp(
                    `(\\d+(?:\\.\\d+)?)\\s*${currencyPattern}\\s+(?:on\\s+)?${escapedAlias}`,
                    "i"
                ),
                new RegExp(
                    `${escapedAlias}\\s+(?:of\\s+)?(\\d+(?:\\.\\d+)?)\\s*${currencyPattern}`,
                    "i"
                ),
                new RegExp(
                    `${currencyPattern}\\s*(\\d+(?:\\.\\d+)?)\\s+(?:on\\s+)?${escapedAlias}`,
                    "i"
                )
            ];

            for (const pattern of patterns) {
                const match = text.match(pattern);

                if (match) {
                    return Number(match[1]);
                }
            }
        }

        return null;
    }

    // Extract catches and expenses
    function extractRecord(transcript) {
        const text = transcript.toLowerCase();

        const catches = [];
        const expenses = [];

        const catchUnits = [
            "kilograms", "kilogram", "kilos", "kilo", "kgs", "kg",
            "கிலோகிராம்", "கிலோ", "కిలోలు", "కిలో"
        ];

        const expenseUnits = [
            "litres", "litre", "liters", "liter",
            "kilograms", "kilogram", "kilos", "kilo",
            "kgs", "kg", "l"
        ];

        for (const fish of fishDictionary) {
            const result = extractQuantityForAliases(
                text,
                fish.aliases,
                catchUnits
            );

            if (result && result.quantity > 0) {
                catches.push({
                    fish_type: fish.name,
                    quantity: result.quantity,
                    unit: result.unit
                });
            }
        }

        for (const expense of expenseDictionary) {
            const physicalQuantity = extractQuantityForAliases(
                text,
                expense.aliases,
                expenseUnits
            );

            const amount = extractExpenseAmount(
                text,
                expense.aliases
            );

            if (physicalQuantity || amount !== null) {
                expenses.push({
                    category: expense.name,
                    quantity: physicalQuantity
                        ? physicalQuantity.quantity
                        : null,
                    unit: physicalQuantity
                        ? physicalQuantity.unit
                        : null,
                    amount
                });
            }
        }

        return { catches, expenses };
    }

    // Generate record ID
    function createRecordId() {
        if (
            window.crypto &&
            typeof window.crypto.randomUUID === "function"
        ) {
            return window.crypto.randomUUID();
        }

        return `aazhi-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    }

    // Get local date
    function getLocalDate() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");

        return `${year}-${month}-${day}`;
    }

    // Display confirmation
    function showConfirmation(transcript, extracted) {
        recordDetails.replaceChildren();

        addDetailLine("You said", transcript);

        extracted.catches.forEach(item => {
            addDetailLine(
                "Catch",
                `${item.quantity} ${item.unit} ${item.fish_type}`
            );
        });

        extracted.expenses.forEach(item => {
            let details = item.category;

            if (item.amount !== null) {
                details += ` - ₹${item.amount}`;
            }

            if (item.quantity !== null) {
                details += ` (${item.quantity} ${item.unit})`;
            }

            addDetailLine("Expense", details);
        });

        const hasInformation =
            extracted.catches.length > 0 ||
            extracted.expenses.length > 0;

        if (!hasInformation) {
            addDetailLine(
                "Notice",
                "We could not identify catch or expense details. Please try again."
            );
        }

        pendingRecord = hasInformation
            ? {
                id: createRecordId(),
                date: getLocalDate(),
                created_at: new Date().toISOString(),
                transcript,
                catches: extracted.catches,
                expenses: extracted.expenses
            }
            : null;

        confirmationSection.hidden = false;
        confirmButton.disabled = !hasInformation;

        setInstruction(
            hasInformation
                ? "Please check the details before saving."
                : "Please try again or change your spoken details."
        );
    }

    // Save confirmed record
    async function saveConfirmedRecord() {
        if (!pendingRecord || isSaving || confirmButton.disabled) {
            return;
        }

        isSaving = true;
        confirmButton.disabled = true;

        try {
            setInstruction("Saving your fishing record...");

            let savedRecordId = null;

            // Expense-only recording: use latest existing fishing record
            if (
                pendingRecord.catches.length === 0 &&
                pendingRecord.expenses.length > 0
            ) {
                const records = await window.AAZHI_API.getRecords();

                if (!records || records.length === 0) {
                    throw new Error(
                        "Please record a fishing catch before adding an expense."
                    );
                }

                savedRecordId = records[records.length - 1].id;
            }

            // Save catches
            for (const item of pendingRecord.catches) {
                const response = await window.AAZHI_API.createRecord({
                    fisherman_id: 1,
                    fish_type: item.fish_type,
                    quantity: item.quantity,
                    date: pendingRecord.date
                });

                if (savedRecordId === null) {
                    savedRecordId = response.id;
                }
            }

            // Save expenses
            for (const item of pendingRecord.expenses) {
                if (item.amount === null) {
                    continue;
                }

                if (!savedRecordId) {
                    throw new Error(
                        "A fishing record is required to save this expense."
                    );
                }

                await window.AAZHI_API.createExpense({
                    record_id: savedRecordId,
                    expense_type: item.category,
                    amount: item.amount,
                    description: "Recorded through voice"
                });
            }

            // Save complete voice record locally
            const existingRecords = JSON.parse(
                localStorage.getItem(RECORDS_KEY) || "[]"
            );

            if (!Array.isArray(existingRecords)) {
                throw new Error("Invalid local record format.");
            }

            existingRecords.push(pendingRecord);

            localStorage.setItem(
                RECORDS_KEY,
                JSON.stringify(existingRecords)
            );

            const savedRecord = pendingRecord;

            pendingRecord = null;
            confirmationSection.hidden = true;

            recognizedText.textContent =
                "Your fishing record and expenses have been saved.";

            setInstruction("Record and expenses saved successfully!");

            window.dispatchEvent(
                new CustomEvent("aazhi:record-saved", {
                    detail: savedRecord
                })
            );

        } catch (error) {
            console.error("Record saving failed:", error);

            setInstruction(
                "Could not confirm that everything was saved. Check the backend before retrying to avoid duplicates."
            );

        } finally {
            isSaving = false;

            if (pendingRecord) {
                confirmButton.disabled = false;
            }
        }
    }

    // Speech recognition setup
    function setupRecognition() {
        if (!SpeechRecognition) {
            setInstruction(
                "Speech recognition is not supported in this browser. Try Chrome."
            );

            if (micButton) {
                micButton.disabled = true;
            }

            return;
        }

        recognition = new SpeechRecognition();

        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setListeningState(true);
            setInstruction(
                "Listening... Speak about your catch and expenses."
            );
        };

        recognition.onresult = event => {
            const transcript =
                event.results?.[0]?.[0]?.transcript?.trim();

            if (!transcript) {
                setInstruction(
                    "No speech was detected. Please try again."
                );
                return;
            }

            recognizedText.textContent = transcript;

            const extracted = extractRecord(transcript);

            showConfirmation(transcript, extracted);
        };

        recognition.onerror = event => {
            setListeningState(false);

            const messages = {
                "no-speech":
                    "No speech detected. Please speak and try again.",
                "not-allowed":
                    "Microphone permission was denied. Allow microphone access.",
                "audio-capture":
                    "No microphone was found on this device.",
                "network":
                    "Speech recognition needs a network connection.",
                "language-not-supported":
                    "This speech language is not supported."
            };

            setInstruction(
                messages[event.error] ||
                `Speech recognition error: ${event.error}`
            );
        };

        recognition.onend = () => {
            setListeningState(false);
        };
    }

    // Start or stop microphone
    function startListening() {
        if (!recognition) return;

        if (isSaving) {
            setInstruction("Please wait while your record is being saved.");
            return;
        }

        if (!navigator.onLine) {
            setInstruction(
                "You are offline. Browser speech recognition may need internet."
            );
            return;
        }

        try {
            const selectedLanguage =
                languageSelect?.value || "ta";

            recognition.lang =
                speechLanguages[selectedLanguage] || "ta-IN";

            confirmationSection.hidden = true;
            pendingRecord = null;

            recognizedText.textContent =
                "Listening for your voice...";

            recognition.start();

        } catch (error) {
            console.error("Could not start microphone:", error);

            setInstruction(
                "Could not start the microphone. Please try again."
            );

            setListeningState(false);
        }
    }

    // Microphone button
    if (micButton) {
        micButton.addEventListener("click", () => {
            if (!recognition) {
                setInstruction(
                    "Speech recognition is unavailable in this browser."
                );
                return;
            }

            if (isListening) {
                recognition.stop();
            } else {
                startListening();
            }
        });
    }

    // Confirmation button
    if (confirmButton) {
        confirmButton.addEventListener(
            "click",
            saveConfirmedRecord
        );
    }

    // Change button
    if (changeButton) {
        changeButton.addEventListener("click", () => {
            if (isSaving) return;

            confirmationSection.hidden = true;
            pendingRecord = null;

            startListening();
        });
    }

    // Initialize
    setupRecognition();

    console.log("AAZHI voice module initialized.");

})();
