// backend/init_auth.js
// Initialize auth script for creating Recruiter login table
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function initializeDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '12345678'
        });

        // Use the existing careerpath database
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'careerpath'}\``);
        await connection.query(`USE \`${process.env.DB_NAME || 'careerpath'}\``);

        // Create the recruiters table
        await connection.query(`
            CREATE TABLE IF NOT EXISTS recruiters (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Checked/created 'recruiters' table successfully.");

        // Check if an admin user already exists
        const [rows] = await connection.query('SELECT id FROM recruiters WHERE username = ?', ['admin']);
        
        if (rows.length === 0) {
            // Hash password and insert the default admin user
            console.log("No default admin user found. Creating one...");
            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash('admin123', saltRounds);
            
            await connection.query(
                'INSERT INTO recruiters (username, password_hash) VALUES (?, ?)',
                ['admin', hashedPassword]
            );
            console.log("Default user created! Username: admin, Password: admin123");
        } else {
            console.log("Admin user already exists. Skipping creation.");
        }

        await connection.end();
        console.log("Database authentication initialization sequence completed.");
        process.exit(0);
    } catch (error) {
        console.error("Failed to initialize database auth schema:", error);
        process.exit(1);
    }
}

initializeDatabase();
