// store-backend/server.js
const express = require("express");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const pool = require("./db");   // your MySQL pool
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5001;

// Allow cross-origin requests
app.use(cors());

// Parse JSON bodies (still works for non-file requests)
app.use(express.json());

// -------------------------
// File upload configuration
// -------------------------

// Make sure you created this folder: store-backend/uploads
// (Right-click in VS Code > New Folder > "uploads")
const uploadFolder = path.join(__dirname, "uploads");

// Configure storage: save files in /uploads with unique names
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadFolder);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

// Serve uploaded images statically: http://localhost:5001/uploads/filename.jpg
app.use("/uploads", express.static(uploadFolder));

// -------------------------
// Routes
// -------------------------

// Health check
app.get("/", (req, res) => {
  res.send("API is running");
});

// GET all products
app.get("/products", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM products");
    res.json(rows);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Error fetching products" });
  }
});

// GET one product by id
app.get("/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [
      id,
    ]);

    if (rows.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error fetching product:", err);
    res.status(500).json({ message: "Error fetching product" });
  }
});

// POST create product (with optional image file)
// Expect form-data with fields: name, price, description, category, image (file)
app.post("/products", upload.single("image"), async (req, res) => {
  const { name, price, description, category } = req.body;
  const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO products (name, price, description, category, image) VALUES (?, ?, ?, ?, ?)",
      [name, price, description || null, category || null, imagePath]
    );

    const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [
      result.insertId,
    ]);

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("Error creating product:", err);
    res.status(500).json({ message: "Error creating product" });
  }
});

// DELETE product
app.delete("/products/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM products WHERE id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (err) {
    console.error("Error deleting product:", err);
    res.status(500).json({ message: "Error deleting product" });
  }
});

// -------------------------
// Start server
// -------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
