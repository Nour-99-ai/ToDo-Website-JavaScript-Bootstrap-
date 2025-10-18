// Get all main elements from the DOM
const addBtn = document.getElementById('addTaskBtn');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const alertBox = document.getElementById('alert');
const counter = document.querySelector('.task-counter');
const themeBtn = document.querySelector('.theme-toggle');
const filterBtns = document.querySelectorAll('.filter-btn');
const darkToggle = document.getElementById('darkToggle');

// Load saved tasks or set an empty array
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Load saved theme and dark mode preferences
if (localStorage.getItem('theme') === 'professional') document.body.classList.add('professional-theme');
if (localStorage.getItem('dark') === 'on') document.body.classList.add('dark-mode');

// Add task when button is clicked
addBtn.addEventListener('click', addTask);

// Add task when pressing Enter key
taskInput.addEventListener('keypress', e => { if (e.key === 'Enter') addTask(); });

// Function to add a new task
function addTask() {
  const text = taskInput.value.trim();
  if (!text) { alertBox.classList.remove('d-none'); return; }
  alertBox.classList.add('d-none');
  const task = { text, completed: false };
  tasks.push(task);
  localStorage.setItem('tasks', JSON.stringify(tasks));
  taskInput.value = '';
  taskInput.focus();
  renderFilteredTasks();
  updateCounter();
}

// Function to render a single task item
function renderTask(task) {
  const li = document.createElement('li');
  li.className = `list-group-item d-flex justify-content-between align-items-center ${task.completed ? 'completed' : ''}`;
  li.innerHTML = `
    <span>${task.text}</span>
    <div>
      <button class="btn btn-sm btn-success me-2 completeBtn"><i class="bi bi-check-circle"></i></button>
      <button class="btn btn-sm btn-danger deleteBtn"><i class="bi bi-trash"></i></button>
    </div>
  `;

  // Add smooth animation for adding
  li.classList.add('adding');
  setTimeout(() => li.classList.remove('adding'), 500);

  // Mark task as complete or undo
  li.querySelector('.completeBtn').addEventListener('click', () => {
    const idx = tasks.indexOf(task);
    tasks[idx].completed = !tasks[idx].completed;
    li.classList.add('completing');
    li.classList.toggle('completed');
    localStorage.setItem('tasks', JSON.stringify(tasks));
    setTimeout(() => li.classList.remove('completing'), 300);
    updateCounter();
  });

  // Delete task with animation
  li.querySelector('.deleteBtn').addEventListener('click', () => {
    li.classList.add('removing');
    li.addEventListener('animationend', () => {
      const idx = tasks.indexOf(task);
      tasks.splice(idx, 1);
      localStorage.setItem('tasks', JSON.stringify(tasks));
      renderFilteredTasks();
      updateCounter();
    }, { once: true });
  });

  // Append task to the list
  taskList.appendChild(li);
}

// Function to render tasks based on selected filter
function renderFilteredTasks() {
  taskList.innerHTML = '';
  let filtered = tasks;
  if (currentFilter === 'completed') filtered = tasks.filter(t => t.completed);
  if (currentFilter === 'pending') filtered = tasks.filter(t => !t.completed);

  // Show message if no tasks exist
  if (filtered.length === 0) {
    const li = document.createElement('li');
    li.className = 'list-group-item no-tasks';
    li.textContent = 'No tasks available';
    taskList.appendChild(li);
    return;
  }

  // Render each task
  filtered.forEach(task => renderTask(task));
}

// Function to update the pending tasks counter
function updateCounter() {
  const pending = tasks.filter(t => !t.completed).length;
  counter.innerText = `You have ${pending} pending task${pending !== 1 ? 's' : ''}.`;
}

// Filter buttons functionality
filterBtns.forEach(btn => btn.addEventListener('click', () => {
  filterBtns.forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  currentFilter = btn.dataset.filter;
  renderFilteredTasks();
}));

// Theme toggle button
themeBtn.addEventListener('click', () => {
  document.body.classList.toggle('professional-theme');
  if (document.body.classList.contains('professional-theme')) {
    localStorage.setItem('theme', 'professional');
  } else {
    localStorage.removeItem('theme');
  }
});

// Dark mode toggle button
darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
  if (document.body.classList.contains('dark-mode')) {
    localStorage.setItem('dark', 'on');
  } else {
    localStorage.removeItem('dark');
  }
});

// Initial render
renderFilteredTasks();
updateCounter();
