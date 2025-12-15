const express = require('express');
const cors = require('cors');
const db = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json({limit : '10mb'}));
app.use(express.urlencoded({ limit : '10mb',extended: true }));

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/checkpoint', require('./routes/checkpoint'));
app.use('/api/patrol_time', require('./routes/patrolTime'));
app.use('/api/routes', require('./routes/routes'));
app.use('/api/factories', require('./routes/factories'));
app.use('/api/companies', require('./routes/companies'));

// Tes koneksi database (callback style)
db.query('SELECT 1', (err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Database connected & query test success');
  }
});

// Jalankan server
const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
// app.listen(PORT, '0.0.0.0', () => 
//   console.log(`Server running on http://0.0.0.0:${PORT}`)
// );
