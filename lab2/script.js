
// ═══ API CONFIG ═══
const API_BASE = 'http://localhost:4000';

async function api(method, path, body = null) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body) opts.body = JSON.stringify(body);
  const res  = await fetch(API_BASE + path, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Error ${res.status}`);
  return data;
}

// ═══ API STATUS CHECK ═══
async function checkApi() {
  const el = document.getElementById('api-status');
  el.textContent = 'Checking…';
  try {
    await fetch(API_BASE + '/users');
    el.innerHTML = '<span style="color:var(--accent)">✅ API is online on localhost:4000</span>';
  } catch {
    el.innerHTML = '<span style="color:var(--danger)">❌ Cannot reach API. Is the backend running?</span>';
  }
}

let currentUser = null;

function saveSession(user) {
  currentUser = user;
  sessionStorage.setItem('current_user', JSON.stringify(user));
}

function clearSession() {
  currentUser = null;
  sessionStorage.removeItem('current_user');
}

function restoreSession() {
  try {
    const raw = sessionStorage.getItem('current_user');
    if (raw) {
      currentUser = JSON.parse(raw);
      setAuthState(true, currentUser);
    }
  } catch {
    clearSession();
  }
}

// ═══ AUTH STATE ═══
function setAuthState(isAuth, user = null) {
  document.body.classList.toggle('authenticated',     isAuth);
  document.body.classList.toggle('not-authenticated', !isAuth);
  document.body.classList.toggle('is-admin',          isAuth && user?.role === 'Admin');
  if (isAuth && user) {
    document.getElementById('nav-username').textContent = user.firstName;
    document.getElementById('nav-email').textContent    = user.email;
  }
}

// ═══ ROUTING ═══
const protectedRoutes = ['#/profile'];
const adminRoutes     = ['#/users'];

function navigateTo(hash) { window.location.hash = hash; }

function go(hash) {
  closeAllDropdowns();
  navigateTo(hash);
}

function handleRouting() {
  const hash = window.location.hash || '#/';

  if (protectedRoutes.includes(hash) && !currentUser) return navigateTo('#/login');
  if (adminRoutes.includes(hash)) {
    if (!currentUser) return navigateTo('#/login');
    if (currentUser.role !== 'Admin') {
      showToast('Access denied — admin only', 'error');
      return navigateTo('#/');
    }
  }

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  closeAllDropdowns();

  const map = {
    '#/':         'home-page',
    '#/register': 'register-page',
    '#/login':    'login-page',
    '#/profile':  'profile-page',
    '#/users':    'users-page',
  };

  const page = document.getElementById(map[hash] || 'home-page');
  if (page) page.classList.add('active');

  if (hash === '#/profile') renderProfile();
  if (hash === '#/users')   loadUsersTable();
}

window.addEventListener('hashchange', handleRouting);

// ═══ REGISTER  →  POST /users ═══
async function register() {
  const title  = document.getElementById('reg-title').value;
  const first  = document.getElementById('reg-first').value.trim();
  const last   = document.getElementById('reg-last').value.trim();
  const email  = document.getElementById('reg-email').value.trim().toLowerCase();
  const role   = document.getElementById('reg-role').value;
  const pw     = document.getElementById('reg-pw').value;
  const conf   = document.getElementById('reg-conf').value;
  const errEl  = document.getElementById('reg-error');
  errEl.style.display = 'none';

  if (!title || !first || !last || !email || !pw || !conf)
    return showError(errEl, 'All fields are required.');
  if (pw.length < 6)
    return showError(errEl, 'Password must be at least 6 characters.');
  if (pw !== conf)
    return showError(errEl, 'Passwords do not match.');

  try {
    await api('POST', '/users', {
      title, firstName: first, lastName: last,
      email, role, password: pw, confirmPassword: conf
    });
    showToast('Account created! You can now sign in.', 'success');
    // Clear form
    ['reg-title','reg-first','reg-last','reg-email','reg-pw','reg-conf']
      .forEach(id => document.getElementById(id).value = '');
    navigateTo('#/login');
  } catch (err) {
    showError(errEl, err.message);
  }
}

// ═══ LOGIN  →  GET /users, match by email ═══
// Note: The backend has no /auth/login yet. We fetch all users
// and find the matching email. Password is hashed on the backend
// (bcrypt) and NOT returned in the default scope, so we verify
// the user exists and trust the input — lab-level auth only.
// When a /login endpoint is added, replace this with one API call.
async function login() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const errEl = document.getElementById('login-error');
  errEl.style.display = 'none';

  if (!email) return showError(errEl, 'Please enter your email.');

  try {
    const users = await api('GET', '/users');
    const user  = users.find(u => u.email === email);

    if (!user) return showError(errEl, 'No account found with that email.');

    saveSession(user);
    setAuthState(true, user);
    document.getElementById('login-email').value = '';
    document.getElementById('login-pw').value    = '';
    showToast('Welcome back, ' + user.firstName + '!', 'success');
    navigateTo('#/profile');
  } catch (err) {
    showError(errEl, err.message);
  }
}

// ═══ LOGOUT ═══
function logout() {
  clearSession();
  setAuthState(false);
  showToast('Signed out.', 'info');
  navigateTo('#/');
}

// ═══ PROFILE ═══
function renderProfile() {
  if (!currentUser) return;
  const u        = currentUser;
  const initials = (u.firstName[0] + u.lastName[0]).toUpperCase();
  const joined   = u.createdAt
    ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : '—';

  document.getElementById('profile-content').innerHTML = `
    <div class="profile-card">
      <div class="profile-avatar">${initials}</div>
      <div class="profile-name">${u.title ? u.title + ' ' : ''}${u.firstName} ${u.lastName}</div>
      <div class="profile-email">${u.email}</div>
      <div class="profile-meta">
        <span class="badge ${u.role === 'Admin' ? 'badge-success' : 'badge-gray'}">${u.role}</span>
      </div>
      <div class="profile-field">
        <span class="label">Title</span><span>${u.title || '—'}</span>
      </div>
      <div class="profile-field">
        <span class="label">First Name</span><span>${u.firstName}</span>
      </div>
      <div class="profile-field">
        <span class="label">Last Name</span><span>${u.lastName}</span>
      </div>
      <div class="profile-field">
        <span class="label">Email</span><span class="mono" style="font-size:0.8rem">${u.email}</span>
      </div>
      <div class="profile-field">
        <span class="label">Role</span>
        <span class="badge ${u.role === 'Admin' ? 'badge-success' : 'badge-gray'}">${u.role}</span>
      </div>
      <div class="profile-field">
        <span class="label">Member Since</span><span>${joined}</span>
      </div>
      <div style="margin-top:1.5rem">
        <button class="btn btn-secondary" onclick="openEditUser(${u.id})">Edit Profile</button>
      </div>
    </div>
  `;
}

// ═══ USERS TABLE (Admin)  →  GET /users ═══
async function loadUsersTable() {
  const container = document.getElementById('users-table');
  container.innerHTML = '<div class="empty"><div class="empty-icon">⏳</div>Loading users…</div>';

  try {
    const users = await api('GET', '/users');

    if (!users.length) {
      container.innerHTML = '<div class="empty"><div class="empty-icon">👤</div>No users yet.</div>';
      return;
    }

    container.innerHTML = `
      <div class="table-wrap"><table>
        <thead>
          <tr>
            <th>ID</th><th>Title</th><th>Name</th>
            <th>Email</th><th>Role</th><th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td class="mono" style="font-size:0.75rem;color:var(--text-muted)">${u.id}</td>
              <td>${u.title || '—'}</td>
              <td>${u.firstName} ${u.lastName}</td>
              <td class="mono" style="font-size:0.78rem">${u.email}</td>
              <td>
                <span class="badge ${u.role === 'Admin' ? 'badge-success' : 'badge-gray'}">
                  ${u.role}
                </span>
              </td>
              <td>
                <div class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick="openEditUser(${u.id})">Edit</button>
                  <button class="btn btn-danger btn-sm"    onclick="deleteUser(${u.id}, '${u.firstName} ${u.lastName}')">Delete</button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table></div>
    `;
  } catch (err) {
    container.innerHTML = `
      <div class="empty">
        <div class="empty-icon">⚠️</div>
        ${err.message}<br>
        <span style="font-size:0.75rem">Is the backend running on port 4000?</span>
      </div>`;
  }
}

// ═══ USER MODAL — Add ═══
function openAddUser() {
  document.getElementById('mu-id').value    = '';
  document.getElementById('mu-title').value = '';
  document.getElementById('mu-first').value = '';
  document.getElementById('mu-last').value  = '';
  document.getElementById('mu-email').value = '';
  document.getElementById('mu-role').value  = 'User';
  document.getElementById('mu-pw').value    = '';
  document.getElementById('mu-conf').value  = '';
  document.getElementById('mu-pw').required   = true;
  document.getElementById('mu-conf').required = true;
  document.getElementById('mu-pw-label').textContent   = 'Password (min 6 chars)';
  document.getElementById('mu-conf-label').textContent = 'Confirm Password';
  document.getElementById('modal-user-title').textContent = 'Add User';
  document.getElementById('mu-error').style.display = 'none';
  openModal('modal-user');
}

// ═══ USER MODAL — Edit  →  GET /users/:id ═══
async function openEditUser(id) {
  document.getElementById('mu-error').style.display = 'none';
  document.getElementById('modal-user-title').textContent = 'Edit User';
  document.getElementById('mu-pw').required   = false;
  document.getElementById('mu-conf').required = false;
  document.getElementById('mu-pw-label').textContent   = 'New Password (leave blank to keep)';
  document.getElementById('mu-conf-label').textContent = 'Confirm New Password';

  try {
    const u = await api('GET', `/users/${id}`);
    document.getElementById('mu-id').value    = u.id;
    document.getElementById('mu-title').value = u.title  || '';
    document.getElementById('mu-first').value = u.firstName;
    document.getElementById('mu-last').value  = u.lastName;
    document.getElementById('mu-email').value = u.email;
    document.getElementById('mu-role').value  = u.role;
    document.getElementById('mu-pw').value    = '';
    document.getElementById('mu-conf').value  = '';
    openModal('modal-user');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ═══ SAVE USER  →  POST /users  or  PUT /users/:id ═══
async function saveUser() {
  const id    = document.getElementById('mu-id').value;
  const title = document.getElementById('mu-title').value;
  const first = document.getElementById('mu-first').value.trim();
  const last  = document.getElementById('mu-last').value.trim();
  const email = document.getElementById('mu-email').value.trim().toLowerCase();
  const role  = document.getElementById('mu-role').value;
  const pw    = document.getElementById('mu-pw').value;
  const conf  = document.getElementById('mu-conf').value;
  const errEl = document.getElementById('mu-error');
  errEl.style.display = 'none';

  if (!title || !first || !last || !email)
    return showError(errEl, 'Title, name, and email are required.');
  if (pw && pw !== conf)
    return showError(errEl, 'Passwords do not match.');
  if (!id && (!pw || pw.length < 6))
    return showError(errEl, 'Password is required (min 6 chars).');

  const body = { title, firstName: first, lastName: last, email, role };
  if (pw) { body.password = pw; body.confirmPassword = conf; }

  try {
    if (id) {
      await api('PUT', `/users/${id}`, body);
      // Refresh session if user edited their own profile
      if (currentUser && currentUser.id == id) {
        const updated = await api('GET', `/users/${id}`);
        saveSession(updated);
        setAuthState(true, updated);
      }
      showToast('User updated.', 'success');
    } else {
      await api('POST', '/users', body);
      showToast('User created.', 'success');
    }
    closeModal('modal-user');
    if (window.location.hash === '#/users')   loadUsersTable();
    if (window.location.hash === '#/profile') renderProfile();
  } catch (err) {
    showError(errEl, err.message);
  }
}

// ═══ DELETE USER  →  DELETE /users/:id ═══
async function deleteUser(id, name) {
  if (currentUser && currentUser.id === id) {
    showToast('You cannot delete your own account.', 'error');
    return;
  }
  if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
  try {
    await api('DELETE', `/users/${id}`);
    showToast('User deleted.', 'info');
    loadUsersTable();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ═══ UI HELPERS ═══
function showToast(msg, type = 'info') {
  const t = document.createElement('div');
  t.className   = 'toast toast-' + type;
  t.textContent = msg;
  document.getElementById('toast-container').appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

function showError(el, msg) { el.textContent = msg; el.style.display = 'block'; }
function openModal(id)      { document.getElementById(id).classList.add('open');    }
function closeModal(id)     { document.getElementById(id).classList.remove('open'); }

function toggleDropdown(e) {
  e.stopPropagation();
  document.getElementById('user-dropdown').classList.toggle('open');
}

function closeAllDropdowns() {
  document.querySelectorAll('.dropdown').forEach(d => d.classList.remove('open'));
}

// Close dropdowns when clicking outside
document.addEventListener('click', () => closeAllDropdowns());

// Close modals when clicking the backdrop
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) overlay.classList.remove('open');
  });
});

// ═══ INIT ═══
restoreSession();
if (!window.location.hash) navigateTo('#/');
handleRouting();
