import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { testDBConnection } from "./config/db.js";
import router from "./routes/routes.js";
import authRoutes from "./routes/auth.routes.js"; 
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const port = process.env.PORT;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// existing routes
app.use("/product", router);

// ✅ AUTH ROUTES
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json("success");
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});

testDBConnection();
