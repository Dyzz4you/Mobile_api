const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
require('dotenv').config();
const express = require('express');
const router = express.Router();
const connection = require('../config/db');


// ======================================================
// 🔵 GET USER BY USERNAME (LOGIN & PROFILE)
//     Sudah JOIN companies + factories
// ======================================================
router.get('/by-username/:username', (req, res) => {
  const username = req.params.username;

  const sql = `
    SELECT 
      u.*,
      c.name AS company_name,
      f.name AS factory_name
    FROM users u
    LEFT JOIN companies c ON u.company_id = c.id
    LEFT JOIN factories f ON u.factory_id = f.id
    WHERE u.username = ? AND u.deleted_at IS NULL
  `;

  connection.query(sql, [username], (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });

    if (results.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json(results[0]);
  });
});


// ======================================================
// 🟢 CREATE USER
// ======================================================
router.post('/', function (req, res) {
  const { username, password, email, company_id, factory_id, role, is_active } = req.body;

  const sql = `
    INSERT INTO users 
      (username, password, email, company_id, factory_id, role, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  connection.query(sql, [username, password, email, company_id, factory_id, role || 'user', is_active || 'Y'], function (err, result) {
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
        data: { id: result.insertId, username, email, role, is_active }
      });
    }
  });
});


// ======================================================
// 🔵 GET ALL USERS
// ======================================================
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


// ======================================================
// 🔵 GET USER BY ID
// ======================================================
router.get('/:id', function (req, res) {
  const id = req.params.id;

  const sql = `
    SELECT 
      u.*,
      c.name AS company_name,
      f.name AS factory_name
    FROM users u
    LEFT JOIN companies c ON u.company_id = c.id
    LEFT JOIN factories f ON u.factory_id = f.id
    WHERE u.id = ?
  `;

  connection.query(sql, [id], function (err, rows) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Error', error: err });
    }
    if (rows.length === 0) {
      return res.status(404).json({ status: false, message: 'User tidak ditemukan' });
    }
    return res.status(200).json({ status: true, data: rows[0] });
  });
});


// ======================================================
// ✏️ UPDATE USER
//    – Jika password diisi → ganti password
//    – Jika tidak → update tanpa password
// ======================================================
router.put('/:id', function (req, res) {
  const id = req.params.id;
  const { username, email, is_active, role, password } = req.body;

  let sql = '';
  let params = [];

  if (password && password.trim() !== '') {
    sql = `
      UPDATE users 
      SET username=?, email=?, is_active=?, role=?, password=?
      WHERE id=?
    `;
    params = [username, email, is_active, role, password, id];
  } else {
    sql = `
      UPDATE users 
      SET username=?, email=?, is_active=?, role=?
      WHERE id=?
    `;
    params = [username, email, is_active, role, id];
  }

  connection.query(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Gagal update user', error: err });
    }
    return res.status(200).json({ status: true, message: 'User berhasil diperbarui' });
  });
});


// ======================================================
// ❌ DELETE USER
// ======================================================
router.delete('/:id', function (req, res) {
  const id = req.params.id;

  connection.query('DELETE FROM users WHERE id=?', [id], function (err) {
    if (err) {
      return res.status(500).json({ status: false, message: 'Gagal menghapus user', error: err });
    }
    return res.status(200).json({ status: true, message: 'User berhasil dihapus' });
  });
});


module.exports = router;
