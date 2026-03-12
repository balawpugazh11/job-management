require('dotenv').config();
const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your_fallback_super_secret_jwt_key_here';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// -----------------------------------------------------------------------------
// Database Connection Setup
// -----------------------------------------------------------------------------

const dbPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '12345678',
    database: process.env.DB_NAME || 'careerpath',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// -----------------------------------------------------------------------------
// Authentication & Middleware
// -----------------------------------------------------------------------------

// POST /api/login - Authenticate recruiter
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            return res.status(400).json({ error: 'Username and password are required' });
        }

        const [rows] = await dbPool.query('SELECT * FROM recruiters WHERE username = ?', [username]);
        const user = rows[0];

        if (!user) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password_hash);
        
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid username or password' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({ message: 'Login successful', token, username: user.username });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Internal server error during login' });
    }
});

// Middleware to protect routes with JWT
// NOTE: Auth is temporarily disabled for recruiter actions to simplify local usage.
// In a real deployment, re-enable JWT verification here.
const authenticateToken = (req, res, next) => {
    next();
};

// -----------------------------------------------------------------------------
// API Routes
// -----------------------------------------------------------------------------

// Get all jobs
app.get('/api/jobs', async (req, res) => {
    try {
        const [rows] = await dbPool.query('SELECT * FROM jobs ORDER BY id DESC'); // Ensure descending order for new jobs
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error fetching jobs' });
    }
});

// Get single job details
app.get('/api/jobs/:id', async (req, res) => {
    try {
        await dbPool.query('UPDATE jobs SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ?', [req.params.id]);
        
        const [rows] = await dbPool.query('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error fetching job' });
    }
});

// Apply to a job
app.post('/api/jobs/:id/apply', async (req, res) => {
    try {
        const [result] = await dbPool.query('UPDATE jobs SET application_count = COALESCE(application_count, 0) + 1 WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        const [rows] = await dbPool.query('SELECT apply_url FROM jobs WHERE id = ?', [req.params.id]);
        const applyUrl = rows[0]?.apply_url;
        res.json({ message: 'Application process started', apply_url: applyUrl || 'https://example.com/apply' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error applying to job' });
    }
});

// Create a new job (Protected)
app.post('/api/jobs', authenticateToken, async (req, res) => {
    try {
        const { role_name, title, company, location, salary, job_type, description, status, apply_url, logo_url } = req.body;
        
        if (!title || !company || !location) {
            return res.status(400).json({ error: 'Title, company, and location are required' });
        }

        const [result] = await dbPool.query(
            'INSERT INTO jobs (role_name, title, company, location, salary, job_type, description, status, apply_url, logo_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [role_name || '', title, company, location, salary || '', job_type || '', description || '', status || 'APPROVED', apply_url || '', logo_url || '']
        );
        
        const [newJob] = await dbPool.query('SELECT * FROM jobs WHERE id = ?', [result.insertId]);
        res.status(201).json(newJob[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error creating job' });
    }
});

// Update an existing job (Protected)
app.put('/api/jobs/:id', authenticateToken, async (req, res) => {
    try {
        const { role_name, title, company, location, salary, job_type, description, status, apply_url, logo_url } = req.body;
        
        if (!title || !company || !location) {
            return res.status(400).json({ error: 'Title, company, and location are required' });
        }

        const [result] = await dbPool.query(
            'UPDATE jobs SET role_name=?, title=?, company=?, location=?, salary=?, job_type=?, description=?, status=?, apply_url=?, logo_url=? WHERE id=?',
            [role_name || '', title, company, location, salary || '', job_type || '', description || '', status || 'APPROVED', apply_url || '', logo_url || '', req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        
        const [updatedJob] = await dbPool.query('SELECT * FROM jobs WHERE id = ?', [req.params.id]);
        res.json(updatedJob[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error updating job' });
    }
});

// Delete a job (Protected)
app.delete('/api/jobs/:id', authenticateToken, async (req, res) => {
    try {
        const [result] = await dbPool.query('DELETE FROM jobs WHERE id = ?', [req.params.id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Job not found' });
        }
        
        res.json({ message: 'Job deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error deleting job' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Frontend is being served statically from /frontend folder`);
});
