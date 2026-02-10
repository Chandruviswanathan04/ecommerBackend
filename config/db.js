import mysql from "mysql2/promise";

export const db=await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "ecommerce_db",
  connectionLimit: 10
});

export const testDBConnection = async () => {
  try {
    const connection = await db.getConnection();
    console.log("MySQL Connected Successfully");
    connection.release();
  } catch (error) {
    console.error("MySQL Connection Failed:", error.message);
  }
};