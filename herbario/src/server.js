import express from "express";
import cors from"cors";
import db from "./db.js";
const app = express()

app.listen(3000, () => {
    console.log("servidor rodando na porta 3000")
})


app.use(cors());
app.use(express.json());

app.get("/usuarios", async (req, res) => {
    const [rows] = await db.query("SELECT * FROM usuarios");
    res.json(rows)
})

app.post("/usuarios", async (req, res) => {
    const { nome, email, senha, telefone } = req.body;

    try {
        const [result] = await db.execute("INSERT INTO usuarios (nome, email, senha, telefone) VALUES (?, ?, ?, ?) RETURNING *", [nome, email, senha, telefone])
        res.json(result.rows[0])
    } catch(err) {
        console.error(err)
        res.json({ error: err })
    }
})