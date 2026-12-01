// Find existing HTML elements and keep references for use below.
const addSubscriptionButton = document.getElementById("addSubscriptionButton");
const subscriptionForm = document.getElementById("subscriptionForm");
const cancelSubscriptionButton = document.getElementById("cancelSubscriptionButton");
const categoryDropdown = document.getElementById("categoryDropdownSelection");
const subscriptionsBody = document.getElementById("subscriptionsBody");
const monthlyTotal = document.getElementById("monthlyTotal");

// Show the form when Add Subscription is clicked.
addSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = false;
});

// Hide the form when Cancel is clicked. Entered values are not reset here.
cancelSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = true;
})

// Run when the form is submitted. The browser supplies the event.
// preventDefault stops normal form navigation so JavaScript
// can send the data and update the current page.
subscriptionForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Collect the current values from subscriptionForm into a FormData object.
    // Store it in formData, use .get("fieldName") to read each value
    const formData = new FormData(subscriptionForm);
    const subscription = {
        subscriptionName: formData.get("subscriptionName"),
        category: formData.get("category"),
        amountPerPayment: Number(formData.get("amountPerPayment")),
        frequency: formData.get("frequency"),
        importance: Number(formData.get("importance")),
        startDate: formData.get("startDate")
    };

    try {
        // Send the subscription to Express with a POST request.
        // The header identifies the body as JSON; stringify converts the object to text.
        // await waits for the response, which is stored in response.
        const response = await fetch("/api/subscriptions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(subscription)
        });

        // Read the server's JSON reply as JavaScript data.
        // If the status indicates failure, use the server's error message,
        // or fall back to our own message when none is provided.
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save subscription.");
        }

        // After the server confirms saving, reset and hide the form.
        // Reload subscriptions to refresh the table and monthly total.
        alert("Subscription saved.");
        subscriptionForm.reset();
        subscriptionForm.hidden = true;
        await loadSubscriptions();

    } catch (error) {
        // Handle errors from the request or remaining work in the try block.
        // Log details in the browser Console and display the error message.
        console.error("Could not save subscription:", error);
        alert(error.message);
    }
});

// Fetch the available categories from Express and fill the category dropdown.
// Fetch sends a GET request.
async function loadCategories() {
    try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
            throw new Error("Could not load categories");
        }

        const categories = await response.json();

        // Keep only the first, blank option before adding the loaded categories.
        // This prevents duplicate options if categories are loaded again.
        categoryDropdown.length = 1;

        // Create an option for each category returned by the server.
        // value holds the application value, such as "videoStreaming".
        // textContent shows the readable label, such as "Video Streaming".
        // appendChild places the option inside the dropdown.
        for (const category of categories) {
            const option = document.createElement("option");
            option.value = category.category;
            option.textContent = category.categoryLabel;
            categoryDropdown.appendChild(option);
        }
    } catch (error) {
        // Report category-loading failures in the browser Console.
        console.error("Could not load categories:", error);
    }
}

// Call the category-loading function to populate the dropdown.
loadCategories();

// Request saved subscriptions from Express using GET, then update the page.
// async allows await to pause this function while an operation completes.
async function loadSubscriptions() {
    try {
        const response = await fetch("/api/subscriptions");

        // Throw here so an unsuccessful response is handled by catch.
        if (!response.ok) {
            throw new Error("Could not load subscriptions.");
        }

        // Read the response's JSON body as a JavaScript array of subscriptions.
        const subscriptions = await response.json();

        // Add each subscription's monthly equivalent to a running total.
        // Monthly costs stay unchanged; yearly costs are divided by 12;
        // weekly costs are multiplied by 52 and divided by 12.
        // Diversion candidates remain included because marking one does not cancel it.
        let total = 0;

        for (const subscription of subscriptions) {
            const amount = Number(subscription.amountPerPayment);

            if (subscription.frequency === "monthly") {
                total += amount;
            } else if (subscription.frequency === "yearly") {
                total += amount / 12;
            } else if (subscription.frequency === "weekly") {
                total += amount * 52 / 12;
            }
        }

        // Display the calculated total with two decimal places.
        monthlyTotal.textContent = total.toFixed(2);

        // Clear the displayed rows before rebuilding the table to avoid duplicates.
        // This removes HTML elements, not records from the database.
        subscriptionsBody.replaceChildren();

        for (const subscription of subscriptions) {
            // Build one new table row for this saved subscription.
            const row = document.createElement("tr");

            // List the cell values in the same order as the HTML table headings.
            // toFixed(2) formats the cost with two decimal places.
            // The ? : expression displays "Yes" when diversion is true, otherwise "No".
            const values = [
                subscription.subscriptionName,
                subscription.categoryLabel,
                Number(subscription.amountPerPayment).toFixed(2),
                subscription.frequency,
                subscription.importance,
                subscription.startDate,

            ];
            // Create a table cell for each value and put it inside the row.
            // textContent displays the value as text rather than interpreting it as HTML.
            for (const value of values) {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            }
            // Create a checkbox inside a table cell, then add that cell to the row.
            const diversionCell = document.createElement("td");
            let checkBox = document.createElement("input");
            checkBox.type = "checkbox";
            checkBox.checked = subscription.divertToInvestment;

            checkBox.addEventListener("change", async function () {
                try {
                    const subscriptionUrl = "/api/subscriptions/" + subscription.subscriptionId;

                    const response = await fetch(subscriptionUrl, {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            divertToInvestment: checkBox.checked
                        })
                    });

                    if (!response.ok) {
                        throw new Error("Saving Diversion Failed.");
                    }

                    // Remember the successfully saved choice in the browser.
                    subscription.divertToInvestment = checkBox.checked;
                } catch (error) {
                    console.log(error);
                    alert(error.message);

                    // Restore the previous choice if saving failed.
                    checkBox.checked = subscription.divertToInvestment;
                }
            });

            diversionCell.appendChild(checkBox);
            row.appendChild(diversionCell);

            // Put the completed row inside the table body so it appears on the page.
            subscriptionsBody.appendChild(row);

        }
    // If loading or displaying subscriptions fails, log details in the browser console and show the user a message.
    } catch (error) {
        console.error("Could not load subscriptions:", error);
        alert("Could not load subscriptions. Please refresh to try again.");
    }
}
// Load saved subscriptions and calculate the total when this script runs.
loadSubscriptions();
