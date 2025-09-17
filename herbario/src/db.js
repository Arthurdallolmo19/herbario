import mysql from "mysql2"
const db = mysql.createConnection({
host: "localhost",
user: "root",
password: "root",
database: "herbario"
});

db.connect(err => {
if (err) throw err;
console.log("Conectado ao MySQL!");
});

export default db