// =====================
// CONFIG
// =====================
const API_BASE = 'http://localhost:8080/contacts';

let contacts = [];
let editingId = null;
let deleteTargetId = null;

// =====================
// INIT
// =====================
document.addEventListener('DOMContentLoaded', () => {
  fetchContacts();
});

// =====================
// API CALLS
// =====================
async function fetchContacts() {
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error('Failed to fetch');
    contacts = await res.json();
    renderTable();
  } catch (e) {
    document.getElementById('contactBody').innerHTML =
      `<tr><td colspan="7" class="loading-row" style="color:#e53935;">
        Could not connect to backend. Make sure Spring Boot is running on port 8080.
       </td></tr>`;
  }
}

async function createContact(data) {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Create failed');
  return res.json();
}

async function updateContact(id, data) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error('Update failed');
  return res.json();
}

async function deleteContact(id) {
  const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete failed');
}

// =====================
// RENDER TABLE
// =====================
function renderTable() {
  const tbody = document.getElementById('contactBody');

  if (!contacts || contacts.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.5">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            <p>No contacts yet. Click <strong>+ Add Person</strong> to get started.</p>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = contacts.map(c => `
    <tr>
      <td>${escHtml((c.firstName || '') + ' ' + (c.lastName || ''))}</td>
      <td>${escHtml(c.address || '')}</td>
      <td>${escHtml(c.city || '')}</td>
      <td>${escHtml(c.state || '')}</td>
      <td>${escHtml(c.zip || '')}</td>
      <td>${escHtml(c.phone || '')}</td>
      <td>
        <div class="action-btns">
          <button class="icon-btn delete" onclick="openDeleteModal(${c.id})" title="Delete">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6"/><path d="M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </button>
          <button class="icon-btn edit" onclick="openEditModal(${c.id})" title="Edit">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

// =====================
// MODAL CONTROL
// =====================
function openAddModal() {
  editingId = null;
  resetForm();
  document.getElementById('modalTitle').textContent = 'PERSON ADDRESS FORM';
  document.getElementById('submitBtn').textContent = 'Add';
  document.getElementById('modal').style.display = 'flex';
}

function openEditModal(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;

  editingId = id;
  document.getElementById('contactId').value = id;
  document.getElementById('firstName').value = contact.firstName || '';
  document.getElementById('lastName').value = contact.lastName || '';
  document.getElementById('phone').value = contact.phone || '';
  document.getElementById('address').value = contact.address || '';
  document.getElementById('city').value = contact.city || '';
  document.getElementById('state').value = contact.state || '';
  document.getElementById('zip').value = contact.zip || '';
  document.getElementById('email').value = contact.email || '';

  document.getElementById('modalTitle').textContent = 'EDIT CONTACT';
  document.getElementById('submitBtn').textContent = 'Update';
  document.getElementById('modal').style.display = 'flex';
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
  resetForm();
}

function resetForm() {
  ['contactId','firstName','lastName','phone','address','zip','email'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('city').value = '';
  document.getElementById('state').value = '';
}

// =====================
// SUBMIT CONTACT
// =====================
async function submitContact() {
  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const address = document.getElementById('address').value.trim();
  const city = document.getElementById('city').value;
  const state = document.getElementById('state').value;
  const zip = document.getElementById('zip').value.trim();
  const email = document.getElementById('email').value.trim();

  if (!firstName) { showToast('First name is required', 'error'); return; }
  if (!phone) { showToast('Phone number is required', 'error'); return; }

  const data = { firstName, lastName, address, city, state, zip, phone, email };

  try {
    if (editingId) {
      // Update
      const updated = await updateContact(editingId, data);
      const idx = contacts.findIndex(c => c.id === editingId);
      if (idx !== -1) contacts[idx] = updated;
      showToast('Contact updated successfully!', 'success');
    } else {
      // Create — assign a simple ID
      data.id = Date.now();
      const created = await createContact(data);
      contacts.push(created);
      showToast('Contact added successfully!', 'success');
    }
    renderTable();
    closeModal();
  } catch (e) {
    showToast('Error saving contact. Is the backend running?', 'error');
  }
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

async function confirmDelete() {
  if (!deleteTargetId) return;
  try {
    await deleteContact(deleteTargetId);
    contacts = contacts.filter(c => c.id !== deleteTargetId);
    renderTable();
    showToast('Contact deleted.', 'success');
  } catch (e) {
    showToast('Error deleting contact.', 'error');
  }
  closeDeleteModal();
}

// =====================
// UTILITIES
// =====================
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
  toast.textContent = msg;
  toast.className = 'toast show ' + type;
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// Close modals on overlay click
document.getElementById('modal').addEventListener('click', function(e) {
  if (e.target === this) closeModal();
});
document.getElementById('deleteModal').addEventListener('click', function(e) {
  if (e.target === this) closeDeleteModal();
});
