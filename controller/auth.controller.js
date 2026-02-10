import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../config/db.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  

  if (!name || !email || !password)
    return res.status(400).json({ success: false, message: "All fields required" });

  const hashed = await bcrypt.hash(password, 10);

  console.log("HASHED PASSWORD:", hashed);


  await db.query(
    "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
    [name, email, hashed]
  );

  res.json({ success: true, message: "User registered" });
};

export const login = async (req, res) => {
  
 try {
   const { email, password } = req.body;

  const [[user]] = await db.query(
    "SELECT * FROM users WHERE email=?",
    [email]
  );
  console.log(user);
  if (!user)
    return res.status(400).json({ success: false, message: "Invalid email" });

  const match = await bcrypt.compare(password, user.password);
  console.log("PASSWORD MATCH:", match);
  if (!match)
    return res.status(400).json({ success: false, message: "Invalid password" });

  const token = jwt.sign(
    { id: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email },
  });
 } catch (error) {
  console.log(error)
 }
};

export const me = async (req, res) => {
  res.json({ success: true, user: req.user });
};

