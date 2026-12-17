-- ============================================================================
-- IronLog - Gym Workout & Strength Training Progress Tracker
-- Relational Database Schema (DDL)
-- Course: Databases (2nd Year CTI-EN, AC, UPT) - Project A (Task 3B)
-- ============================================================================

-- Drop tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS workout_exercises;
DROP TABLE IF EXISTS workouts;
DROP TABLE IF EXISTS exercises;
DROP TABLE IF EXISTS muscle_groups;

-- 1. Muscle Groups (Target muscle categorization)
CREATE TABLE muscle_groups (
    muscle_id      INT PRIMARY KEY,
    name           VARCHAR(80) NOT NULL UNIQUE,
    body_region    VARCHAR(20) NOT NULL CHECK (body_region IN ('Upper', 'Lower', 'Core')),
    recovery_hours INT NOT NULL CHECK (recovery_hours > 0)
);

-- 2. Exercises (7 columns - satisfies the > 6 columns requirement)
CREATE TABLE exercises (
    exercise_id   INT PRIMARY KEY,
    name          VARCHAR(120) NOT NULL UNIQUE,
    muscle_id     INT NOT NULL,
    equipment     VARCHAR(30) NOT NULL CHECK (equipment IN ('Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight')),
    difficulty    VARCHAR(20) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    is_compound   BOOLEAN NOT NULL DEFAULT FALSE,
    execution_tip VARCHAR(300) NOT NULL,
    CONSTRAINT fk_exercise_muscle FOREIGN KEY (muscle_id) REFERENCES muscle_groups(muscle_id)
);

-- 3. Workouts (Training sessions)
CREATE TABLE workouts (
    workout_id   INT PRIMARY KEY,
    title        VARCHAR(120) NOT NULL,
    workout_date DATE NOT NULL,
    duration_min INT NOT NULL CHECK (duration_min > 0)
);

-- 4. Workout Exercises (Many-to-Many junction table with Composite Primary Key)
CREATE TABLE workout_exercises (
    workout_id  INT NOT NULL,
    exercise_id INT NOT NULL,
    sets        INT NOT NULL CHECK (sets > 0),
    reps        INT NOT NULL CHECK (reps > 0),
    weight_kg   DECIMAL(6, 2) NOT NULL CHECK (weight_kg >= 0),
    PRIMARY KEY (workout_id, exercise_id),
    CONSTRAINT fk_we_workout  FOREIGN KEY (workout_id)  REFERENCES workouts(workout_id)   ON DELETE CASCADE,
    CONSTRAINT fk_we_exercise FOREIGN KEY (exercise_id) REFERENCES exercises(exercise_id) ON DELETE CASCADE
);
