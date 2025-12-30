const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// Serve static files (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, 'public')));

// 1. Get All Courses
app.get('/api/courses', (req, res) => {
    db.all("SELECT * FROM courses ORDER BY course_code ASC", [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ message: "success", data: rows });
    });
});

// 2. Allocate Course
app.post('/api/allocate', (req, res) => {
    const { student_name, college_name, roll_number, course_id } = req.body;

    // Validation
    if (!student_name || !college_name || !roll_number || !course_id) {
        return res.status(400).json({ error: "All fields are required." });
    }

    // Check Duplicate Roll Number
    db.get("SELECT * FROM allocations WHERE roll_number = ?", [roll_number], (err, row) => {
        if (row) return res.status(400).json({ error: `Roll Number ${roll_number} is already registered!` });

        // Check Seat Availability
        db.get("SELECT seats FROM courses WHERE id = ?", [course_id], (err, row) => {
            if (!row || row.seats <= 0) return res.status(400).json({ error: "Course is full or invalid." });

            // Book Seat
            db.serialize(() => {
                db.run("UPDATE courses SET seats = seats - 1 WHERE id = ?", [course_id]);
                const stmt = db.prepare("INSERT INTO allocations (student_name, college_name, roll_number, course_id) VALUES (?, ?, ?, ?)");
                stmt.run(student_name, college_name, roll_number, course_id, function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ message: "Allocation successful" });
                });
                stmt.finalize();
            });
        });
    });
});

// 3. Admin View (List of Students)
app.get('/api/allocations', (req, res) => {
    const sql = `
        SELECT allocations.roll_number, allocations.student_name, allocations.college_name, courses.course_code, courses.name as course_name 
        FROM allocations 
        JOIN courses ON allocations.course_id = courses.id
        ORDER BY allocations.roll_number ASC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(400).json({ error: err.message });
        res.json({ data: rows });
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});