const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

// Get all companies for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM companies WHERE user_id = $1 ORDER BY created_at DESC',
      [req.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create company
router.post('/', auth, async (req, res) => {
  const { name, gstin, address, state, financial_year } = req.body;
  try {
    const count = await pool.query(
      'SELECT COUNT(*) FROM companies WHERE user_id = $1', [req.userId]
    );
    if (parseInt(count.rows[0].count) >= 5) {
      return res.status(400).json({ error: 'Maximum 5 companies allowed' });
    }
    const result = await pool.query(
      'INSERT INTO companies (user_id, name, gstin, address, state, financial_year) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.userId, name, gstin, address, state, financial_year || '2024-25']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete company
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM companies WHERE id = $1 AND user_id = $2',
      [req.params.id, req.userId]
    );
    res.json({ message: 'Company deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;