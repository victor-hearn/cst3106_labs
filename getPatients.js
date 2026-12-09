const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = 3000;

const pool = mysql.createPool({
  host: 'localhost',
  port: 3306,
  user: 'root',
  password: 'temp', // temp password for github upload, remember to change during lab demo
  database: 'hospital_triage'
});

app.get('/patients', async (req, res) => {
  try {
    const data = await pool.query('SELECT * FROM PATIENTS'); // returns an array with the rows and metadata about the fields: [rows, metadata]
    res.json(data[0]); // data[0] is just the rows returned without any of the field metadata
  } catch (err) {
    console.error('Database error', err.stack);
    res.status(500).send('Server error');
  }
});

app.listen(port, () => console.log(`Server running on port ${port}`));