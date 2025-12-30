const sqlite3 = require('sqlite3').verbose();
const dbName = 'course_system.db';

const db = new sqlite3.Database(dbName, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run('PRAGMA foreign_keys = ON');

        // 1. Create Courses Table
        db.run(`CREATE TABLE IF NOT EXISTS courses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            course_code TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            instructor TEXT NOT NULL,
            seats INTEGER NOT NULL
        )`, () => {
            // 2. Seed Data (Add Courses if table is empty)
            db.get("SELECT count(*) as count FROM courses", (err, row) => {
                if (row.count === 0) {
                    const stmt = db.prepare("INSERT INTO courses (course_code, name, instructor, seats) VALUES (?, ?, ?, ?)");
                    
                    console.log("Seeding courses...");
                    
                    // --- MCA Courses ---
                    stmt.run("MCA101", "Full Stack Web Development", "Prof. Smith", 60);
                    stmt.run("MCA102", "Data Science & AI", "Dr. Johnson", 45);
                    stmt.run("MCA103", "Cloud Computing", "Prof. Williams", 50);

                    // --- MBA Courses (Added as requested) ---
                    stmt.run("MBA101", "Digital Marketing Strategy", "Prof. Robert Brown", 50);
                    stmt.run("MBA102", "Corporate Finance", "Dr. Emily Davis", 40);
                    stmt.run("MBA103", "Human Resource Management", "Dr. Alice Wilson", 45);
                    stmt.run("MBA104", "Business Analytics", "Prof. Michael Clark", 30);
                    
                    stmt.finalize();
                    console.log("Database seeded with MCA & MBA courses.");
                }
            });
        });

        // 3. Create Allocations Table
        db.run(`CREATE TABLE IF NOT EXISTS allocations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            college_name TEXT NOT NULL,
            roll_number TEXT NOT NULL UNIQUE, 
            course_id INTEGER,
            FOREIGN KEY (course_id) REFERENCES courses(id)
        )`);
    }
});

module.exports = db;