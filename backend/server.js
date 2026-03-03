const express = require('express');
const path = require('path');
const mysql = require('mysql2'); // Can be changed based on actual SQL db

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Frontend Files
app.use(express.static(path.join(__dirname, '../frontend')));

// -----------------------------------------------------------------------------
// Database Connection Setup
// -----------------------------------------------------------------------------

// Uncomment and configure with actual database credentials when ready
const dbConnection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password', // Adjust user/password as needed
    database: 'careerpath'
});

dbConnection.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err.stack);
        return;
    }
    console.log('Connected to SQL Database as ID ' + dbConnection.threadId);
});

// -----------------------------------------------------------------------------
// API Routes
// -----------------------------------------------------------------------------

// Get all jobs
app.get('/api/jobs', (req, res) => {
    const query = `
        SELECT j.*, r.name AS role_name 
        FROM jobs j 
        JOIN job_roles r ON j.job_role_id = r.id 
        WHERE j.status = 'APPROVED'
        ORDER BY j.created_at DESC
    `;
    dbConnection.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching jobs:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// Get single job details
app.get('/api/jobs/:id', (req, res) => {
    const jobId = req.params.id;
    
    // First increment the view count
    dbConnection.query('UPDATE jobs SET view_count = view_count + 1 WHERE id = ?', [jobId], (err) => {
        if (err) {
            console.error('Error updating view count:', err);
        }
        
        // Fetch the job details
        const query = `
            SELECT j.*, r.name AS role_name 
            FROM jobs j 
            JOIN job_roles r ON j.job_role_id = r.id 
            WHERE j.id = ?
        `;
        dbConnection.query(query, [jobId], (err, results) => {
            if (err) {
                console.error('Error fetching job details:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            if (results.length === 0) {
                return res.status(404).json({ error: 'Job not found' });
            }
            res.json(results[0]);
        });
    });
});

// Apply to a job
app.post('/api/jobs/:id/apply', (req, res) => {
    const jobId = req.params.id;
    
    // Update application count
    dbConnection.query('UPDATE jobs SET application_count = application_count + 1 WHERE id = ?', [jobId], (err) => {
        if (err) {
            console.error('Error updating application count:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        
        // Fetch the apply_url to return
        dbConnection.query('SELECT apply_url FROM jobs WHERE id = ?', [jobId], (err, results) => {
            if (err) {
                console.error('Error fetching apply_url:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            if (results.length === 0) {
                return res.status(404).json({ error: 'Job not found' });
            }
            
            res.json({ message: 'Application process started', apply_url: results[0].apply_url });
        });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Frontend is being served statically from /frontend folder`);
});
