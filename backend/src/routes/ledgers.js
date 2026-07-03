const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

// Get all ledgers for a company
router.get('/:companyId', auth, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM ledgers WHERE company_id = $1 ORDER BY name',
      [req.params.companyId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create ledger
router.post('/', auth, async (req, res) => {
  const { company_id, name, type, phone, address, opening_balance } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO ledgers (company_id, name, type, phone, address, opening_balance) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [company_id, name, type, phone, address, opening_balance || 0]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update ledger
router.put('/:id', auth, async (req, res) => {
  const { name, type, phone, address, opening_balance } = req.body;
  try {
    const result = await pool.query(
      'UPDATE ledgers SET name=$1, type=$2, phone=$3, address=$4, opening_balance=$5 WHERE id=$6 RETURNING *',
      [name, type, phone, address, opening_balance, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete ledger
router.delete('/:id', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM ledgers WHERE id = $1', [req.params.id]);
    res.json({ message: 'Ledger deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;