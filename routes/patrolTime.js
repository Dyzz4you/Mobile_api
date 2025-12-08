const express = require('express');
const router = express.Router();
const db = require('../config/db');

// ======================================================
// GET: Semua riwayat patroli
// ======================================================
router.get('/', (req, res) => {
  const sql = `
    SELECT 
      p.*, 
      c.name,
      c.code,
      u.username AS user_name
    FROM patrol_time p
    LEFT JOIN checkpoints c ON p.checkpoint_id = c.id
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.deleted_at IS NULL
    ORDER BY p.patrol_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(results);
  });
});

// ======================================================
// GET: Riwayat patroli berdasarkan user_id
// ======================================================
router.get('/user_id/:user_id', (req, res) => {
  const { user_id } = req.params;

  const sql = `
    SELECT 
      p.*, 
      c.name,
      c.code,
      u.username AS user_name
    FROM patrol_time p
    LEFT JOIN checkpoints c ON p.checkpoint_id = c.id
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.user_id = ? AND p.deleted_at IS NULL
    ORDER BY p.patrol_at DESC
  `;

  db.query(sql, [user_id], (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(results);
  });
});

// ======================================================
// GET: Detail patroli berdasarkan ID
// ======================================================
router.get('/:id', (req, res) => {
  const { id } = req.params;

  const sql = `
    SELECT 
      p.*, 
      c.name,
      c.code,
      u.username AS user_name
    FROM patrol_time p
    LEFT JOIN checkpoints c ON p.checkpoint_id = c.id
    LEFT JOIN users u ON p.user_id = u.id
    WHERE p.id = ? AND p.deleted_at IS NULL
  `;

  db.query(sql, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });

    if (results.length === 0)
      return res.status(404).json({ message: 'Data patrol tidak ditemukan.' });

    res.json(results[0]);
  });
});

// ======================================================
// POST: Tambah riwayat patroli
// ======================================================
router.post('/', (req, res) => {
  const { user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by } = req.body;

  if (!user_id || !checkpoint_id || !patrol_at)
    return res.status(400).json({ message: "Data wajib belum lengkap." });

  const sql = `
    INSERT INTO patrol_time 
      (user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
  `;

  db.query(
    sql,
    [user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, created_by],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });

      res.json({
        message: 'Data patrol berhasil ditambahkan.',
        id: result.insertId
      });
    }
  );
});

// ======================================================
// PUT: Update data patroli
// ======================================================
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, updated_by } = req.body;

  const sql = `
    UPDATE patrol_time
    SET 
      user_id = ?, checkpoint_id = ?, patrol_at = ?, 
      photo = ?, note = ?, latitude = ?, longitude = ?, 
      updated_by = ?, updated_at = NOW()
    WHERE id = ? AND deleted_at IS NULL
  `;

  db.query(
    sql,
    [user_id, checkpoint_id, patrol_at, photo, note, latitude, longitude, updated_by, id],
    (err) => {
      if (err) return res.status(500).json({ error: err.sqlMessage });
      res.json({ message: 'Data patrol berhasil diperbarui.' });
    }
  );
});

// ======================================================
// DELETE: Soft delete
// ======================================================
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const deleted_by = req.body?.deleted_by || null;

  const sql = `
    UPDATE patrol_time
    SET deleted_by = ?, deleted_at = NOW()
    WHERE id = ?
  `;

  db.query(sql, [deleted_by, id], (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: 'Data patrol berhasil dihapus (soft delete).' });
  });
});

module.exports = router;
