const addSubscriptionButton = document.getElementById("addSubscriptionButton");
const subscriptionForm = document.getElementById("subscriptionForm");
const cancelSubscriptionButton = document.getElementById("cancelSubscriptionButton");
const categoryDropdown = document.getElementById("categoryDropdownSelection");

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

