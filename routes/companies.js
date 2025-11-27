const express = require('express');
const router = express.Router();
const db = require('../config/db');

// =====================
// GET semua company
// =====================
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM companies WHERE deleted_at is NULL';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// =====================
// GET company berdasarkan ID
// =====================
router.get('/:id', (req, res) => {
  const sql = 'SELECT * FROM companies WHERE id = ?';
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Company not found' });
    res.json(results[0]);
  });
});

// =====================
// POST tambah company baru
// =====================
router.post('/', (req, res) => {
  const { name, address, phone, is_active, created_by } = req.body;
  const sql = `
    INSERT INTO companies (name, address, phone, is_active, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `;
  db.query(sql, [name, address, phone, is_active, created_by], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({
      id: result.insertId,
      message: '✅ Company created successfully'
    });
  });
});

// =====================
// PUT update company
// =====================
router.put('/:id', (req, res) => {
  const { name, address, phone, is_active, updated_by } = req.body;
  const sql = `
    UPDATE companies 
    SET name = ?, address = ?, phone = ?, is_active = ?, updated_by = ?, updated_at = NOW()
    WHERE id = ?
  `;
  db.query(sql, [name, address, phone, is_active, updated_by, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Company not found' });
    res.json({ message: '✅ Company updated successfully' });
  });
});

// =====================
// DELETE (soft delete) company
// =====================
router.delete('/:id', (req, res) => {
  // aman dari error destructuring
  const deleted_by = req.body?.deleted_by || null;

  const sql = `
    UPDATE companies 
    SET deleted_by = ?, deleted_at = NOW()
    WHERE id = ?
  `;
  db.query(sql, [deleted_by, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Company not found' });
    res.json({ message: '🗑️ Company deleted successfully' });
  });
});

module.exports = router;
