const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 🔹 Get semua data patrol time
router.get('/', (req, res) => {
  const sql = 'SELECT * FROM patrol_time WHERE deleted_at IS NULL';
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// 🔹 Get patrol time berdasarkan user_id
router.get('/user_id/:user_id', (req, res) => {
  const { user_id } = req.params;

  const sql = `
    SELECT * FROM patrol_time 
    WHERE user_id = ? AND deleted_at IS NULL
    ORDER BY patrol_at DESC
  `;

  db.query(sql, [user_id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

// 🔹 Get patrol time berdasarkan ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM patrol_time WHERE id = ? AND deleted_at IS NULL';
  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err });
    if (results.length === 0) return res.status(404).json({ message: 'Patrol time tidak ditemukan.' });
    res.json(results[0]);
  });
});

// 🔹 Tambah patrol time
router.post('/', (req, res) => {
  const { user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by } = req.body;

  const sql = `
    INSERT INTO patrol_time 
    (user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(sql, [user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Data patrol time berhasil ditambahkan.', id: result.insertId });
  });
});

// 🔹 Update patrol time
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, updated_by } = req.body;

  const sql = `
    UPDATE patrol_time
    SET user_id = ?, checkpoint_id = ?, patrol_at = ?, photo = ?, note = ?, latitude = ?, longitude = ?, 
        updated_by = ?, updated_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;

  db.query(sql, [user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, updated_by, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Data patrol time berhasil diperbarui.' });
  });
});

// 🔹 Soft delete patrol time
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const { deleted_by = null } = req.body || {};
  const deleted_at = new Date();

  const sql = `
    UPDATE patrol_time
    SET deleted_by = ?, deleted_at = ?
    WHERE id = ?
  `;
  db.query(sql, [deleted_by, deleted_at, id], (err) => {
    if (err) return res.status(500).json({ error: err });
    res.json({ message: 'Data patrol time berhasil dihapus (soft delete).' });
  });
});

module.exports = router;
