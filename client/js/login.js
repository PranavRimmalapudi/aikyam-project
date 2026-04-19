document.addEventListener('DOMContentLoaded', () => {
  // If already logged in, go to dashboard
  if (api.getToken()) {
    window.location.href = '/dashboard.html';
    return;
  }

  const form     = document.getElementById('login-form');
  const emailEl  = document.getElementById('email');
  const passEl   = document.getElementById('password');
  const submitEl = document.getElementById('submit-btn');

  // Real-time validation
  emailEl.addEventListener('input', () => {
    const err = validate.email(emailEl.value);
    err ? showError(emailEl, err) : markValid(emailEl);
  });

  passEl.addEventListener('input', () => {
    if (passEl.value) markValid(passEl);
    else clearError(passEl);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert();

    let valid = true;

    const emailErr = validate.email(emailEl.value);
    if (emailErr) { showError(emailEl, emailErr); valid = false; }
    else markValid(emailEl);

    const passErr = validate.required(passEl.value, 'Password');
    if (passErr) { showError(passEl, passErr); valid = false; }
    else markValid(passEl);

    if (!valid) return;

    submitEl.disabled = true;
    submitEl.classList.add('loading');

    try {
      const result = await api.fetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: emailEl.value.trim(), password: passEl.value }),
      });

      if (result.ok) {
        api.setToken(result.data.token);
        window.location.href = '/dashboard.html';
      } else {
        const message = result.data?.errors?.[0]?.msg || result.data?.error || 'Sign in failed. Please try again.';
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
