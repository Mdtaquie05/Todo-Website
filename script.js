// ─── State ───────────────────────────────────────────
let todos = JSON.parse(localStorage.getItem('my_todos') || '[]');
let filter = 'all';

// ─── On Page Load ─────────────────────────────────────
document.getElementById('date-label').textContent = new Date().toLocaleDateString('en-IN', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});

// Enter key support
document.getElementById('task-input').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') addTask();
});

// ─── Add Task ─────────────────────────────────────────
function addTask() {
  const input = document.getElementById('task-input');
  const text = input.value.trim();

  if (!text) return;

  const newTask = {
    id: Date.now(),
    text: text,
    done: false
  };

  todos.unshift(newTask); // add at top
  input.value = '';

  save();
  render();
}

// ─── Toggle Done ──────────────────────────────────────
function toggleDone(id) {
  const task = todos.find(t => t.id === id);
  if (task) task.done = !task.done;
  save();
  render();
}

// ─── Delete Task ──────────────────────────────────────
function deleteTask(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

// ─── Clear Completed ──────────────────────────────────
function clearDone() {
  todos = todos.filter(t => !t.done);
  save();
  render();
}

// ─── Set Filter ───────────────────────────────────────
function setFilter(f, btn) {
  filter = f;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

// ─── Save to LocalStorage ─────────────────────────────
function save() {
  localStorage.setItem('my_todos', JSON.stringify(todos));
}

// ─── Escape HTML (prevent XSS) ────────────────────────
function escHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ─── Render ───────────────────────────────────────────
function render() {
  const list = document.getElementById('todo-list');
  const emptyMsg = document.getElementById('empty-msg');
  const bottomBar = document.getElementById('bottom-bar');
  const countLabel = document.getElementById('count-label');

  // Filter tasks based on active filter
  const visible = todos.filter(t => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  // Count remaining tasks
  const remaining = todos.filter(t => !t.done).length;

  // Clear list
  list.innerHTML = '';

  // Show or hide empty message
  if (visible.length === 0) {
    emptyMsg.style.display = 'block';
    emptyMsg.textContent = todos.length === 0
      ? '🎉 No tasks yet! Add one above.'
      : 'No tasks in this filter.';
  } else {
    emptyMsg.style.display = 'none';
  }

  // Show or hide bottom bar
  bottomBar.style.display = todos.length ? 'flex' : 'none';
  countLabel.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} left`;

  // Render each task
  visible.forEach(t => {
    const div = document.createElement('div');
    div.className = 'todo-item' + (t.done ? ' done' : '');

    div.innerHTML = `
      <div 
        class="todo-check ${t.done ? 'checked' : ''}" 
        onclick="toggleDone(${t.id})" 
        title="${t.done ? 'Mark as active' : 'Mark as done'}"
      ></div>
      <span class="todo-text">${escHtml(t.text)}</span>
      <button class="todo-del" onclick="deleteTask(${t.id})" title="Delete task">🗑</button>
    `;

    list.appendChild(div);
  });
}

// ─── Initial Render ───────────────────────────────────
render();
