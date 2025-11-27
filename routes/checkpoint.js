const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 🔹 Get all checkpoints
router.get('/', (req, res) => {
  db.query('SELECT * FROM checkpoints WHERE deleted_at IS NULL', (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// 🔹 Get checkpoint by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM checkpoints WHERE id = ? AND deleted_at IS NULL', [id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Checkpoint not found' });
    res.json(results[0]);
  });
});

// 🔹 Add checkpoint
router.post('/', (req, res) => {
  const { route_id, code, name, order_number, is_active, created_by } = req.body;
  const sql = `
    INSERT INTO checkpoints (route_id, code, name, order_number, is_active, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.query(sql, [route_id, code, name, order_number, is_active, created_by], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Checkpoint added successfully', id: result.insertId });
  });
});

// 🔹 Update checkpoint
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { route_id, code, name, order_number, is_active, updated_by } = req.body;
  const sql = `
    UPDATE checkpoints
    SET route_id = ?, code = ?, name = ?, order_number = ?, is_active = ?, updated_by = ?, updated_at = NOW()
    WHERE id = ?
  `;
  db.query(sql, [route_id, code, name, order_number, is_active, updated_by, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Checkpoint updated successfully' });
  });
});

/// DELETE checkpoint (soft delete)
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const { deleted_by = null } = req.body || {}; // aman walau body kosong
  const deleted_at = new Date();

  const sql = `
    UPDATE checkpoints
    SET deleted_by = ?, deleted_at = ?
    WHERE id = ?
  `;

  db.query(sql, [deleted_by, deleted_at, id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Checkpoint berhasil dihapus (soft delete).' });
  });
});
module.exports = router;
