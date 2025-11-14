const form = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const dateInput = document.getElementById('date-input');
const taskBody = document.getElementById('task-body');
const filterToggle = document.getElementById('filter-toggle');
const filterPanel = document.getElementById('filter-panel');
const applyFilterBtn = document.getElementById('apply-filter');
const statusFilter = document.getElementById('status-filter');
const searchInput = document.getElementById('search-input');
const clearAllBtn = document.getElementById('clear-all');

let tasks = [];

// load from localStorage
function load() {
  try {
    const raw = localStorage.getItem('todo_tasks_v1');
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}
function save() {
  localStorage.setItem('todo_tasks_v1', JSON.stringify(tasks));
}

// utilities
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

// render
function render(filtered = null) {
  const list = filtered ?? tasks.slice().sort((a, b) => new Date(a.due) - new Date(b.due));
  taskBody.innerHTML = '';

  if (list.length === 0) {
    const tr = document.createElement('tr');
    tr.className = 'no-task';
    tr.innerHTML = `<td colspan="4" class="no-task-text">Tidak ada tugas ditemukan</td>`;
    taskBody.appendChild(tr);
    return;
  }

  for (const t of list) {
    const tr = document.createElement('tr');

    const tdTask = document.createElement('td');
    tdTask.textContent = t.text;
    tr.appendChild(tdTask);

    const tdDue = document.createElement('td');
    tdDue.textContent = formatDate(t.due);
    tr.appendChild(tdDue);

    const tdStatus = document.createElement('td');
    const span = document.createElement('span');
    span.className = 'status-pill ' + (t.done ? 'status-done' : 'status-pending');
    span.textContent = t.done ? 'Done' : 'Pending';
    tdStatus.appendChild(span);
    tr.appendChild(tdStatus);

    const tdActions = document.createElement('td');
    tdActions.className = 'row-actions';

    // toggle done
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'small-btn';
    toggleBtn.textContent = t.done ? 'Undo' : 'Done';
    toggleBtn.onclick = () => {
      t.done = !t.done;
      save();
      render(applyCurrentFilter());
    };
    tdActions.appendChild(toggleBtn);

    // delete single
    const delBtn = document.createElement('button');
    delBtn.className = 'small-btn';
    delBtn.textContent = 'Delete';
    delBtn.onclick = () => {
      if (!confirm('Delete this task?')) return;
      tasks = tasks.filter((x) => x.id !== t.id);
      save();
      render(applyCurrentFilter());
    };
    tdActions.appendChild(delBtn);

    tr.appendChild(tdActions);
    taskBody.appendChild(tr);
  }
}

// validation
function validateInput(text, dateVal) {
  if (!text || text.trim().length === 0) {
    alert('Tugas tidak boleh kosong');
    return false;
  }
  if (!dateVal) {
    alert('Silakan pilih tanggal jatuh tempo');
    return false;
  }
  // optional: do not allow past dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateVal);
  if (d < today) {
    if (!confirm('Tanggal jatuh tempo sudah lewat. Lanjutkan?')) return false;
  }
  return true;
}

// filter utilities
function applyCurrentFilter() {
  const q = (searchInput.value || '').toLowerCase().trim();
  const status = statusFilter.value;
  let filtered = tasks.slice();

  if (status !== 'all') {
    filtered = filtered.filter((t) => (status === 'done' ? t.done : !t.done));
  }
  if (q) {
    filtered = filtered.filter((t) => t.text.toLowerCase().includes(q));
  }
  return filtered;
}

// events
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  const due = dateInput.value;
  if (!validateInput(text, due)) return;
  const newTask = { id: uid(), text, due, done: false };
  tasks.push(newTask);
  save();
  todoInput.value = '';
  dateInput.value = '';
  render(applyCurrentFilter());
});

filterToggle.addEventListener('click', () => {
  filterPanel.classList.toggle('hidden');
});

applyFilterBtn.addEventListener('click', () => {
  render(applyCurrentFilter());
});

searchInput.addEventListener('input', () => {
  // live search
  render(applyCurrentFilter());
});

statusFilter.addEventListener('change', () => {
  render(applyCurrentFilter());
});

clearAllBtn.addEventListener('click', () => {
  if (tasks.length === 0) {
    alert('Tidak ada tugas yang bisa dihapus');
    return;
  }
  if (confirm('Hapus SEMUA tugas? Tindakan ini tidak dapat dibatalkan')) {
    tasks = [];
    save();
    render();
  }
});

// initialize
load();
render();
