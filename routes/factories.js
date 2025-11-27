const express = require('express');
const router = express.Router();
const db = require('../config/db');

// =====================
// GET semua factory
// =====================
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM factories WHERE deleted_at IS NULL';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// =====================
// GET factory berdasarkan ID
// =====================
router.get('/:id', (req, res) => {
  const sql = 'SELECT * FROM factories WHERE id = ? AND deleted_at IS NULL';
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Factory not found' });
    res.json(results[0]);
  });
});

// =====================
// POST - Tambah factory baru
// =====================
router.post('/', (req, res) => {
  const { company_id, name, address, phone, is_active, created_by } = req.body;

  if (!company_id || !name || !created_by) {
    return res.status(400).json({ message: 'company_id, name, and created_by are required' });
  }

  const sql = `
    INSERT INTO factories (company_id, name, address, phone, is_active, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, NOW())
  `;
  db.query(sql, [company_id, name, address, phone, is_active, created_by], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({
      id: result.insertId,
      message: '✅ Factory created successfully'
    });
  });
});

// =====================
// PUT - Update factory
// =====================
router.put('/:id', (req, res) => {
  const { company_id, name, address, phone, is_active, updated_by } = req.body;

  // Pastikan data ada sebelum update
  const checkSql = 'SELECT * FROM factories WHERE id = ? AND deleted_at IS NULL';
  db.query(checkSql, [req.params.id], (err, rows) => {
    if (err) return res.status(500).json({ error: err });
    if (rows.length === 0) return res.status(404).json({ message: 'Factory not found' });

    const sql = `
      UPDATE factories 
      SET company_id = ?, name = ?, address = ?, phone = ?, 
          is_active = ?, updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    db.query(sql, [company_id, name, address, phone, is_active, updated_by, req.params.id], (err2) => {
      if (err2) return res.status(500).json({ error: err2 });
      res.json({ message: '✅ Factory updated successfully' });
    });
  });
});

// =====================
// DELETE (Soft Delete)
// =====================
router.delete('/:id', (req, res) => {
  const deleted_by = req.body?.deleted_by || null;
  const sql = `
    UPDATE factories 
    SET deleted_by = ?, deleted_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;
  db.query(sql, [deleted_by, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Factory not found' });
    res.json({ message: '🗑️ Factory deleted successfully' });
  });
});

module.exports = router;
