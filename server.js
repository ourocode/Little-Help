const express = require("express");
const { Pool } = require("pg");

const app = express();

const pool = new Pool({
    user: "araujo",
    host: "localhost",
    database: "littleHelp",
    port: 5432
});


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

app.listen(3000, function () {
    console.log("Server running at http://localhost:3000");
})
