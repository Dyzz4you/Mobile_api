const express = require('express');
const router = express.Router();
const connection = require('../config/db');

// ⭐ GET user by USERNAME untuk login
router.get('/by-username/:username', (req, res) => {
  const username = req.params.username;

  console.log("Username dari FE:", username);

  const sql = `
    SELECT * FROM users 
    WHERE username = ? AND deleted_at IS NULL
  `;

  connection.query(sql, [username], (err, results) => {   // ✅ benar
    console.log("Query result:", results);

    if (err) return res.status(500).json({ error: err });

    if (results.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json(results[0]);
  });
});


// 🟢 CREATE User
router.post('/', function (req, res) {
  const { username, password, email, company_id, factory_id } = req.body;

  const sql = `
    INSERT INTO users (username, password, email, company_id, factory_id, is_active)
    VALUES (?, ?, ?, ?, ?, 'Y')
  `;

  connection.query(sql, [username, password, email, company_id, factory_id], function (err, result) {
    if (err) {
      return res.status(500).json({
        status: false,
        message: 'Gagal menambah user',
        error: err
      });
    } else {
      return res.status(201).json({
        status: true,
        message: 'User berhasil ditambahkan',
        data: { id: result.insertId, username, email }
      });
    }
  });
});

// 🔵 READ Semua User
router.get('/', function (req, res) {
  connection.query('SELECT * FROM users ORDER BY id DESC', function (err, rows) {
    if (err) {
      return res.status(500).json({
        status: false,
        message: 'Internal Server Error'
      });
    } else {
      return res.status(200).json({
        status: true,
        message: 'Daftar Users',
        data: rows
      });
    }
  });
});

// 🟡 READ User by ID
router.get('/:id', function (req, res) {
  const id = req.params.id;
  connection.query('SELECT * FROM users WHERE id = ?', [id], function (err, rows) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Error', error: err });
    }
    if (rows.length === 0) {
      return res.status(404).json({ status: false, message: 'User tidak ditemukan' });
    }
    return res.status(200).json({ status: true, data: rows[0] });
  });
});

// ✏️ UPDATE User
router.put('/:id', function (req, res) {
  const id = req.params.id;
  const { username, email, is_active, password } = req.body;

  let sql = '';
  let params = [];

  if (password && password.trim() !== '') {
    // Jika password diisi → update semua termasuk password
    sql = `
      UPDATE users 
      SET username=?, email=?, is_active=?, password=?
      WHERE id=?
    `;
    params = [username, email, is_active, password, id];
  } else {
    // Jika password tidak diisi → update tanpa password
    sql = `
      UPDATE users 
      SET username=?, email=?, is_active=?
      WHERE id=?
    `;
    params = [username, email, is_active, id];
  }

  connection.query(sql, params, function (err, result) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Gagal update user', error: err });
    }
    return res.status(200).json({ status: true, message: 'User berhasil diperbarui' });
  });
});

// ❌ DELETE User
router.delete('/:id', function (req, res) {
  const id = req.params.id;
  connection.query('DELETE FROM users WHERE id=?', [id], function (err, result) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Gagal menghapus user', error: err });
    }
    return res.status(200).json({ status: true, message: 'User berhasil dihapus' });
  });
});

module.exports = router;
