// =====================
// VIBES
// =====================
const VIBES = [
  { id: 'default', name: 'Aura', icon: '✨', bg: '#0f0f0f', surface: '#1a1a1a', surface2: '#242424', accent: '#a855f7', accent2: '#7c3aed', text: '#ffffff', text2: '#a0a0a0', card: '#1e1e1e' },
  { id: 'neon-tokyo', name: 'Neon Tokyo', icon: '🌆', bg: '#0a0014', surface: '#120020', surface2: '#1a0030', accent: '#ff006e', accent2: '#8338ec', text: '#ffffff', text2: '#b09cc0', card: '#160025' },
  { id: 'cozy', name: 'Cozy', icon: '🕯️', bg: '#1a1208', surface: '#241a0e', surface2: '#2e2214', accent: '#f59e0b', accent2: '#d97706', text: '#fef3c7', text2: '#a08060', card: '#201608' },
  { id: 'forest', name: 'Forest', icon: '🌿', bg: '#0a1208', surface: '#101c10', surface2: '#162416', accent: '#22c55e', accent2: '#16a34a', text: '#f0fdf4', text2: '#6b9b6b', card: '#121a12' },
  { id: 'sunset', name: 'Sunset', icon: '🌅', bg: '#1a0a00', surface: '#24100a', surface2: '#2e1810', accent: '#f97316', accent2: '#ea580c', text: '#fff7ed', text2: '#a06040', card: '#200e08' },
  { id: 'midnight', name: 'Midnight', icon: '🌙', bg: '#00051a', surface: '#000d2e', surface2: '#001040', accent: '#3b82f6', accent2: '#2563eb', text: '#eff6ff', text2: '#6090c0', card: '#000a24' },
  { id: 'paper', name: 'Paper', icon: '📄', bg: '#f5f0e8', surface: '#ede8dc', surface2: '#e0dace', accent: '#374151', accent2: '#1f2937', text: '#1c1c1c', text2: '#6b7280', card: '#ede5d8' },
  { id: 'glass', name: 'Glass', icon: '🧊', bg: '#0a1628', surface: 'rgba(255,255,255,0.06)', surface2: 'rgba(255,255,255,0.1)', accent: '#60a5fa', accent2: '#3b82f6', text: '#ffffff', text2: '#94a3b8', card: 'rgba(255,255,255,0.05)' },
  { id: 'focus', name: 'Focus', icon: '🎯', bg: '#0f0f0f', surface: '#141414', surface2: '#1a1a1a', accent: '#ffffff', accent2: '#d1d5db', text: '#ffffff', text2: '#6b7280', card: '#161616' },
  { id: 'hype', name: 'Hype', icon: '⚡', bg: '#0f0000', surface: '#1a0000', surface2: '#240000', accent: '#ef4444', accent2: '#dc2626', text: '#ffffff', text2: '#a06060', card: '#1c0000' },
  { id: 'calm', name: 'Calm', icon: '🌊', bg: '#001a1a', surface: '#002424', surface2: '#002e2e', accent: '#06b6d4', accent2: '#0891b2', text: '#ecfeff', text2: '#60a0b0', card: '#002020' },
  { id: 'retro', name: 'Retro', icon: '🕹️', bg: '#0d0208', surface: '#1a0514', surface2: '#220a1c', accent: '#ff79c6', accent2: '#bd93f9', text: '#f8f8f2', text2: '#6272a4', card: '#180410' },
  { id: 'brutal', name: 'Brutal', icon: '🖤', bg: '#ffffff', surface: '#f0f0f0', surface2: '#e0e0e0', accent: '#000000', accent2: '#111111', text: '#000000', text2: '#444444', card: '#ebebeb' },
  { id: 'aurora', name: 'Aurora', icon: '🌌', bg: '#020b18', surface: '#041020', surface2: '#061528', accent: '#34d399', accent2: '#a78bfa', text: '#ffffff', text2: '#7090a0', card: '#050e1c' },
  { id: 'sakura', name: 'Sakura', icon: '🌸', bg: '#1a0810', surface: '#241018', surface2: '#2e1820', accent: '#f472b6', accent2: '#ec4899', text: '#fff0f8', text2: '#a060a0', card: '#200e18' },
];

// =====================
// STATE
// =====================
let currentUser = null;
let currentList = 'default';
let tasks = [];
let lists = [{ id: 'default', name: 'My Tasks' }];
let editingTaskId = null;
let subtasks = [];
let currentVibe = VIBES[0];

// =====================
// INIT
// =====================
document.addEventListener('DOMContentLoaded', () => {
  applyVibe(currentVibe);
  buildVibesGrid();
  setupAuth();
  setupEventListeners();
});

// =====================
// AUTH
// =====================
function setupAuth() {
  auth.onAuthStateChanged(user => {
    if (user) {
      currentUser = user;
      showMain(user);
      loadLists();
    } else {
      showAuth();
    }
  });

  document.getElementById('google-signin-btn').addEventListener('click', () => {
    const provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider).catch(console.error);
  });

  document.getElementById('signout-btn').addEventListener('click', () => {
    auth.signOut();
  });
}

function showAuth() {
  document.getElementById('auth-screen').classList.add('active');
  document.getElementById('main-screen').classList.remove('active');
}

function showMain(user) {
  document.getElementById('auth-screen').classList.remove('active');
  document.getElementById('main-screen').classList.add('active');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  document.getElementById('greeting').textContent = greeting;
  document.getElementById('username').textContent = user.displayName?.split(' ')[0] || 'User';

  const avatar = document.getElementById('user-avatar');
  if (user.photoURL) {
    avatar.innerHTML = `<img src="${user.photoURL}" alt="avatar"/>`;
  } else {
    avatar.textContent = (user.displayName || 'U')[0].toUpperCase();
  }
}

// =====================
// FIRESTORE
// =====================
function userRef() {
  return db.collection('users').doc(currentUser.uid);
}

async function loadLists() {
  userRef().collection('lists').orderBy('createdAt').onSnapshot(snap => {
    lists = [{ id: 'default', name: 'My Tasks' }];
    snap.forEach(doc => {
      if (doc.id !== 'default') lists.push({ id: doc.id, name: doc.data().name });
    });
    renderListTabs();
  });

  loadTasks();
}

function loadTasks() {
  userRef().collection('tasks').orderBy('createdAt', 'desc').onSnapshot(snap => {
    tasks = [];
    snap.forEach(doc => tasks.push({ id: doc.id, ...doc.data() }));
    renderBoard();
    updateStats();
  });
}

async function saveTask(data) {
  if (editingTaskId) {
    await userRef().collection('tasks').doc(editingTaskId).update(data);
  } else {
    await userRef().collection('tasks').add({ ...data, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  }
}

async function deleteTask(id) {
  await userRef().collection('tasks').doc(id).delete();
}

async function toggleTask(id, done) {
  await userRef().collection('tasks').doc(id).update({ done: !done });
}

async function saveList(name) {
  const id = Date.now().toString();
  await userRef().collection('lists').doc(id).set({ name, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
  return id;
}

// =====================
// RENDER
// =====================
function renderBoard() {
  const board = document.getElementById('board');
  const filtered = tasks.filter(t => (t.list || 'default') === currentList);

  if (!filtered.length) {
    board.innerHTML = `
      <div class="empty-board">
        <div class="empty-icon">✨</div>
        <h3>No tasks yet</h3>
        <p>Tap + to add your first task</p>
      </div>`;
    return;
  }

  board.innerHTML = filtered.map(task => {
    const isOverdue = task.due && !task.done && new Date(task.due) < new Date();
    const subtasksDone = (task.subtasks || []).filter(s => s.done).length;
    const subtasksTotal = (task.subtasks || []).length;
    const dueText = task.due ? formatDue(task.due) : '';

    return `
      <div class="task-card ${task.done ? 'done' : ''} ${isOverdue ? 'overdue' : ''}" data-id="${task.id}">
        <div class="task-card-accent"></div>
        <div class="task-card-check" onclick="event.stopPropagation(); toggleTask('${task.id}', ${task.done})">
          ${task.done ? '<i class="fa fa-check"></i>' : ''}
        </div>
        <div class="task-card-title">${escHtml(task.title)}</div>
        ${task.notes ? `<div class="task-card-meta">${escHtml(task.notes.substring(0, 50))}${task.notes.length > 50 ? '...' : ''}</div>` : ''}
        ${dueText ? `<div class="task-card-due ${isOverdue ? 'overdue-text' : 'task-card-meta'}"><i class="fa fa-clock"></i> ${dueText}</div>` : ''}
        ${subtasksTotal ? `
          <div class="subtask-progress">
            <div class="progress-bar"><div class="progress-fill" style="width:${(subtasksDone/subtasksTotal)*100}%"></div></div>
            <div class="progress-label">${subtasksDone}/${subtasksTotal} subtasks</div>
          </div>` : ''}
      </div>`;
  }).join('');

  board.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('click', () => openEditTask(card.dataset.id));
  });
}

function renderListTabs() {
  const bar = document.getElementById('lists-bar');
  const addBtn = document.getElementById('add-list-btn');
  bar.innerHTML = '';
  lists.forEach(list => {
    const tab = document.createElement('div');
    tab.className = `list-tab ${list.id === currentList ? 'active' : ''}`;
    tab.textContent = list.name;
    tab.dataset.list = list.id;
    tab.addEventListener('click', () => {
      currentList = list.id;
      renderListTabs();
      renderBoard();
      updateStats();
    });
    bar.appendChild(tab);
  });
  bar.appendChild(addBtn);
}

function updateStats() {
  const filtered = tasks.filter(t => (t.list || 'default') === currentList);
  const done = filtered.filter(t => t.done).length;
  const overdue = filtered.filter(t => t.due && !t.done && new Date(t.due) < new Date()).length;
  document.getElementById('total-tasks').textContent = filtered.length;
  document.getElementById('done-tasks').textContent = done;
  document.getElementById('pending-tasks').textContent = filtered.length - done;
  document.getElementById('overdue-tasks').textContent = overdue;
}

// =====================
// TASK MODAL
// =====================
function openAddTask() {
  editingTaskId = null;
  subtasks = [];
  document.getElementById('task-modal-title').textContent = 'New Task';
  document.getElementById('task-title').value = '';
  document.getElementById('task-notes').value = '';
  document.getElementById('task-due').value = '';
  document.getElementById('delete-task-btn').style.display = 'none';
  renderSubtasks();
  document.getElementById('task-overlay').classList.add('active');
}

function openEditTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  editingTaskId = id;
  subtasks = [...(task.subtasks || [])];
  document.getElementById('task-modal-title').textContent = 'Edit Task';
  document.getElementById('task-title').value = task.title || '';
  document.getElementById('task-notes').value = task.notes || '';
  document.getElementById('task-due').value = task.due || '';
  document.getElementById('delete-task-btn').style.display = 'block';
  renderSubtasks();
  document.getElementById('task-overlay').classList.add('active');
}

function renderSubtasks() {
  const list = document.getElementById('subtasks-list');
  list.innerHTML = subtasks.map((s, i) => `
    <div class="subtask-item">
      <input type="checkbox" ${s.done ? 'checked' : ''} onchange="subtasks[${i}].done = this.checked"/>
      <input type="text" value="${escHtml(s.title)}" placeholder="Subtask" oninput="subtasks[${i}].title = this.value"/>
      <button class="subtask-remove" onclick="removeSubtask(${i})"><i class="fa fa-times"></i></button>
    </div>`).join('');
}

function removeSubtask(i) {
  subtasks.splice(i, 1);
  renderSubtasks();
}

// =====================
// VIBES
// =====================
function buildVibesGrid() {
  const grid = document.getElementById('vibes-grid');
  grid.innerHTML = VIBES.map(v => `
    <div class="vibe-card ${v.id === currentVibe.id ? 'active' : ''}"
         style="background: linear-gradient(135deg, ${v.accent}, ${v.accent2})"
         data-vibe="${v.id}">
      <div class="vibe-icon">${v.icon}</div>
      <div class="vibe-name">${v.name}</div>
    </div>`).join('');

  grid.querySelectorAll('.vibe-card').forEach(card => {
    card.addEventListener('click', () => {
      const vibe = VIBES.find(v => v.id === card.dataset.vibe);
      if (vibe) { applyVibe(vibe); buildVibesGrid(); }
    });
  });
}

function applyVibe(vibe) {
  currentVibe = vibe;
  const r = document.documentElement.style;
  r.setProperty('--bg', vibe.bg);
  r.setProperty('--surface', vibe.surface);
  r.setProperty('--surface2', vibe.surface2);
  r.setProperty('--accent', vibe.accent);
  r.setProperty('--accent2', vibe.accent2);
  r.setProperty('--text', vibe.text);
  r.setProperty('--text2', vibe.text2);
  r.setProperty('--card-bg', vibe.card);
}

// =====================
// EVENT LISTENERS
// =====================
function setupEventListeners() {
  document.getElementById('fab').addEventListener('click', openAddTask);
  document.getElementById('vibe-btn').addEventListener('click', () => {
    document.getElementById('vibe-overlay').classList.add('active');
  });
  document.getElementById('close-vibe').addEventListener('click', () => {
    document.getElementById('vibe-overlay').classList.remove('active');
  });
  document.getElementById('close-task').addEventListener('click', () => {
    document.getElementById('task-overlay').classList.remove('active');
  });
  document.getElementById('close-list').addEventListener('click', () => {
    document.getElementById('list-overlay').classList.remove('active');
  });

  document.getElementById('add-subtask-btn').addEventListener('click', () => {
    subtasks.push({ title: '', done: false });
    renderSubtasks();
  });

  document.getElementById('save-task-btn').addEventListener('click', async () => {
    const title = document.getElementById('task-title').value.trim();
    if (!title) return;
    await saveTask({
      title,
      notes: document.getElementById('task-notes').value.trim(),
      due: document.getElementById('task-due').value,
      subtasks: subtasks.filter(s => s.title.trim()),
      list: currentList,
      done: editingTaskId ? tasks.find(t => t.id === editingTaskId)?.done || false : false
    });
    document.getElementById('task-overlay').classList.remove('active');
  });

  document.getElementById('delete-task-btn').addEventListener('click', async () => {
    if (editingTaskId) {
      await deleteTask(editingTaskId);
      document.getElementById('task-overlay').classList.remove('active');
    }
  });

  document.getElementById('add-list-btn').addEventListener('click', () => {
    document.getElementById('list-name-input').value = '';
    document.getElementById('list-overlay').classList.add('active');
  });

  document.getElementById('save-list-btn').addEventListener('click', async () => {
    const name = document.getElementById('list-name-input').value.trim();
    if (!name) return;
    const id = await saveList(name);
    currentList = id;
    document.getElementById('list-overlay').classList.remove('active');
  });

  // Close overlays on backdrop click
  ['vibe-overlay', 'task-overlay', 'list-overlay'].forEach(id => {
    document.getElementById(id).addEventListener('click', function(e) {
      if (e.target === this) this.classList.remove('active');
    });
  });
}

// =====================
// UTILS
// =====================
function formatDue(due) {
  const d = new Date(due);
  const now = new Date();
  const diff = d - now;
  if (diff < 0) return 'Overdue';
  if (diff < 86400000) return 'Today ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (diff < 172800000) return 'Tomorrow';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}