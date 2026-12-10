const categorySpendingChart = document.getElementById("categorySpendingChart");
const monthlySpendingChart = document.getElementById("monthlySpendingChart");

Chart.defaults.color = "#D6A6F2";

async function loadCategorySpending() {
    try {
        const response = await fetch("/api/spending-by-category");
        if (!response.ok) {
            throw new Error("Could not load category spending");
        }
        const categorySpending = await response.json();

        if (categorySpending.length === 0) {
            document.getElementById("categorySpendingMessage").textContent =
                "No payments recorded yet.";
            categorySpendingChart.hidden = true;
            return;
        }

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
                        data: amounts,
                        backgroundColor: [
                            "#97B832", // Green
                            "#D6A6F2", // Lavender
                            "#79B8AD", // Soft teal
                            "#D59AB5", // Mauve pink
                            "#C9BA78", // Muted gold
                            "#9DA6DB"  // Periwinkle
                        ]
                    }
                ]

            }
        });
    } catch (error) {
        console.error("Could not load category spending", error);
        alert("Could not load category spending Please refresh to try again.");
    }
}

async function loadMonthlySpending() {
    try {
        const response = await fetch("/api/spending-by-month");
        if (!response.ok) {
            throw new Error("Could not load monthly spending.");
        }
        const monthlySpending = await response.json();

        if (monthlySpending.length === 0) {
            document.getElementById("monthlySpendingMessage").textContent =
                "No payments recorded yet.";
            monthlySpendingChart.hidden = true;
            return;
        }

        const labels = [];
        const amounts = [];

        for (const month of monthlySpending) {
            labels.push(month.month);
            amounts.push(Number(month.totalPaid));
        }

        new Chart(monthlySpendingChart, {
            type: "line",
            data: {
                labels: labels,
                datasets: [
                    {
                        label: "Total paid (AED)",
                        data: amounts,
                        borderColor: "#97B832",
                        backgroundColor: "#97B832"
                    }
                ]
            }
        });

    } catch (error) {
        console.error("Could not load monthly spending:", error);
        alert("Could not load monthly spending. Please refresh to try again.");
    }
}
loadCategorySpending();
loadMonthlySpending();
