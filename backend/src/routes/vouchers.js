const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const auth = require('../middleware/auth');

// Get vouchers by company and type
router.get('/:companyId', auth, async (req, res) => {
  const { type } = req.query;
  try {
    let query = `
      SELECT v.*, l.name as ledger_name 
      FROM vouchers v 
      LEFT JOIN ledgers l ON v.ledger_id = l.id 
      WHERE v.company_id = $1
    `;
    const params = [req.params.companyId];
    if (type) { query += ' AND v.voucher_type = $2'; params.push(type); }
    query += ' ORDER BY v.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create voucher with items
router.post('/', auth, async (req, res) => {
  const { company_id, voucher_type, ledger_id, items, date } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Auto generate voucher number
    const countResult = await client.query(
      'SELECT COUNT(*) FROM vouchers WHERE company_id = $1 AND voucher_type = $2',
      [company_id, voucher_type]
    );
    const count = parseInt(countResult.rows[0].count) + 1;
    const prefix = voucher_type === 'sales' ? 'INV' : 'PUR';
    const voucher_number = `${prefix}-${String(count).padStart(4, '0')}`;

    // Calculate totals
    let total_amount = 0;
    let gst_amount = 0;
    items.forEach(item => {
      total_amount += item.amount;
      gst_amount += (item.amount * item.gst_percent) / 100;
    });
    const grand_total = total_amount + gst_amount;

    // Insert voucher
    const voucherResult = await client.query(
      'INSERT INTO vouchers (company_id, voucher_type, voucher_number, ledger_id, total_amount, gst_amount, grand_total, date) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [company_id, voucher_type, voucher_number, ledger_id, total_amount, gst_amount, grand_total, date || new Date()]
    );
    const voucher = voucherResult.rows[0];

    // Insert items + update stock
    for (const item of items) {
      await client.query(
        'INSERT INTO voucher_items (voucher_id, stock_item_id, quantity, rate, gst_percent, amount) VALUES ($1,$2,$3,$4,$5,$6)',
        [voucher.id, item.stock_item_id, item.quantity, item.rate, item.gst_percent, item.amount]
      );
      // Update stock quantity
      const stockChange = voucher_type === 'sales' ? -item.quantity : item.quantity;
      await client.query(
        'UPDATE stock_items SET quantity = quantity + $1 WHERE id = $2',
        [stockChange, item.stock_item_id]
      );
    }

    await client.query('COMMIT');
    res.json({ ...voucher, items });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Get single voucher with items
router.get('/detail/:id', auth, async (req, res) => {
  try {
    const voucher = await pool.query(
      `SELECT v.*, l.name as ledger_name, l.address as ledger_address, l.phone as ledger_phone
       FROM vouchers v LEFT JOIN ledgers l ON v.ledger_id = l.id WHERE v.id = $1`,
      [req.params.id]
    );
    const items = await pool.query(
      `SELECT vi.*, s.name as item_name, s.unit FROM voucher_items vi 
       LEFT JOIN stock_items s ON vi.stock_item_id = s.id WHERE vi.voucher_id = $1`,
      [req.params.id]
    );
    res.json({ ...voucher.rows[0], items: items.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;