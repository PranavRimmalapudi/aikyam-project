document.addEventListener('DOMContentLoaded', async () => {
  // Verify token with server; redirect to login if invalid/missing
  const result = await api.fetch('/auth/verify');
  if (!result || !result.ok) return; // api.js handles redirect on 401

  const user = result.data.user;

  // Display user info
  const heading = document.getElementById('welcome-heading');
  if (heading) heading.textContent = `Welcome back, ${user.display_name}!`;

  const infoEl = document.getElementById('user-info');
  if (infoEl) {
    infoEl.innerHTML = `
      <div class="info-chip"><strong>Email:</strong> ${escapeHtml(user.email)}</div>
      <div class="info-chip"><strong>Member since:</strong> ${formatDate(user.iat)}</div>
      <div class="info-chip"><strong>Role:</strong> ${escapeHtml(user.role)}</div>
    `;
  }

  // Logout
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    api.clearToken();
    window.location.href = '/index.html';
  });
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(unixTimestamp) {
  if (!unixTimestamp) return 'Today';
  return new Date(unixTimestamp * 1000).toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  });
}
