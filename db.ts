import mysql from "mysql2/promise";

export const db = mysql.createPool({
  host: "127.0.0.1",   // 🔥 WAJIB GANTI INI
  user: "root",
  password: "root",
  database: "kampus",
});