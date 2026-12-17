const express = require('express');
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 1. Connect to SQLite database in the same folder
const dbPath = path.join(__dirname, 'ironlog.db');
const isFirstRun = !fs.existsSync(dbPath);
const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// 2. Auto-load WorkoutSchema.sql and WorkoutData.sql on first startup
if (isFirstRun) {
  console.log('Initializing ironlog.db from WorkoutSchema.sql and WorkoutData.sql...');
  const schemaSql = fs.readFileSync(path.join(__dirname, 'WorkoutSchema.sql'), 'utf8');
  const dataSql = fs.readFileSync(path.join(__dirname, 'WorkoutData.sql'), 'utf8');
  db.exec(schemaSql);
  db.exec(dataSql);
  console.log('Database initialized successfully!');
}

// ============================================================================
// STUDENT A ENDPOINTS (Cocoloș David-Ștefan)
// ============================================================================

// Page 1A: Get all muscle groups (for dropdowns and filters)
app.get('/api/muscle-groups', (req, res) => {
  const rows = db.prepare('SELECT * FROM muscle_groups ORDER BY name').all();
  res.json(rows);
});

// Page 1A: Exercise Library & Muscle Group Explorer (with search & filters)
app.get('/api/exercises', (req, res) => {
  const { search = '', muscle_id = '', equipment = '' } = req.query;
  let query = `
    SELECT e.exercise_id, e.name, e.equipment, e.difficulty, e.is_compound, e.execution_tip,
           m.muscle_id, m.name AS muscle_name, m.body_region, m.recovery_hours
    FROM exercises e
    JOIN muscle_groups m ON e.muscle_id = m.muscle_id
    WHERE e.name LIKE ?
  `;
  const params = [`%${search}%`];

  if (muscle_id) {
    query += ' AND e.muscle_id = ?';
    params.push(muscle_id);
  }
  if (equipment) {
    query += ' AND e.equipment = ?';
    params.push(equipment);
  }

  query += ' ORDER BY m.name, e.name';
  res.json(db.prepare(query).all(...params));
});

// Page 2A: Add New Exercise Form (resolves muscle_id FK)
app.post('/api/exercises', (req, res) => {
  const { name, muscle_id, equipment, difficulty, is_compound, execution_tip } = req.body;
  if (!name || !muscle_id || !equipment || !difficulty || !execution_tip) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  try {
    const nextIdRow = db.prepare('SELECT COALESCE(MAX(exercise_id), 0) + 1 AS next_id FROM exercises').get();
    const stmt = db.prepare(`
      INSERT INTO exercises (exercise_id, name, muscle_id, equipment, difficulty, is_compound, execution_tip)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    stmt.run(nextIdRow.next_id, name.trim(), Number(muscle_id), equipment, difficulty, is_compound ? 1 : 0, execution_tip.trim());
    res.status(201).json({ message: 'Exercise added!', exercise_id: nextIdRow.next_id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ============================================================================
// STUDENT B ENDPOINTS (Mathias Milotin)
// ============================================================================

// Page 1B: View all workouts with their logged exercises (Master-Detail)
app.get('/api/workouts', (req, res) => {
  const workouts = db.prepare('SELECT * FROM workouts ORDER BY workout_date DESC, workout_id DESC').all();
  const detailsStmt = db.prepare(`
    SELECT we.workout_id, we.exercise_id, we.sets, we.reps, we.weight_kg,
           e.name AS exercise_name, e.equipment, m.name AS muscle_name
    FROM workout_exercises we
    JOIN exercises e ON we.exercise_id = e.exercise_id
    JOIN muscle_groups m ON e.muscle_id = m.muscle_id
    WHERE we.workout_id = ?
  `);

  const result = workouts.map(w => ({
    ...w,
    exercises: detailsStmt.all(w.workout_id)
  }));
  res.json(result);
});

// Page 1B: Create a new Workout Session
app.post('/api/workouts', (req, res) => {
  const { title, workout_date, duration_min } = req.body;
  if (!title || !workout_date || !duration_min) {
    return res.status(400).json({ error: 'Title, date, and duration are required.' });
  }

  try {
    const nextIdRow = db.prepare('SELECT COALESCE(MAX(workout_id), 0) + 1 AS next_id FROM workouts').get();
    db.prepare('INSERT INTO workouts (workout_id, title, workout_date, duration_min) VALUES (?, ?, ?, ?)')
      .run(nextIdRow.next_id, title.trim(), workout_date, Number(duration_min));
    res.status(201).json({ message: 'Workout created!', workout_id: nextIdRow.next_id });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Page 1B: Log an Exercise into a Workout (M:N Composite Primary Key)
app.post('/api/workout-exercises', (req, res) => {
  const { workout_id, exercise_id, sets, reps, weight_kg } = req.body;
  if (!workout_id || !exercise_id || !sets || !reps || weight_kg === undefined) {
    return res.status(400).json({ error: 'All fields are required.' });
  }

  try {
    db.prepare(`
      INSERT INTO workout_exercises (workout_id, exercise_id, sets, reps, weight_kg)
      VALUES (?, ?, ?, ?, ?)
    `).run(Number(workout_id), Number(exercise_id), Number(sets), Number(reps), Number(weight_kg));
    res.status(201).json({ message: 'Exercise logged to workout!' });
  } catch (err) {
    res.status(400).json({ error: 'Duplicate exercise in this workout or invalid values: ' + err.message });
  }
});

// Page 2B: Training Volume & Muscle Group Analytics (SQL Aggregation Report)
app.get('/api/analytics', (req, res) => {
  const byMuscle = db.prepare(`
    SELECT m.name AS muscle_name,
           m.body_region,
           COUNT(DISTINCT we.workout_id) AS workouts_trained,
           COALESCE(SUM(we.sets), 0) AS total_sets,
           COALESCE(SUM(we.sets * we.reps), 0) AS total_reps,
           COALESCE(SUM(we.sets * we.reps * we.weight_kg), 0) AS total_volume_kg
    FROM muscle_groups m
    LEFT JOIN exercises e ON m.muscle_id = e.muscle_id
    LEFT JOIN workout_exercises we ON e.exercise_id = we.exercise_id
    GROUP BY m.muscle_id, m.name, m.body_region
    ORDER BY total_volume_kg DESC
  `).all();

  const byWorkout = db.prepare(`
    SELECT w.workout_id, w.title, w.workout_date, w.duration_min,
           COUNT(we.exercise_id) AS exercise_count,
           COALESCE(SUM(we.sets), 0) AS total_sets,
           COALESCE(SUM(we.sets * we.reps * we.weight_kg), 0) AS total_volume_kg
    FROM workouts w
    LEFT JOIN workout_exercises we ON w.workout_id = we.workout_id
    GROUP BY w.workout_id, w.title, w.workout_date, w.duration_min
    ORDER BY w.workout_date DESC
  `).all();

  res.json({ byMuscle, byWorkout });
});

app.listen(PORT, () => {
  console.log(`IronLog running at http://localhost:${PORT}`);
});