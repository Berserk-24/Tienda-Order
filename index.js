const express = require("express");
const { Pool } = require("pg");
const axios = require("axios");

const app = express();
app.use(express.json());

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL;

app.get("/health", (req, res) => res.json({ status: "ok" }));

app.post("/orders", async (req, res) => {
  const { user_id, product } = req.body;

  try {
    await axios.get(`${USERS_SERVICE_URL}/users/${user_id}`);
  } catch {
    return res.status(404).json({ error: "Usuario no existe" });
  }

  const result = await pool.query(
    "INSERT INTO orders (user_id, product) VALUES ($1, $2) RETURNING *",
    [user_id, product]
  );
  res.status(201).json(result.rows[0]);
});

app.get("/orders", async (req, res) => {
  const result = await pool.query("SELECT * FROM orders");
  res.json(result.rows);
});

app.listen(3001, async () => {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS orders (id SERIAL PRIMARY KEY, user_id INT, product TEXT)"
  );
  console.log("orders-service corriendo en puerto 3001");
});
