const categorySpendingChart = document.getElementById("categorySpendingChart");

async function loadCategorySpending() {
    try {
        const response = await fetch("/api/spending-by-category");
        if (!response.ok) {
            throw new Error("Could not load category spending");
        }
        const categorySpending = await response.json();

        const labels = [];
        const amounts = [];

        for (const category of categorySpending) {
            labels.push(category.categoryLabel);
            amounts.push(Number(category.totalPaid));
        }

        new Chart(categorySpendingChart, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: "Total paid (AED)",
                        data: amounts
                    }
                ]
            }
        });
    } catch (error) {
        console.error("Could not load category spending", error);
        alert("Could not load category spending Please refresh to try again.");
    }
}

loadCategorySpending();
