const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect(err => {
  if (err) console.error('DB connection failed:', err);
  else console.log('Connected to MySQL database');
});

// Root route
app.get('/', (req, res) => {
  res.send('Backend is running');
});

// Products
app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// Buy a product
app.post('/api/buy', (req, res) => {
  const { productId, quantity } = req.body;
  db.query('SELECT * FROM products WHERE id = ?', [productId], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ error: 'Product not found' });

    const product = results[0];
    if (product.stock < quantity) return res.status(400).json({ error: 'Not enough stock' });

    const newStock = product.stock - quantity;
    db.query('UPDATE products SET stock = ? WHERE id = ?', [newStock, productId], (err) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ success: true, productId, quantityBought: quantity, remainingStock: newStock });
    });
  });
});

// Repairs
app.get('/api/repairs', (req, res) => {
  db.query('SELECT * FROM repairs', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

app.post('/api/repairs', (req, res) => {
  const { customerName, device, issue, serviceType } = req.body;
  db.query(
    'INSERT INTO repairs (customerName, device, issue, status, serviceType) VALUES (?, ?, ?, ?, ?)',
    [customerName, device, issue, 'pending', serviceType],
    (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ success: true, repairId: result.insertId });
    }
  );
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
