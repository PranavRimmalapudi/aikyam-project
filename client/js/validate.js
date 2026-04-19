const validate = {
  email(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ? null
      : 'Please enter a valid email address.';
  },

  password(value) {
    if (value.length < 8) return 'Password must be at least 8 characters.';
    if (!/\d/.test(value)) return 'Password must contain at least one number.';
    return null;
  },

  required(value, label = 'This field') {
    return value.trim() ? null : `${label} is required.`;
  },

  match(a, b) {
    return a === b ? null : 'Passwords do not match.';
  },

  // Password strength: returns { score: 0-4, label, color }
  strength(value) {
    let score = 0;
    if (value.length >= 8)  score++;
    if (value.length >= 12) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/\d/.test(value))   score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;

    const levels = [
      { label: 'Very weak', color: '#E53935', pct: '15%' },
      { label: 'Weak',      color: '#E53935', pct: '30%' },
      { label: 'Fair',      color: '#FB8C00', pct: '55%' },
      { label: 'Good',      color: '#43A047', pct: '75%' },
      { label: 'Strong',    color: '#2E7D32', pct: '100%' },
    ];
    return levels[Math.min(score, 4)];
  },
};

// DOM helpers
function showError(inputEl, message) {
  inputEl.classList.add('is-invalid');
  inputEl.classList.remove('is-valid');
  const errorEl = document.getElementById(`${inputEl.id}-error`);
  if (errorEl) errorEl.textContent = message;
}

function clearError(inputEl) {
  inputEl.classList.remove('is-invalid');
  const errorEl = document.getElementById(`${inputEl.id}-error`);
  if (errorEl) errorEl.textContent = '';
}

function markValid(inputEl) {
  inputEl.classList.remove('is-invalid');
  inputEl.classList.add('is-valid');
  const errorEl = document.getElementById(`${inputEl.id}-error`);
  if (errorEl) errorEl.textContent = '';
}

function showAlert(message, type = 'error') {
  const el = document.getElementById('form-alert');
  if (!el) return;
  el.className = `form-alert ${type}`;
  el.textContent = message;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearAlert() {
  const el = document.getElementById('form-alert');
  if (!el) return;
  el.className = 'form-alert';
  el.textContent = '';
}

// Toggle password visibility
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.toggle-password');
  if (!btn) return;
  const targetId = btn.dataset.target;
  const input = document.getElementById(targetId);
  if (!input) return;
  const isPassword = input.type === 'password';
  input.type = isPassword ? 'text' : 'password';
  // Swap icon
  const svg = btn.querySelector('svg');
  if (svg) {
    svg.innerHTML = isPassword
      ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>'
      : '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>';
  }
});
