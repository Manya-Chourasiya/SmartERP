const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

router.get('/:companyId', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM stock_items WHERE company_id = $1 ORDER BY name',
      [req.params.companyId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', auth, async (req, res) => {
  const { company_id, name, sku, unit, purchase_price, selling_price, gst_percent, quantity } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO stock_items (company_id, name, sku, unit, purchase_price, selling_price, gst_percent, quantity) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [company_id, name, sku, unit || 'PCS', purchase_price || 0, selling_price || 0, gst_percent || 18, quantity || 0]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', auth, async (req, res) => {
  const { name, sku, unit, purchase_price, selling_price, gst_percent, quantity } = req.body;
  try {
    const result = await pool.query(
      'UPDATE stock_items SET name=$1, sku=$2, unit=$3, purchase_price=$4, selling_price=$5, gst_percent=$6, quantity=$7 WHERE id=$8 RETURNING *',
      [name, sku, unit, purchase_price, selling_price, gst_percent, quantity, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM stock_items WHERE id = $1', [req.params.id]);
    res.json({ message: 'Item deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;