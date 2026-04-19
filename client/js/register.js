document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, go to dashboard
  if (api.getToken()) {
    window.location.href = '/dashboard.html';
    return;
  }

  const form        = document.getElementById('register-form');
  const nameEl      = document.getElementById('display_name');
  const emailEl     = document.getElementById('email');
  const passEl      = document.getElementById('password');
  const confirmEl   = document.getElementById('confirm_password');
  const submitEl    = document.getElementById('submit-btn');
  const strengthBar = document.getElementById('strength-bar');
  const strengthLabel = document.getElementById('strength-label');
  const strengthMeter = document.getElementById('strength-meter');

  // Real-time validation
  nameEl.addEventListener('input', () => {
    const err = validate.required(nameEl.value, 'Name');
    err ? showError(nameEl, err) : markValid(nameEl);
  });

  emailEl.addEventListener('input', () => {
    const err = validate.email(emailEl.value);
    err ? showError(emailEl, err) : markValid(emailEl);
  });

  passEl.addEventListener('input', () => {
    const val = passEl.value;
    if (val) {
      strengthMeter.style.display = 'block';
      const s = validate.strength(val);
      strengthBar.style.width = s.pct;
      strengthBar.style.background = s.color;
      strengthLabel.textContent = s.label;
      strengthLabel.style.color = s.color;
    } else {
      strengthMeter.style.display = 'none';
    }

    const err = validate.password(val);
    err ? showError(passEl, err) : markValid(passEl);

    // Re-validate confirm if already touched
    if (confirmEl.value) {
      const matchErr = validate.match(val, confirmEl.value);
      matchErr ? showError(confirmEl, matchErr) : markValid(confirmEl);
    }
  });

  confirmEl.addEventListener('input', () => {
    const err = validate.match(passEl.value, confirmEl.value);
    err ? showError(confirmEl, err) : markValid(confirmEl);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    let valid = true;

    const nameErr = validate.required(nameEl.value, 'Name');
    if (nameErr) { showError(nameEl, nameErr); valid = false; }
    else markValid(nameEl);

    const emailErr = validate.email(emailEl.value);
    if (emailErr) { showError(emailEl, emailErr); valid = false; }
    else markValid(emailEl);

    const passErr = validate.password(passEl.value);
    if (passErr) { showError(passEl, passErr); valid = false; }
    else markValid(passEl);

    const matchErr = validate.match(passEl.value, confirmEl.value);
    if (matchErr) { showError(confirmEl, matchErr); valid = false; }
    else markValid(confirmEl);

    if (!valid) return;

    submitEl.disabled = true;
    submitEl.classList.add('loading');

    try {
      const result = await api.fetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          display_name: nameEl.value.trim(),
          email: emailEl.value.trim(),
          password: passEl.value,
        }),
      });

      if (result.ok) {
        api.setToken(result.data.token);
        window.location.href = '/dashboard.html';
      } else {
        const errors = result.data?.errors;
        if (errors && errors.length) {
          // Map server validation errors back to fields
          errors.forEach(({ path, msg }) => {
            const el = document.getElementById(path);
            if (el) showError(el, msg);
          });
        }
        const message = result.data?.error || 'Registration failed. Please try again.';
        showAlert(message, 'error');
        submitEl.disabled = false;
        submitEl.classList.remove('loading');
      }
    } catch {
      showAlert('Network error. Please check your connection and try again.', 'error');
      submitEl.disabled = false;
      submitEl.classList.remove('loading');
    }
  });
});
