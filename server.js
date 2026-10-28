const express = require("express");
const { Pool } = require("pg");

const app = express();

const pool = new Pool({
    user: "araujo",
    host: "localhost",
    database: "littleHelp",
    port: 5432
});

app.use(express.json());
app.use(express.static(__dirname + "/public"));

app.get("/about", function (req, res) {
    res.send("Little Help tracks subscription spending.");
});

app.get("/api/categories", async function (req, res) {
    try {
        const result = await pool.query(
            'SELECT * FROM categories ORDER BY "categoryId"'
        );

        res.json(result.rows);
    } catch (error) {
        console.error("Could not load categories:", error);
        res.status(500).json({ error: "Could not load categories" });
    }
});

app.post("/api/subscriptions", async function (req, res) {
    const {
        subscriptionName,
        category,
        amountPerPayment,
        frequency,
        importance,
        startDate
    } = req.body || {};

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
        return res.status(400).json({
            error: "Please provide valid subscription details."
        });
    }

    try {
        const categoryResult = await pool.query(
            'SELECT "categoryId" FROM categories WHERE category = $1',
            [category]
        );

        if (categoryResult.rows.length === 0) {
            return res.status(400).json({
                error: "Please select an existing category."
            });
        }

        const categoryId = categoryResult.rows[0].categoryId;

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

        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Could not save subscription:", error);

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

        res.json(result.rows);
    } catch (error) {
        console.error("Could not load subscriptions:", error);
        res.status(500).json({
            error: "Could not load subscriptions."
        });
    }
});
app.listen(3000, function () {
    console.log("Server running at http://localhost:3000");
})
