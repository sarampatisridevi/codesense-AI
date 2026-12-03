
// ==========================================
// AI CODE REVIEW ASSISTANT - JAVASCRIPT
// ==========================================

const codeInput = document.getElementById("codeInput");
const result = document.getElementById("result");
const reviewButton = document.getElementById("reviewButton");
const buttonText = document.getElementById("buttonText");
const charCount = document.getElementById("charCount");

const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistoryButton");

const HISTORY_KEY = "aiCodeReviewHistory";

let lastSubmittedCode = "";


// ==========================================
// 1. HISTORY STORAGE FUNCTIONS
// ==========================================

function getHistory() {
    try {
        return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (error) {
        console.error("Unable to read review history:", error);
        return [];
    }
}


function saveHistory(code, analysis) {

    const history = getHistory();

    const newReview = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        code: code,
        analysis: analysis,
        date: new Date().toISOString()
    };

    history.unshift(newReview);

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
        displayHistory();
    } catch (error) {
        console.error("Unable to save review history:", error);
        alert("Unable to save history. Your browser storage may be full.");
    }
}


// ==========================================
// 2. DISPLAY HISTORY
// ==========================================

function displayHistory() {

    const history = getHistory();

    historyList.replaceChildren();

    if (history.length === 0) {

        const emptyState = document.createElement("div");
        emptyState.className = "history-empty";

        const icon = document.createElement("div");
        icon.className = "empty-icon";
        icon.textContent = "◷";

        const heading = document.createElement("h3");
        heading.textContent = "No Review History Yet";

        const paragraph = document.createElement("p");
        paragraph.textContent =
            "Your completed code reviews will automatically appear here.";

        emptyState.append(icon, heading, paragraph);
        historyList.appendChild(emptyState);

        return;
    }

    history.forEach(function (item, index) {

        const card = document.createElement("div");
        card.className = "history-card";

        const details = document.createElement("div");
        details.className = "history-details";

        const heading = document.createElement("h3");
        heading.textContent = "Code Review #" + (history.length - index);

        const date = document.createElement("small");

        const parsedDate = new Date(item.date);

        date.textContent = Number.isNaN(parsedDate.getTime())
            ? "Date unavailable"
            : parsedDate.toLocaleString();

        const preview = document.createElement("pre");
        preview.className = "history-code-preview";
        preview.textContent = item.code.slice(0, 180) +
            (item.code.length > 180 ? "..." : "");

        details.append(heading, date, preview);

        const actions = document.createElement("div");
        actions.className = "history-actions";

        const viewButton = document.createElement("button");
        viewButton.className = "view-history-button";
        viewButton.textContent = "View Review";

        viewButton.addEventListener("click", function () {
            viewHistory(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-history-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            deleteHistory(item.id);
        });

        actions.append(viewButton, deleteButton);

        card.append(details, actions);

        historyList.appendChild(card);
    });
}


// ==========================================
// 3. VIEW PREVIOUS REVIEW
// ==========================================

function viewHistory(id) {

    const history = getHistory();

    const item = history.find(function (review) {
        return review.id === id;
    });

    if (!item) {
        return;
    }

    // Restore the original code in the editor
    codeInput.value = item.code;

    charCount.textContent = item.code.length + " characters";

    // Display the saved AI analysis
    result.replaceChildren();

    const analysis = document.createElement("div");
    analysis.className = "result-content";
    analysis.textContent = item.analysis;

    result.appendChild(analysis);

    document.getElementById("review-results").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


// ==========================================
// 4. DELETE INDIVIDUAL HISTORY
// ==========================================

function deleteHistory(id) {

    const confirmed = confirm("Are you sure you want to delete this review?");

    if (!confirmed) {
        return;
    }

    const updatedHistory = getHistory().filter(function (item) {
        return item.id !== id;
    });

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

    displayHistory();
}


// ==========================================
// 5. CLEAR ALL HISTORY
// ==========================================

clearHistoryButton.addEventListener("click", function () {

    const history = getHistory();

    if (history.length === 0) {
        alert("There is no history to clear.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete all review history?"
    );

    if (!confirmed) {
        return;
    }

    localStorage.removeItem(HISTORY_KEY);

    displayHistory();

});


// ==========================================
// 6. CHARACTER COUNTER
// ==========================================

codeInput.addEventListener("input", function () {

    const count = codeInput.value.length;

    charCount.textContent = count + " characters";

});


// ==========================================
// 7. LOADING STATE
// ==========================================

function showLoading() {

    result.innerHTML = `
        <div class="loading-state">
            <div class="loader"></div>

            <h3>Gemini AI is reviewing your code...</h3>

            <p>
                Analysing bugs, explaining code and checking complexity.
                Please wait.
            </p>
        </div>
    `;

    reviewButton.disabled = true;

    buttonText.textContent = "Reviewing...";
}


// ==========================================
// 8. ERROR DISPLAY
// ==========================================

function showError(message, retryable) {

    result.replaceChildren();

    const errorBox = document.createElement("div");
    errorBox.className = "result-error";
    errorBox.textContent = "⚠ " + message;

    result.appendChild(errorBox);

    if (retryable) {

        const retryButton = document.createElement("button");

        retryButton.className = "retry-button";
        retryButton.textContent = "Try Again";

        retryButton.addEventListener("click", function () {
            reviewCode(lastSubmittedCode);
        });

        result.appendChild(retryButton);
    }
}


// ==========================================
// 9. MAIN CODE REVIEW FUNCTION
// ==========================================

async function reviewCode(code = codeInput.value) {

    if (!code.trim()) {

        result.textContent = "Please enter some Python code.";

        codeInput.focus();

        return;
    }

    if (code.length > 15000) {

        showError(
            "Please enter code containing fewer than 15000 characters.",
            false
        );

        return;
    }

    lastSubmittedCode = code;

    showLoading();

    document.getElementById("review-results").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    try {

        // Send request to Flask backend
        const response = await fetch("/review", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                code: code
            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.error || "Unable to review your code."
            );

        }

        if (!data.analysis) {

            throw new Error(
                "Gemini returned an empty response. Please try again."
            );

        }

        // Display successful AI review
        result.replaceChildren();

        const analysis = document.createElement("div");

        analysis.className = "result-content";

        analysis.textContent = data.analysis;

        result.appendChild(analysis);

        // SAVE SUCCESSFUL REVIEW AUTOMATICALLY
        saveHistory(code, data.analysis);

        // Scroll to generated results
        document.getElementById("review-results").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("Code Review Error:", error);

        showError(error.message, true);

    } finally {

        reviewButton.disabled = false;

        buttonText.textContent = "Review My Code";

    }

}


// ==========================================
// 10. REVIEW BUTTON EVENT
// ==========================================

reviewButton.addEventListener("click", function () {

    reviewCode();

});


// ==========================================
// 11. KEYBOARD SHORTCUT
// ==========================================

codeInput.addEventListener("keydown", function (event) {

    if (event.ctrlKey && event.key === "Enter") {

        reviewCode();

    }

});


// ==========================================
// 12. LOAD HISTORY WHEN PAGE OPENS
// ==========================================

displayHistory();
