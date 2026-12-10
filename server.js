// Node runs this file.
// Express handles browser requests and responses;
// pg for communicating with PostgreSQL.
// require loads a package; { Pool } extracts only the Pool tool.
const express = require("express");
const { Pool } = require("pg");

// Call Express to create the server application we configure below.
const app = express();

// Create a pool that manages reusable database connections.
// localhost means this computer; littleHelp is the database name.
// PostgreSQL listens on port 5432, separate from our web server on port 3000.
const pool = new Pool({
    user: "araujo",
    host: "localhost",
    database: "littleHelp",
    port: 5432
});

// Read incoming JSON request bodies.
app.use(express.json());
// Serve website files from public, including HTML, CSS and browser JavaScript.
// Start from the folder containing server.js, then point to its public subfolder.
app.use(express.static(__dirname + "/public"));

// Register a GET route: this function runs when a matching request arrives.
// Express supplies req (request information) and res (tools for replying).
app.get("/about", function (req, res) {
    res.send("Little Help tracks subscription spending.");
});

// Return categories for the browser to use in category dropdown menu.
// async permits await; pool.query sends SQL to PostgreSQL and awaits its answer.
app.get("/api/categories", async function (req, res) {
    try {
        const result = await pool.query(
            'SELECT * FROM categories ORDER BY "categoryId"'
        );

        // rows is the array of database records; send it to the browser as JSON.
        res.json(result.rows);
    } catch (error) {
        // Log details in the server terminal, send failure response to the browser.
        // HTTP status 500 indicates a server error.
        console.error("Could not load categories:", error);
        res.status(500).json({ error: "Could not load categories" });
    }
});

// Handle a POST request to create a subscription. Sent Via Browser.
app.post("/api/subscriptions", async function (req, res) {
    // Extract named properties from req.body into variables through destructuring.
    // Fall back to empty object if the body is missing.
    const {
        subscriptionName,
        category,
        amountPerPayment,
        frequency,
        importance,
        startDate
    } = req.body || {};

    // Server-side validation: check input types, values and formats before saving.

    if (
        typeof subscriptionName !== "string" ||
        subscriptionName.trim() === "" ||
        typeof category !== "string" ||
        !Number.isFinite(amountPerPayment) ||
        amountPerPayment <= 0 ||
        amountPerPayment > 99999999.99 ||
        !["weekly", "monthly", "yearly"].includes(frequency) ||
        !Number.isInteger(importance) ||
        importance < 1 ||
        importance > 5 ||
        typeof startDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(startDate)
    ) {
        // 400 means invalid request data, return stops this handler before saving.
        return res.status(400).json({
            error: "Please provide valid subscription details."
        });
    }

    try {
        // Look up the numeric category ID using the submitted category value.
        // $1  placeholder filled by the first value in [category].
        const categoryResult = await pool.query(
            'SELECT "categoryId" FROM categories WHERE category = $1',
            [category]
        );

        // No returned rows means the submitted category does not exist.
        if (categoryResult.rows.length === 0) {
            return res.status(400).json({
                error: "Please select an existing category."
            });
        }

        // [0] reads the first matching row; extract its existing category ID.
        const categoryId = categoryResult.rows[0].categoryId;

        // Insert one subscription. $1 - $6 receive values in order.
        // Passing values separately keeps  input separate from SQL instructions.
        // Diversion is omitted
        const result = await pool.query(
            `INSERT INTO subscriptions (
                "subscriptionName", "categoryId", "amountPerPayment",
                "frequency", "importance", "startDate"
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                subscriptionName.trim(),
                categoryId,
                amountPerPayment,
                frequency,
                importance,
                startDate
            ]
        );

        // 201 means created; send the saved record back to the browser.
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Could not save subscription:", error);

        // Invalid dates error catch
        // These date-error codes receive a specific message and status 400.
        if (error.code === "22007" || error.code === "22008") {
            return res.status(400).json({
                error: "Please provide a valid start date."
            });
        }

        res.status(500).json({
            error: "Could not save subscription."
        });
    }
});

// Load subscriptions for the table.
// Match each subscription to its category using their categoryId values.
// S for subscription and C for category
// to_char returns the date as YYYY-MM-DD text.
app.get("/api/subscriptions", async function (req, res) {
    try {
        const result = await pool.query(`
            SELECT
                s."subscriptionId",
                s."subscriptionName",
                c."categoryLabel",
                s."amountPerPayment",
                s.frequency,
                s.importance,
                to_char(s."startDate", 'YYYY-MM-DD') AS "startDate",
                s."divertToInvestment"
            FROM subscriptions AS s
            JOIN categories AS c
                ON s."categoryId" = c."categoryId"
            ORDER BY s."subscriptionId"
        `);

        // rows is the array of database records; send it to the browser as JSON.
        res.json(result.rows);
    } catch (error) {
        console.error("Could not load subscriptions:", error);
        res.status(500).json({
            error: "Could not load subscriptions."
        });
    }

    });

// PATCH updates part of an existing subscription.
app.patch("/api/subscriptions/:subscriptionId", async function (req, res) {
        // Convert the URL ID to a number and read the requested boolean from the body.
        const subscriptionId = Number(req.params.subscriptionId);
        const { divertToInvestment } = req.body || {};

        // Require a positive whole-number ID and an actual true/false value.
        if (
            !Number.isInteger(subscriptionId) ||
            subscriptionId <= 0 ||
            typeof divertToInvestment !== "boolean"
        ) {
            return res.status(400).json({
                error: "Invalid subscription ID or diversion choice."
            });
        }

        try {
            // $1 receives the diversion choice; $2 receives the subscription ID.
            // WHERE limits the update to that subscription.
            // This marks a candidate only, it does not cancel or transfer money.
            const result = await pool.query(
                `UPDATE subscriptions
             SET "divertToInvestment" = $1
             WHERE "subscriptionId" = $2
             RETURNING *`,
                [divertToInvestment, subscriptionId]
            );

            // Empty result means no subscription matched the ID: reply with 404.
            if (result.rows.length === 0) {
                return res.status(404).json({
                    error: "Subscription not found."
                });
            }

            // Send the updated record back to confirm the change.
            res.json(result.rows[0]);
        } catch (error) {
            console.error("Could not update subscription:", error);
            res.status(500).json({
                error: "Could not update subscription."
            });
        }
    });

// Return payment history with subscription names and category labels.
app.get("/api/payments", async function (req, res) {
    try {
        const result = await pool.query(`
            SELECT
                subscriptions."subscriptionName",
                payments."amountPerPayment",
                to_char (payments."paymentDate", 'YYYY-MM-DD') as "paymentDate",
                categories."categoryLabel"
            FROM subscriptions
            JOIN payments
                ON payments."subscriptionId" = subscriptions."subscriptionId"
            JOIN categories
                ON categories."categoryId" = subscriptions."categoryId";
        `);

        res.json(result.rows);
    } catch (error) {
        console.error("Could not load payments:", error);
        res.status(500).json({
            error: "Could not load payments."
        });
    }
});

app.get("/api/spending-by-category", async function (req, res) {
    try {
        const result = await pool.query(`
            SELECT categories."categoryLabel",
                   SUM(payments."amountPerPayment") AS "totalPaid"
            FROM payments
            JOIN subscriptions
                ON payments."subscriptionId" = subscriptions."subscriptionId"
            JOIN categories
                ON categories."categoryId" = subscriptions."categoryId"
            GROUP BY categories."categoryLabel";
        `);

        res.json(result.rows);
    } catch (error) {
        console.error("Could not load spending by category:", error);
        res.status(500).json({
            error: "Could not load spending by category."
        });
    }
});

app.get("/api/spending-by-month", async function (req, res) {
    try {
        const result = await pool.query(`
            SELECT TO_CHAR("paymentDate", 'YYYY-MM') AS "month",
                   SUM("amountPerPayment")           AS "totalPaid"
            FROM payments
            GROUP BY TO_CHAR("paymentDate", 'YYYY-MM')
            ORDER BY "month";
        `);

        res.json(result.rows);
    } catch (error) {
        console.error("Could not load spending by month.", error);
        res.status(500).json({
            error: "Could not load spending by month"
        });
    }
});

// Start accepting browser requests on port 3000.
// Print this message once the server is listening; it does not open the browser.
app.listen(3000, function () {
    console.log("Server running at http://localhost:3000");
})
