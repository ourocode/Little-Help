const paymentsBody = document.getElementById("paymentsBody");

// Fetch payment history from the API and rebuild the table rows.
// Display each payment's subscription name, amount, date and category.
// Log loading errors and notify the user if the request fails.
async function loadPayments() {
    try {
        const response = await fetch("/api/payments");
        if (!response.ok) {
            throw new Error("Could not load payments.");
        }
        const payments = await response.json();
        paymentsBody.replaceChildren();

        for (const payment of payments) {
            const row = document.createElement("tr");

            const values = [
                payment.subscriptionName,
                payment.amountPerPayment,
                payment.paymentDate,
                payment.categoryLabel
            ];

            for (const value of values) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            }

            paymentsBody.appendChild(row);
        }

        new DataTable("#paymentsTable");

    } catch (error) {
        console.error("Could not load payments:", error);
        alert("Could not load payments. Please refresh to try again.");

    }
}
loadPayments();
