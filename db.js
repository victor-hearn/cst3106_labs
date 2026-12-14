const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
const port = 3000;

const path = require('path');

const pool = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'january', // temp password for github upload, remember to change during lab demo
    database: 'hospital_triage'
});

app.use(express.json()); // lets req.body be read as json
app.use(express.static(path.join(__dirname, 'public')));

function normalizeIdentifier(identifier) {
    const trimmed = identifier.trim();
    if (trimmed.includes('@')) {
        return trimmed.toLowerCase();
    }
    return trimmed.replace(/\D/g, '');
}

app.get('/patients', async (req, res) => {
    try {
        const data = await pool.query('SELECT * FROM PATIENTS'); // returns an array with the rows and metadata about the fields: [rows, metadata]
        res.json(data[0]); // data[0] is just the rows returned without any of the field metadata
    } catch (err) {
        console.error('Database error', err.stack);
        res.status(500).send('Server error');
    }
});

app.post('/login', async (req, res) => {
    data = req.body;
    console.log(data);
    try {
        const [rows] = await pool.query(
            'SELECT u.user_id, u.name, u.user_type, s.pass, s.is_admin FROM USERS u LEFT JOIN STAFF s ON s.user_id = u.user_id WHERE u.name = ? AND u.identifier = ? AND u.user_type = ?',
            [data.name.trim(), normalizeIdentifier(data.identifier), data.password ? 'STAFF' : 'PATIENT']
        );
        
        const failed = () => res.status(401).json({ error: 'No match found. Check your name and identifier.' });

        if (rows.length === 0) {
            return failed();
        }
        const user = rows[0];

        if (user.user_type === 'STAFF') {
            const passwordMatches = await compare(password, user.pass);
            if (data.password !== user.pass) {
                return failed();
            }
        }
        
        const result = {
            user_id: user.user_id,
            name: user.name,
            user_type: user.user_type,
            is_admin: Boolean(user.is_admin)
        };

        if (user.user_type === 'PATIENT') {
            // patient info (PATIENTS row)
            const [patientRows] = await pool.query(
                'SELECT card_number, gender, date_of_birth FROM PATIENTS WHERE user_id = ?',
                [user.user_id]
            );
            result.patient = patientRows[0] || null;

            // most recent visit that isn't treated yet, with priority, room and doctor info joined in
            const [visitRows] = await pool.query(
                `SELECT v.visit_id, v.medical_issue, v.arrival_time, v.status, v.priority_id,
                        p.description AS priority, p.approximate_time,
                        v.room_id, d.doctor_id, d.name AS doctor_name, d.specialty
                 FROM VISITS v
                 LEFT JOIN PRIORITIES p ON p.priority_id = v.priority_id
                 LEFT JOIN DOCTORS d ON d.doctor_id = v.doctor_id
                 WHERE v.patient_id = ? AND v.status <> 'TREATED'
                 ORDER BY v.arrival_time DESC
                 LIMIT 1`,
                [user.user_id]
            );
            result.visit = visitRows[0] || null; // null means no active visit

            // queue position = waiting patients ahead (higher priority, or same priority and earlier arrival) + 1
            if (result.visit && result.visit.status === 'WAITING' && result.visit.priority_id !== null) {
                const [positionRows] = await pool.query(
                    `SELECT COUNT(*) + 1 AS position
                     FROM VISITS
                     WHERE status = 'WAITING'
                       AND (priority_id < ? OR (priority_id = ? AND arrival_time < ?))`,
                    [result.visit.priority_id, result.visit.priority_id, result.visit.arrival_time]
                );
                result.visit.position = positionRows[0].position;
            } else if (result.visit) {
                result.visit.position = null; // already in treatment, or not triaged yet
            }
        }

        res.json(result);
    } catch (err) {
        console.error('Database error', err.stack);
        res.status(500).send('Server error');
    }
});

app.listen(port, () => console.log(`Server running on port ${port}`));