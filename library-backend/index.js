console.log("INDEX FILE RUNNING");

const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

// ================= DB =================
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "library_db"
});

// ================= MAIL CONFIG =================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "heemanshuthakur927@gmail.com",
    pass: "hujw seku xtly gnyt",
  },
});

// ================= AUTH =================

// REGISTER → ALWAYS USER
app.post("/register", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [existing] = await db.query(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (existing.length > 0) {
      return res.send({ success: false, message: "User exists" });
    }

    await db.query(
      "INSERT INTO users (email, password, role) VALUES (?, ?, 'user')",
      [email, password]
    );

    res.send({ success: true });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// LOGIN → role from DB
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [result] = await db.query(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (result.length === 0) {
      return res.send({ success: false, message: "User not found" });
    }

    const user = result[0];

    if (password !== user.password) {
      return res.send({ success: false, message: "Wrong password" });
    }

    res.send({
      success: true,
      user: {
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// ================= MAGIC LOGIN =================

// SEND LOGIN LINK
app.post("/send-link", async (req, res) => {
  const { email } = req.body;

  try {
    const [user] = await db.query(
      "SELECT * FROM users WHERE email=?",
      [email]
    );

    if (user.length === 0) {
      return res.send({ success: false, message: "User not found" });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const expiry = new Date(Date.now() + 10 * 60 * 1000);

    await db.query(
      "UPDATE users SET login_token=?, token_expiry=? WHERE email=?",
      [token, expiry, email]
    );

    const link = `http://localhost:5000/magic-login/${token}`;

    await transporter.sendMail({
      to: email,
      subject: "Login Link",
      html: `<h3>Click to Login:</h3>
             <a href="${link}">${link}</a>`,
    });

    res.send({ success: true, message: "Link sent to email" });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// VERIFY LINK + LOGIN
app.get("/magic-login/:token", async (req, res) => {
  const { token } = req.params;

  try {
    const [user] = await db.query(
      "SELECT * FROM users WHERE login_token=? AND token_expiry > NOW()",
      [token]
    );

    if (user.length === 0) {
      return res.send("Invalid or expired link");
    }

    const authToken = jwt.sign(
      { email: user[0].email, role: user[0].role },
      "SECRET_KEY",
      { expiresIn: "1h" }
    );

    await db.query(
      "UPDATE users SET login_token=NULL, token_expiry=NULL WHERE id=?",
      [user[0].id]
    );

    res.redirect(`http://localhost:3000/login-success?token=${authToken}`);

  } catch (err) {
    console.log(err);
    res.status(500).send("Error");
  }
});

// ================= BOOKS =================

// GET ALL BOOKS
app.get("/books", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM books");
    res.send(rows);
  } catch (err) {
    console.log(err);
    res.status(500).send([]);
  }
});

// ADD BOOK
app.post("/books", async (req, res) => {
  const role = req.headers.role;

  if (role !== "admin") {
    return res.send({ success: false, message: "Only admin can add" });
  }

  const { title, author } = req.body;

  try {
    await db.query(
      "INSERT INTO books (title, author, available, issued_by) VALUES (?, ?, 1, NULL)",
      [title, author]
    );

    res.send({ success: true });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// ISSUE BOOK
app.put("/books/issue/:id", async (req, res) => {
  const email = req.headers.email;

  try {
    const [rows] = await db.query(
      "SELECT * FROM books WHERE id=?",
      [req.params.id]
    );

    const book = rows[0];

    if (book.available === 0) {
      return res.send({ success: false, message: "Already issued" });
    }

    await db.query(
      "UPDATE books SET available=0, issued_by=? WHERE id=?",
      [email, req.params.id]
    );

    res.send({ success: true });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// RETURN BOOK
app.put("/books/return/:id", async (req, res) => {
  const role = req.headers.role;

  if (role !== "admin") {
    return res.send({ success: false, message: "Only admin can return" });
  }

  try {
    await db.query(
      "UPDATE books SET available=1, issued_by=NULL WHERE id=?",
      [req.params.id]
    );

    res.send({ success: true });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// DELETE BOOK
app.delete("/books/:id", async (req, res) => {
  const role = req.headers.role;

  if (role !== "admin") {
    return res.send({ success: false, message: "Only admin can delete" });
  }

  try {
    const [rows] = await db.query(
      "SELECT * FROM books WHERE id=?",
      [req.params.id]
    );

    if (rows[0].available === 0) {
      return res.send({ success: false, message: "Book is issued" });
    }

    await db.query("DELETE FROM books WHERE id=?", [req.params.id]);

    res.send({ success: true });

  } catch (err) {
    console.log(err);
    res.status(500).send({ success: false });
  }
});

// ================= SERVER =================
app.listen(5000, () => {
  console.log("Server running on port 5000");
});