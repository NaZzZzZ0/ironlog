// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// Load Muscle Groups into Filter & Add-Exercise Dropdowns
async function loadMuscleGroups() {
  const res = await fetch('/api/muscle-groups');
  const muscles = await res.json();

  const filterSelect = document.getElementById('filter-muscle');
  const formSelect = document.getElementById('ex-muscle');
  formSelect.innerHTML = '';

  muscles.forEach(m => {
    filterSelect.innerHTML += `<option value="${m.muscle_id}">${m.name}</option>`;
    formSelect.innerHTML += `<option value="${m.muscle_id}">${m.name} (${m.body_region})</option>`;
  });
}

// Page 1A: Load & Render Exercises
async function loadExercises() {
  const search = document.getElementById('filter-search').value;
  const muscle_id = document.getElementById('filter-muscle').value;
  const equipment = document.getElementById('filter-equipment').value;

  const params = new URLSearchParams({ search, muscle_id, equipment });
  const res = await fetch(`/api/exercises?${params}`);
  const exercises = await res.json();

  const tbody = document.getElementById('exercises-tbody');
  tbody.innerHTML = exercises.map(e => `
    <tr>
      <td>${e.exercise_id}</td>
      <td><strong>${e.name}</strong></td>
      <td><span class="badge">${e.muscle_name}</span></td>
      <td>${e.body_region} (${e.recovery_hours}h)</td>
      <td>${e.equipment}</td>
      <td>${e.difficulty}</td>
      <td>${e.is_compound ? 'Compound' : 'Isolation'}</td>
      <td>${e.execution_tip}</td>
    </tr>
  `).join('');

  // Also update exercise dropdown on Page 1B
  const logExSelect = document.getElementById('log-exercise');
  logExSelect.innerHTML = exercises.map(e =>
    `<option value="${e.exercise_id}">${e.name} (${e.muscle_name})</option>`
  ).join('');
}

['filter-search', 'filter-muscle', 'filter-equipment'].forEach(id => {
  document.getElementById(id).addEventListener('input', loadExercises);
});

// Page 2A: Submit New Exercise
document.getElementById('add-exercise-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('ex-feedback');

  const payload = {
    name: document.getElementById('ex-name').value,
    muscle_id: document.getElementById('ex-muscle').value,
    equipment: document.getElementById('ex-equipment').value,
    difficulty: document.getElementById('ex-difficulty').value,
    is_compound: document.getElementById('ex-compound').checked,
    execution_tip: document.getElementById('ex-tip').value
  };

  const res = await fetch('/api/exercises', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();

  if (res.ok) {
    feedback.style.color = '#22c55e';
    feedback.textContent = data.message;
    e.target.reset();
    loadExercises();
  } else {
    feedback.style.color = '#ef4444';
    feedback.textContent = data.error;
  }
});

// Page 1B: Load Workouts & Render Master-Detail Cards
async function loadWorkouts() {
  const res = await fetch('/api/workouts');
  const workouts = await res.json();

  const logWorkoutSelect = document.getElementById('log-workout');
  logWorkoutSelect.innerHTML = workouts.map(w =>
    `<option value="${w.workout_id}">${w.title} (${w.workout_date})</option>`
  ).join('');

  const list = document.getElementById('workouts-list');
  list.innerHTML = workouts.map(w => `
    <div class="workout-card">
      <h4>${w.title}</h4>
      <div class="workout-meta">Date: ${w.workout_date} • Duration: ${w.duration_min} min</div>
      <ul>
        ${w.exercises.length === 0 ? '<li>No exercises logged yet.</li>' : w.exercises.map(ex => `
          <li>
            <span><strong>${ex.exercise_name}</strong> (${ex.muscle_name})</span>
            <span>${ex.sets} × ${ex.reps} @ ${ex.weight_kg} kg</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `).join('');
}

// Page 1B: Create New Workout
document.getElementById('add-workout-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('wo-feedback');
  const payload = {
    title: document.getElementById('wo-title').value,
    workout_date: document.getElementById('wo-date').value,
    duration_min: document.getElementById('wo-duration').value
  };

  const res = await fetch('/api/workouts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();

  if (res.ok) {
    feedback.style.color = '#22c55e';
    feedback.textContent = data.message;
    e.target.reset();
    loadWorkouts();
    loadAnalytics();
  } else {
    feedback.style.color = '#ef4444';
    feedback.textContent = data.error;
  }
});

// Page 1B: Log Exercise to Workout (M:N)
document.getElementById('log-exercise-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('log-feedback');
  const payload = {
    workout_id: document.getElementById('log-workout').value,
    exercise_id: document.getElementById('log-exercise').value,
    sets: document.getElementById('log-sets').value,
    reps: document.getElementById('log-reps').value,
    weight_kg: document.getElementById('log-weight').value
  };

  const res = await fetch('/api/workout-exercises', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();

  if (res.ok) {
    feedback.style.color = '#22c55e';
    feedback.textContent = data.message;
    loadWorkouts();
    loadAnalytics();
  } else {
    feedback.style.color = '#ef4444';
    feedback.textContent = data.error;
  }
});

// Page 2B: Load SQL Aggregation Analytics
async function loadAnalytics() {
  const res = await fetch('/api/analytics');
  const { byMuscle, byWorkout } = await res.json();

  document.getElementById('analytics-muscle-tbody').innerHTML = byMuscle.map(m => `
    <tr>
      <td><strong>${m.muscle_name}</strong></td>
      <td>${m.body_region}</td>
      <td>${m.workouts_trained}</td>
      <td>${m.total_sets}</td>
      <td>${m.total_reps}</td>
      <td><strong>${Number(m.total_volume_kg).toLocaleString()} kg</strong></td>
    </tr>
  `).join('');

  document.getElementById('analytics-workout-tbody').innerHTML = byWorkout.map(w => `
    <tr>
      <td><strong>${w.title}</strong></td>
      <td>${w.workout_date}</td>
      <td>${w.duration_min} min</td>
      <td>${w.exercise_count}</td>
      <td>${w.total_sets}</td>
      <td><strong>${Number(w.total_volume_kg).toLocaleString()} kg</strong></td>
    </tr>
  `).join('');
}

// Initialize App
(async function init() {
  await loadMuscleGroups();
  await loadExercises();
  await loadWorkouts();
  await loadAnalytics();
})();