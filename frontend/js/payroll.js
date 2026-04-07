// =====================
// EMPLOYEE PAYROLL JS
// Uses localStorage for persistence (no backend for payroll)
// =====================

const AVATAR_URLS = {
  avatar1: 'https://i.pravatar.cc/60?img=47',
  avatar2: 'https://i.pravatar.cc/60?img=12',
  avatar3: 'https://i.pravatar.cc/60?img=45',
  avatar4: 'https://i.pravatar.cc/60?img=33',
};

let employees = [];
let filteredEmployees = [];
let deleteTargetId = null;

// =====================
// INIT
// =====================
document.addEventListener('DOMContentLoaded', () => {
  // Only run table logic on dashboard page
  if (document.getElementById('empBody')) {
    loadEmployees();
    renderEmployees();
  }
});

// =====================
// STORAGE
// =====================
function loadEmployees() {
  employees = JSON.parse(localStorage.getItem('employees') || '[]');
  filteredEmployees = [...employees];
}

function saveEmployees() {
  localStorage.setItem('employees', JSON.stringify(employees));
}

// =====================
// RENDER TABLE
// =====================
function renderEmployees() {
  const tbody = document.getElementById('empBody');
  if (!tbody) return;

  const list = filteredEmployees.length ? filteredEmployees : (filteredEmployees === employees ? employees : []);

  if (!employees.length) {
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <p>No employees found. Click <strong>+ Add User</strong> to add one.</p>
        </div>
      </td></tr>`;
    return;
  }

  if (!filteredEmployees.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="loading-row">No results found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filteredEmployees.map(emp => `
    <tr>
      <td>
        <div class="emp-name-cell">
          <img src="${AVATAR_URLS[emp.avatar] || AVATAR_URLS.avatar1}" class="emp-avatar" alt="${escHtml(emp.name)}" />
          ${escHtml(emp.name)}
        </div>
      </td>
      <td>${escHtml(emp.gender || '')}</td>
      <td>
        <div class="dept-tags">
          ${(emp.departments || []).map(d => `<span class="dept-tag ${d}">${d}</span>`).join('')}
        </div>
      </td>
      <td>₹ ${formatSalary(emp.salaryVal)}</td>
      <td>${escHtml(emp.startDate || '')}</td>
      <td>
        <div class="action-btns">
          <button class="icon-btn delete" onclick="openDeleteModal(${emp.id})" title="Delete">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
          <a href="add-employee.html?edit=${emp.id}" class="icon-btn edit" title="Edit">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </a>
        </div>
      </td>
    </tr>
  `).join('');
}

// =====================
// SEARCH / FILTER
// =====================
function filterEmployees() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  if (!q) {
    filteredEmployees = [...employees];
  } else {
    filteredEmployees = employees.filter(e =>
      (e.name || '').toLowerCase().includes(q) ||
      (e.gender || '').toLowerCase().includes(q) ||
      (e.departments || []).some(d => d.toLowerCase().includes(q))
    );
  }
  renderEmployees();
}

// =====================
// SUBMIT (ADD)
// =====================
function submitEmployee() {
  const name = document.getElementById('empName').value.trim();
  const genderEl = document.querySelector('input[name="gender"]:checked');
  const avatarEl = document.querySelector('input[name="avatar"]:checked');
  const salaryVal = document.getElementById('salary').value;
  const day   = document.getElementById('day').value;
  const month = document.getElementById('month').value;
  const year  = document.getElementById('year').value;
  const notes = document.getElementById('notes').value.trim();

  if (!name) { showToast('Name is required', 'error'); return; }
  if (!genderEl) { showToast('Please select a gender', 'error'); return; }
  if (!salaryVal) { showToast('Please select a salary', 'error'); return; }

  const departments = Array.from(document.querySelectorAll('input[name="dept"]:checked')).map(cb => cb.value);
  const startDate = [day, month, year].filter(Boolean).join(' ') || '';
  const avatar = avatarEl ? avatarEl.value : 'avatar1';

  const emp = {
    id: Date.now(),
    name,
    gender: genderEl.value,
    avatar,
    departments,
    salaryVal,
    startDate,
    notes
  };

  employees = JSON.parse(localStorage.getItem('employees') || '[]');
  employees.push(emp);
  saveEmployees();
  showToast('Employee added!', 'success');
  setTimeout(() => { window.location.href = 'employee-dashboard.html'; }, 900);
}

// =====================
// UPDATE (EDIT)
// =====================
function updateEmployee(id) {
  const name = document.getElementById('empName').value.trim();
  const genderEl = document.querySelector('input[name="gender"]:checked');
  const avatarEl = document.querySelector('input[name="avatar"]:checked');
  const salaryVal = document.getElementById('salary').value;
  const day   = document.getElementById('day').value;
  const month = document.getElementById('month').value;
  const year  = document.getElementById('year').value;
  const notes = document.getElementById('notes').value.trim();

  if (!name) { showToast('Name is required', 'error'); return; }

  const departments = Array.from(document.querySelectorAll('input[name="dept"]:checked')).map(cb => cb.value);
  const startDate = [day, month, year].filter(Boolean).join(' ') || '';
  const avatar = avatarEl ? avatarEl.value : 'avatar1';

  employees = JSON.parse(localStorage.getItem('employees') || '[]');
  const idx = employees.findIndex(e => e.id == id);
  if (idx !== -1) {
    employees[idx] = { ...employees[idx], name, gender: genderEl ? genderEl.value : '', avatar, departments, salaryVal, startDate, notes };
    saveEmployees();
    showToast('Employee updated!', 'success');
    setTimeout(() => { window.location.href = 'employee-dashboard.html'; }, 900);
  }
}

// =====================
// RESET FORM
// =====================
function resetEmpForm() {
  document.getElementById('empName').value = '';
  document.getElementById('salary').value = '';
  document.getElementById('day').value = '';
  document.getElementById('month').value = '';
  document.getElementById('year').value = '';
  document.getElementById('notes').value = '';
  document.querySelectorAll('input[name="gender"]').forEach(r => r.checked = false);
  document.querySelectorAll('input[name="dept"]').forEach(c => c.checked = false);
  const firstAvatar = document.querySelector('input[name="avatar"]');
  if (firstAvatar) firstAvatar.checked = true;
}

// =====================
// DELETE
// =====================
function openDeleteModal(id) {
  deleteTargetId = id;
  document.getElementById('deleteModal').style.display = 'flex';
}

function closeDeleteModal() {
  deleteTargetId = null;
  document.getElementById('deleteModal').style.display = 'none';
}

function confirmDelete() {
  if (!deleteTargetId) return;
  employees = employees.filter(e => e.id !== deleteTargetId);
  filteredEmployees = filteredEmployees.filter(e => e.id !== deleteTargetId);
  saveEmployees();
  renderEmployees();
  showToast('Employee deleted.', 'success');
  closeDeleteModal();
}

// =====================
// UTILITIES
// =====================
function formatSalary(val) {
  if (!val) return '—';
  return Number(val).toLocaleString('en-IN');
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

let toastTimeout;
function showToast(msg, type = '') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.className = 'toast show ' + type;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// Close delete modal on overlay click
document.addEventListener('click', function(e) {
  const dm = document.getElementById('deleteModal');
  if (dm && e.target === dm) closeDeleteModal();
});
