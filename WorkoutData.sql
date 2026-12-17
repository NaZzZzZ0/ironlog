-- ============================================================================
-- IronLog - Gym Workout & Strength Training Progress Tracker
-- Initial Seed Data (DML)
-- Course: Databases (2nd Year CTI-EN, AC, UPT) - Project A (Task 3B)
-- ============================================================================

-- 1. Insert Muscle Groups (8 major groups)
INSERT INTO muscle_groups (muscle_id, name, body_region, recovery_hours) VALUES
(1, 'Chest',      'Upper', 48),
(2, 'Back',       'Upper', 48),
(3, 'Shoulders',  'Upper', 48),
(4, 'Biceps',     'Upper', 36),
(5, 'Triceps',    'Upper', 36),
(6, 'Quadriceps', 'Lower', 72),
(7, 'Hamstrings', 'Lower', 72),
(8, 'Calves',     'Lower', 24),
(9, 'Test de muschi' 'testare', 10);

-- 2. Insert Exercises (16 exercises across muscle groups and equipment types)
INSERT INTO exercises (exercise_id, name, muscle_id, equipment, difficulty, is_compound, execution_tip) VALUES
(1,  'Incline Smith Machine Press', 1, 'Machine',    'Intermediate', TRUE,  'Set bench to 30 degrees, retract scapulae, and lower bar to upper chest with control'),
(2,  'Flat Dumbbell Bench Press',   1, 'Dumbbell',   'Intermediate', TRUE,  'Keep wrists neutral and press dumbbells in a slight arc without clanking at the top'),
(3,  'Cable Chest Fly',             1, 'Cable',      'Beginner',     FALSE, 'Maintain a slight elbow bend and squeeze pecs together at peak contraction'),
(4,  'Lat Pulldown',                2, 'Cable',      'Beginner',     TRUE,  'Drive elbows down toward hips and avoid leaning excessively backward'),
(5,  'Chest-Supported T-Bar Row',   2, 'Machine',    'Intermediate', TRUE,  'Keep chest pressed firmly against the pad and pull through the elbows'),
(6,  'Barbell Deadlift',            2, 'Barbell',    'Advanced',     TRUE,  'Brace core hard, keep bar close to shins, and drive through the floor'),
(7,  'Seated Dumbbell Shoulder Press', 3, 'Dumbbell', 'Intermediate', TRUE,  'Keep core tight and press overhead without excessive lower-back arch'),
(8,  'Cable Lateral Raise',         3, 'Cable',      'Beginner',     FALSE, 'Lead with the elbows and raise arm to shoulder height with a 1-second pause'),
(9,  'Incline Dumbbell Curl',       4, 'Dumbbell',   'Intermediate', FALSE, 'Keep upper arms perpendicular to the floor to maximize long-head stretch'),
(10, 'EZ-Bar Preacher Curl',        4, 'Barbell',    'Beginner',     FALSE, 'Control the eccentric phase and avoid locking out elbows completely at the bottom'),
(11, 'Cable Rope Tricep Pushdown',  5, 'Cable',      'Beginner',     FALSE, 'Pin elbows to sides and spread the rope apart at full extension'),
(12, 'Overhead Dumbbell Extension', 5, 'Dumbbell',   'Intermediate', FALSE, 'Keep elbows pointed forward and lower weight behind head for full stretch'),
(13, 'Barbell Back Squat',          6, 'Barbell',    'Advanced',     TRUE,  'Brace core, break at hips and knees simultaneously, and hit parallel depth'),
(14, 'Leg Extension',               6, 'Machine',    'Beginner',     FALSE, 'Pause briefly at full knee extension and lower the stack smoothly'),
(15, 'Romanian Deadlift (RDL)',     7, 'Barbell',    'Intermediate', TRUE,  'Push hips straight back with soft knees until a deep hamstring stretch is felt'),
(16, 'Standing Calf Raise',         8, 'Machine',    'Beginner',     FALSE, 'Pause 2 seconds at the bottom stretch to eliminate Achilles bounce');

-- 3. Insert Workouts (6 training sessions across Push / Pull / Legs)
INSERT INTO workouts (workout_id, title, workout_date, duration_min) VALUES
(1, 'Push A - Chest & Shoulders Focus', '2026-11-16', 75),
(2, 'Pull A - Back Width & Biceps',     '2026-11-18', 70),
(3, 'Legs A - Quad & Calf Strength',    '2026-11-20', 80),
(4, 'Push B - Heavy Press & Triceps',   '2026-11-23', 72),
(5, 'Pull B - Posterior Chain & Rows',  '2026-11-25', 68),
(6, 'Legs B - Hamstring & Squat Volume','2026-11-27', 78);

-- 4. Insert Workout Exercises (24 logged exercise entries with sets, reps, and working weight)
INSERT INTO workout_exercises (workout_id, exercise_id, sets, reps, weight_kg) VALUES
-- Workout 1: Push A
(1, 1,  4, 8,  85.00),
(1, 2,  3, 10, 32.50),
(1, 7,  3, 10, 24.00),
(1, 8,  4, 15, 10.00),
(1, 11, 3, 12, 27.50),

-- Workout 2: Pull A
(2, 4,  4, 10, 70.00),
(2, 5,  4, 10, 60.00),
(2, 9,  3, 12, 14.00),
(2, 10, 3, 10, 30.00),

-- Workout 3: Legs A
(3, 13, 4, 6,  130.00),
(3, 14, 3, 12, 65.00),
(3, 15, 3, 10, 100.00),
(3, 16, 4, 15, 90.00),

-- Workout 4: Push B
(4, 1,  4, 6,  92.50),
(4, 3,  3, 15, 17.50),
(4, 8,  4, 15, 12.50),
(4, 12, 3, 12, 26.00),

-- Workout 5: Pull B
(5, 6,  3, 5,  150.00),
(5, 4,  3, 12, 72.50),
(5, 9,  3, 10, 16.00),

-- Workout 6: Legs B
(6, 15, 4, 8,  110.00),
(6, 13, 3, 8,  120.00),
(6, 14, 3, 15, 60.00),
(6, 16, 4, 12, 95.00);
