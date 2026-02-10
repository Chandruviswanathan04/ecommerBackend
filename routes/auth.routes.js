import express from "express";
import { login, register, me } from "../controller/auth.controller.js";
import { requireSignIn } from "../middleware/auth.middleware.js";

const router = express.Router();

/* =========================
   AUTH ROUTES
========================= */

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get current logged-in user
router.get("/me", requireSignIn, me);

export default router;
