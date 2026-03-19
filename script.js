/* ═══════════════════════════════════════════════
   script.js — Full-Stack App (Student Build)
   ═══════════════════════════════════════════════ */

// ═══ STORAGE ═══
const STORAGE_KEY = 'ipt_demo_v1';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      window.db = JSON.parse(raw);
      if (!window.db.accounts || !window.db.departments) throw new Error();
    } else throw new Error();
  } catch {
    window.db = {
      accounts: [
        {
          id: 'acc-1',
          firstName: 'Admin',
          lastName: 'User',
          email: 'admin@example.com',
          password: 'Password123!',
          role: 'admin',
          verified: true
        }
      ],
      departments: [
        { id: 'dept-1', name: 'Engineering',     description: 'Product and platform engineering' },
        { id: 'dept-2', name: 'Human Resources', description: 'People operations and culture'    }
      ],
      employees: [],
      requests: []
    };
    saveToStorage();
  }
}

function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(window.db));
}

// ═══ AUTH STATE ═══
let currentUser = null;

function setAuthState(isAuth, user = null) {
  currentUser = user;
  document.body.classList.toggle('authenticated',     isAuth);
  document.body.classList.toggle('not-authenticated', !isAuth);
  document.body.classList.toggle('is-admin',          isAuth && user?.role === 'admin');
  if (isAuth && user) {
    document.getElementById('nav-username').textContent = user.firstName;
    document.getElementById('nav-email').textContent    = user.email;
  }
}

// ═══ ROUTING ═══
const protectedRoutes = ['#/profile', '#/requests'];
const adminRoutes     = ['#/employees', '#/accounts', '#/departments'];

function navigateTo(hash) { window.location.hash = hash; }

function go(hash) {
  closeAllDropdowns();
  navigateTo(hash);
}

function handleRouting() {
  const hash = window.location.hash || '#/';

  if (protectedRoutes.includes(hash) && !currentUser) return navigateTo('#/login');
  if (adminRoutes.includes(hash) && currentUser?.role !== 'admin') {
    showToast('Access denied — admin only', 'error');
    return navigateTo('#/');
  }

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  closeAllDropdowns();

  const map = {
    '#/':             'home-page',
    '#/register':     'register-page',
    '#/verify-email': 'verify-email-page',
    '#/login':        'login-page',
    '#/profile':      'profile-page',
    '#/employees':    'employees-page',
    '#/departments':  'departments-page',
    '#/accounts':     'accounts-page',
    '#/requests':     'requests-page'
  };

  const page = document.getElementById(map[hash] || 'home-page');
  if (page) page.classList.add('active');

  if (hash === '#/profile')      renderProfile();
  if (hash === '#/employees')    renderEmployeesTable();
  if (hash === '#/accounts')     renderAccountsList();
  if (hash === '#/departments')  renderDepartmentsTable();
  if (hash === '#/requests')     renderRequestsTable();
  if (hash === '#/verify-email') {
    const email = localStorage.getItem('unverified_email') || '';
    document.getElementById('verify-email-display').textContent = email || '(no email)';
    document.getElementById('verify-error').style.display = 'none';
  }
}

window.addEventListener('hashchange', handleRouting);

// ═══ REGISTER ═══
function register() {
  const first = document.getElementById('reg-first').value.trim();
  const last  = document.getElementById('reg-last').value.trim();
  const email = document.getElementById('reg-email').value.trim().toLowerCase();
  const pw    = document.getElementById('reg-pw').value;
  const errEl = document.getElementById('reg-error');
  errEl.style.display = 'none';

  if (!first || !last || !email || !pw)
    return showError(errEl, 'All fields are required.');
  if (pw.length < 6)
    return showError(errEl, 'Password must be at least 6 characters.');
  if (window.db.accounts.find(a => a.email === email))
    return showError(errEl, 'An account with this email already exists.');

  window.db.accounts.push({
    id: 'acc-' + Date.now(),
    firstName: first,
    lastName: last,
    email,
    password: pw,
    role: 'user',
    verified: false
  });
  saveToStorage();
  localStorage.setItem('unverified_email', email);
  navigateTo('#/verify-email');
}

// ═══ VERIFY ═══
function simulateVerify() {
  const email = localStorage.getItem('unverified_email');
  const errEl = document.getElementById('verify-error');
  errEl.style.display = 'none';

  const account = window.db.accounts.find(a => a.email === email);
  if (!account) return showError(errEl, 'Account not found. Please register again.');

  account.verified = true;
  saveToStorage();
  localStorage.removeItem('unverified_email');
  showToast('Email verified! You can now log in.', 'success');
  navigateTo('#/login');
}

// ═══ LOGIN ═══
function login() {
  const email = document.getElementById('login-email').value.trim().toLowerCase();
  const pw    = document.getElementById('login-pw').value;
  const errEl = document.getElementById('login-error');
  errEl.style.display = 'none';

  const account = window.db.accounts.find(
    a => a.email === email && a.password === pw && a.verified
  );
  if (!account) return showError(errEl, 'Invalid credentials, or account not verified.');

  localStorage.setItem('auth_token', email);
  setAuthState(true, account);
  document.getElementById('login-email').value = '';
  document.getElementById('login-pw').value    = '';
  showToast('Welcome back, ' + account.firstName + '!', 'success');
  navigateTo('#/profile');
}

// ═══ LOGOUT ═══
function logout() {
  localStorage.removeItem('auth_token');
  setAuthState(false);
  showToast('Signed out.', 'info');
  navigateTo('#/');
}

// ═══ PROFILE ═══
function renderProfile() {
  if (!currentUser) return;
  const u        = currentUser;
  const initials = (u.firstName[0] + u.lastName[0]).toUpperCase();
  document.getElementById('profile-content').innerHTML = `
    <div class="profile-card">
      <div class="profile-avatar">${initials}</div>
      <div class="profile-name">${u.firstName} ${u.lastName}</div>
      <div class="profile-email">${u.email}</div>
      <div class="profile-meta">
        <span class="badge ${u.role === 'admin' ? 'badge-success' : 'badge-gray'}">${u.role}</span>
        <span class="badge badge-success">Verified</span>
      </div>
      <button class="btn btn-secondary" onclick="showToast('Edit Profile — coming soon!','info')">Edit Profile</button>
    </div>
  `;
}

// ═══ ACCOUNTS ═══
let editingAccountId = null;

function renderAccountsList() {
  const accs = window.db.accounts;
  if (!accs.length) {
    document.getElementById('accounts-table').innerHTML =
      '<div class="empty"><div class="empty-icon">👤</div>No accounts yet.</div>';
    return;
  }
  document.getElementById('accounts-table').innerHTML = `
    <div class="table-wrap"><table>
      <thead>
        <tr>
          <th>Name</th><th>Email</th><th>Role</th><th>Verified</th><th>Actions</th>
        </tr>
      </thead>
      <tbody>
        ${accs.map(a => `
          <tr>
            <td>${a.firstName} ${a.lastName}</td>
            <td class="mono" style="font-size:0.8rem">${a.email}</td>
            <td><span class="badge ${a.role === 'admin' ? 'badge-success' : 'badge-gray'}">${a.role}</span></td>
            <td>${a.verified
              ? '<span class="badge badge-success">Yes</span>'
              : '<span class="badge badge-warn">No</span>'
            }</td>
            <td>
              <div class="td-actions">
                <button class="btn btn-secondary btn-sm" onclick="openEditAccount('${a.id}')">Edit</button>
                <button class="btn btn-secondary btn-sm" onclick="resetPassword('${a.id}')">Reset PW</button>
                <button class="btn btn-danger btn-sm"    onclick="deleteAccount('${a.id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
}

function openAddAccount() {
  editingAccountId = null;
  document.getElementById('modal-account-title').textContent = 'Add Account';
  ['ma-first', 'ma-last', 'ma-email', 'ma-pw'].forEach(id =>
    document.getElementById(id).value = ''
  );
  document.getElementById('ma-role').value        = 'user';
  document.getElementById('ma-verified').checked  = false;
  document.getElementById('ma-error').style.display = 'none';
  openModal('modal-account');
}

function openEditAccount(id) {
  editingAccountId = id;
  const a = window.db.accounts.find(a => a.id === id);
  document.getElementById('modal-account-title').textContent = 'Edit Account';
  document.getElementById('ma-first').value    = a.firstName;
  document.getElementById('ma-last').value     = a.lastName;
  document.getElementById('ma-email').value    = a.email;
  document.getElementById('ma-pw').value       = '';
  document.getElementById('ma-role').value     = a.role;
  document.getElementById('ma-verified').checked = a.verified;
  document.getElementById('ma-error').style.display = 'none';
  openModal('modal-account');
}

function saveAccount() {
  const first    = document.getElementById('ma-first').value.trim();
  const last     = document.getElementById('ma-last').value.trim();
  const email    = document.getElementById('ma-email').value.trim().toLowerCase();
  const pw       = document.getElementById('ma-pw').value;
  const role     = document.getElementById('ma-role').value;
  const verified = document.getElementById('ma-verified').checked;
  const errEl    = document.getElementById('ma-error');
  errEl.style.display = 'none';

  if (!first || !last || !email)
    return showError(errEl, 'First name, last name, and email are required.');

  if (editingAccountId) {
    const a = window.db.accounts.find(a => a.id === editingAccountId);
    a.firstName = first;
    a.lastName  = last;
    a.email     = email;
    a.role      = role;
    a.verified  = verified;
    if (pw) {
      if (pw.length < 6) return showError(errEl, 'Password min 6 chars.');
      a.password = pw;
    }
    showToast('Account updated.', 'success');
  } else {
    if (!pw || pw.length < 6)
      return showError(errEl, 'Password required (min 6 chars).');
    if (window.db.accounts.find(a => a.email === email))
      return showError(errEl, 'Email already in use.');
    window.db.accounts.push({
      id: 'acc-' + Date.now(),
      firstName: first, lastName: last, email, password: pw, role, verified
    });
    showToast('Account created.', 'success');
  }

  saveToStorage();
  closeModal('modal-account');
  renderAccountsList();
}

function resetPassword(id) {
  const pw = prompt('New password (min 6 characters):');
  if (!pw) return;
  if (pw.length < 6) { showToast('Password too short.', 'error'); return; }
  window.db.accounts.find(a => a.id === id).password = pw;
  saveToStorage();
  showToast('Password reset.', 'success');
}

function deleteAccount(id) {
  if (currentUser?.id === id) {
    showToast('Cannot delete your own account.', 'error');
    return;
  }
  if (!confirm('Delete this account? This cannot be undone.')) return;
  window.db.accounts = window.db.accounts.filter(a => a.id !== id);
  saveToStorage();
  renderAccountsList();
  showToast('Account deleted.', 'info');
}

// ═══ DEPARTMENTS ═══
function renderDepartmentsTable() {
  const depts = window.db.departments;
  if (!depts.length) {
    document.getElementById('departments-table').innerHTML =
      '<div class="empty"><div class="empty-icon">🏢</div>No departments.</div>';
    return;
  }
  document.getElementById('departments-table').innerHTML = `
    <div class="table-wrap"><table>
      <thead>
        <tr><th>Name</th><th>Description</th><th>Actions</th></tr>
      </thead>
      <tbody>
        ${depts.map(d => `
          <tr>
            <td style="font-weight:500">${d.name}</td>
            <td style="color:var(--text-muted)">${d.description}</td>
            <td>
              <div class="td-actions">
                <button class="btn btn-secondary btn-sm" onclick="showToast('Edit not implemented','info')">Edit</button>
                <button class="btn btn-danger btn-sm"    onclick="showToast('Delete not implemented','info')">Delete</button>
              </div>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
}

// ═══ EMPLOYEES ═══
let editingEmployeeId = null;

function renderEmployeesTable() {
  const emps = window.db.employees;
  if (!emps.length) {
    document.getElementById('employees-table').innerHTML =
      '<div class="empty"><div class="empty-icon">👷</div>No employees yet. Add one above.</div>';
    return;
  }
  document.getElementById('employees-table').innerHTML = `
    <div class="table-wrap"><table>
      <thead>
        <tr><th>ID</th><th>User</th><th>Position</th><th>Dept</th><th>Hired</th><th>Actions</th></tr>
      </thead>
      <tbody>
        ${emps.map(e => {
          const dept = window.db.departments.find(d => d.id === e.deptId);
          return `
            <tr>
              <td class="mono" style="font-size:0.8rem">${e.employeeId}</td>
              <td class="mono" style="font-size:0.8rem">${e.userEmail}</td>
              <td>${e.position}</td>
              <td>${dept?.name || '—'}</td>
              <td style="color:var(--text-muted);font-size:0.8rem">${e.hireDate}</td>
              <td>
                <div class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick="openEditEmployee('${e.id}')">Edit</button>
                  <button class="btn btn-danger btn-sm"    onclick="deleteEmployee('${e.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table></div>
  `;
}

function openAddEmployee() {
  editingEmployeeId = null;
  document.getElementById('modal-emp-title').textContent = 'Add Employee';
  ['me-id', 'me-email', 'me-position'].forEach(id =>
    document.getElementById(id).value = ''
  );
  document.getElementById('me-hire').value = new Date().toISOString().split('T')[0];
  document.getElementById('me-error').style.display = 'none';
  populateDeptDropdown('me-dept');
  openModal('modal-employee');
}

function openEditEmployee(id) {
  editingEmployeeId = id;
  const e = window.db.employees.find(e => e.id === id);
  document.getElementById('modal-emp-title').textContent = 'Edit Employee';
  document.getElementById('me-id').value       = e.employeeId;
  document.getElementById('me-email').value    = e.userEmail;
  document.getElementById('me-position').value = e.position;
  document.getElementById('me-hire').value     = e.hireDate;
  document.getElementById('me-error').style.display = 'none';
  populateDeptDropdown('me-dept', e.deptId);
  openModal('modal-employee');
}

function populateDeptDropdown(selectId, selectedId = null) {
  document.getElementById(selectId).innerHTML = window.db.departments
    .map(d => `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${d.name}</option>`)
    .join('');
}

function saveEmployee() {
  const employeeId = document.getElementById('me-id').value.trim();
  const userEmail  = document.getElementById('me-email').value.trim().toLowerCase();
  const position   = document.getElementById('me-position').value.trim();
  const deptId     = document.getElementById('me-dept').value;
  const hireDate   = document.getElementById('me-hire').value;
  const errEl      = document.getElementById('me-error');
  errEl.style.display = 'none';

  if (!employeeId || !userEmail || !position)
    return showError(errEl, 'All fields are required.');

  const account = window.db.accounts.find(a => a.email === userEmail);
  if (!account) return showError(errEl, 'No account found with that email.');

  if (editingEmployeeId) {
    Object.assign(
      window.db.employees.find(e => e.id === editingEmployeeId),
      { employeeId, userEmail, userId: account.id, position, deptId, hireDate }
    );
    showToast('Employee updated.', 'success');
  } else {
    window.db.employees.push({
      id: 'emp-' + Date.now(),
      employeeId, userEmail, userId: account.id, position, deptId, hireDate
    });
    showToast('Employee added.', 'success');
  }

  saveToStorage();
  closeModal('modal-employee');
  renderEmployeesTable();
}

function deleteEmployee(id) {
  if (!confirm('Delete this employee record?')) return;
  window.db.employees = window.db.employees.filter(e => e.id !== id);
  saveToStorage();
  renderEmployeesTable();
  showToast('Employee deleted.', 'info');
}

// ═══ REQUESTS ═══
function renderRequestsTable() {
  const reqs = window.db.requests.filter(r => r.employeeEmail === currentUser?.email);
  if (!reqs.length) {
    document.getElementById('requests-table').innerHTML =
      '<div class="empty"><div class="empty-icon">📋</div>No requests yet. Submit one above.</div>';
    return;
  }
  const cls = { Pending: 'badge-warn', Approved: 'badge-success', Rejected: 'badge-danger' };
  document.getElementById('requests-table').innerHTML = `
    <div class="table-wrap"><table>
      <thead>
        <tr><th>Type</th><th>Items</th><th>Date</th><th>Status</th></tr>
      </thead>
      <tbody>
        ${reqs.map(r => `
          <tr>
            <td style="font-weight:500">${r.type}</td>
            <td style="color:var(--text-muted);font-size:0.8rem">${r.items.map(i => i.name + ' ×' + i.qty).join(', ')}</td>
            <td style="color:var(--text-muted);font-size:0.8rem">${r.date}</td>
            <td><span class="badge ${cls[r.status] || 'badge-gray'}">${r.status}</span></td>
          </tr>
        `).join('')}
      </tbody>
    </table></div>
  `;
}

function openNewRequest() {
  document.getElementById('req-error').style.display = 'none';
  document.getElementById('req-items').innerHTML = '';
  addRequestItem();
  openModal('modal-request');
}

function addRequestItem() {
  const row = document.createElement('div');
  row.className = 'req-item-row';
  row.innerHTML = `
    <input placeholder="Item name" />
    <input class="qty" type="number" min="1" value="1" />
    <button class="remove-item-btn" onclick="this.parentElement.remove()">✕</button>
  `;
  document.getElementById('req-items').appendChild(row);
}

function submitRequest() {
  const errEl = document.getElementById('req-error');
  errEl.style.display = 'none';
  const type  = document.getElementById('req-type').value;
  const rows  = document.querySelectorAll('#req-items .req-item-row');
  const items = [];

  rows.forEach(row => {
    const inputs = row.querySelectorAll('input');
    const name   = inputs[0].value.trim();
    const qty    = parseInt(inputs[1].value) || 1;
    if (name) items.push({ name, qty });
  });

  if (!items.length) return showError(errEl, 'Add at least one item.');

  window.db.requests.push({
    id:            'req-' + Date.now(),
    type,
    items,
    status:        'Pending',
    date:          new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    employeeEmail: currentUser.email
  });

  saveToStorage();
  closeModal('modal-request');
  renderRequestsTable();
  showToast('Request submitted.', 'success');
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
loadFromStorage();
const token = localStorage.getItem('auth_token');
if (token) {
  const user = window.db.accounts.find(a => a.email === token);
  if (user) setAuthState(true, user);
  else      localStorage.removeItem('auth_token');
}
if (!window.location.hash) navigateTo('#/');
handleRouting();