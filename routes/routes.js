const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ✅ GET semua route (yang belum dihapus)
router.get('/', (req, res) => {
  const sql = `
    SELECT * FROM routes
    WHERE deleted_at IS NULL
    ORDER BY id DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// ✅ GET satu route berdasarkan id
router.get('/:id', (req, res) => {
  const sql = `
    SELECT * FROM routes
    WHERE id = ? AND deleted_at IS NULL
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Route tidak ditemukan' });
    res.json(results[0]);
  });
});

// ✅ CREATE route baru
router.post('/', (req, res) => {
  const { factory_id, code, name, is_active, created_by } = req.body;

  if (!factory_id || !code || !name || !created_by) {
    return res.status(400).json({ message: 'Data wajib: factory_id, code, name, created_by' });
  }

  const sql = `
    INSERT INTO routes (factory_id, code, name, is_active, created_by)
    VALUES (?, ?, ?, ?, ?)
  `;
  db.query(sql, [factory_id, code, name, is_active || 'Y', created_by], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.status(201).json({ message: 'Route berhasil ditambahkan', id: result.insertId });
  });
});

// ✅ UPDATE data route
router.put('/:id', (req, res) => {
  const { factory_id, code, name, is_active, updated_by } = req.body;

  const sql = `
    UPDATE routes
    SET factory_id = ?, code = ?, name = ?, is_active = ?, updated_by = ?, updated_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;
  db.query(sql, [factory_id, code, name, is_active, updated_by, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Route tidak ditemukan' });
    res.json({ message: 'Route berhasil diperbarui' });
  });
});

// =====================
// DELETE (Soft Delete) route
// =====================
router.delete('/:id', (req, res) => {
  const deleted_by = req.body?.deleted_by || null; // ✅ aman walau body kosong

  const sql = `
    UPDATE routes
    SET deleted_by = ?, deleted_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;
  db.query(sql, [deleted_by, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Route not found' });
    res.json({ message: '🗑️ Route deleted successfully' });
  });
});

module.exports = router;