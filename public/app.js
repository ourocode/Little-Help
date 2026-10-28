const addSubscriptionButton = document.getElementById("addSubscriptionButton");
const subscriptionForm = document.getElementById("subscriptionForm");
const cancelSubscriptionButton = document.getElementById("cancelSubscriptionButton");
const categoryDropdown = document.getElementById("categoryDropdownSelection");
const subscriptionsBody = document.getElementById("subscriptionsBody");
const monthlyTotal = document.getElementById("monthlyTotal");


addSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = false;
});

cancelSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = true;
})

subscriptionForm.addEventListener("submit", async function (event) {
    event.preventDefault();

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
        const response = await fetch("/api/subscriptions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(subscription)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save subscription.");
        }

        alert("Subscription saved.");
        subscriptionForm.reset();
        subscriptionForm.hidden = true;
        await loadSubscriptions();

    } catch (error) {
        console.error("Could not save subscription:", error);
        alert(error.message);
    }
});

async function loadCategories() {
    try {
        const response = await fetch("/api/categories");

        if (!response.ok) {
            throw new Error("Could not load categories");
        }

        const categories = await response.json();

        categoryDropdown.length = 1;

        for (const category of categories) {
            const option = document.createElement("option");
            option.value = category.category;
            option.textContent = category.categoryLabel;
            categoryDropdown.appendChild(option);
        }
    } catch (error) {
        console.error("Could not load categories:", error);
    }
}

loadCategories();

async function loadSubscriptions() {
    try {
        const response = await fetch("/api/subscriptions");

        if (!response.ok) {
            throw new Error("Could not load subscriptions.");
        }

        const subscriptions = await response.json();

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

        monthlyTotal.textContent = total.toFixed(2);

        subscriptionsBody.replaceChildren();

        for (const subscription of subscriptions) {
            const row = document.createElement("tr");

            const values = [
                subscription.subscriptionName,
                subscription.categoryLabel,
                Number(subscription.amountPerPayment).toFixed(2),
                subscription.frequency,
                subscription.importance,
                subscription.startDate,
                subscription.divertToInvestment ? "Yes" : "No"
            ];

            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            }

            subscriptionsBody.appendChild(row);
        }
    } catch (error) {
        console.error("Could not load subscriptions:", error);
        alert("Could not load subscriptions. Please refresh to try again.");
    }
}

loadSubscriptions();
