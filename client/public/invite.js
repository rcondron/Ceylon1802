/* Ceylon 1802 — accepting an invitation. The token is the last part of the address. */
'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const token = decodeURIComponent(location.pathname.split('/').filter(Boolean).pop() ?? '');

  async function api(method, path, body) {
    try {
      const res = await fetch(path, { method, headers: { 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      let data = null;
      try { data = await res.json(); } catch { data = null; }
      if (!res.ok && (!data || typeof data.error !== 'string')) data = { error: `Something went wrong (${res.status}).` };
      return { ok: res.ok, data };
    } catch {
      return { ok: false, data: { error: 'The server cannot be reached. Check your connection and try again.' } };
    }
  }

  function refuse(message) {
    $('invite-wait').hidden = true;
    $('invite-card').hidden = true;
    $('invite-bad-text').textContent = message;
    $('invite-bad').hidden = false;
  }

  $('form-invite').addEventListener('submit', async ev => {
    ev.preventDefault();
    const button = ev.target.querySelector('button[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;
    const error = $('invite-error');
    error.hidden = true;
    const res = await api('POST', '/api/invite/accept', { token, password: $('invite-password').value });
    button.disabled = false;
    if (!res.ok) {
      error.textContent = res.data.error;
      error.hidden = false;
      return;
    }
    try { localStorage.setItem('ceylon1802.token', res.data.token); } catch { /* they can sign in by hand */ }
    location.replace('/');
  });

  (async () => {
    const res = await api('GET', `/api/invite/${encodeURIComponent(token)}`);
    if (!res.ok) { refuse(res.data.error); return; }
    $('invite-email').value = res.data.email;
    $('invite-wait').hidden = true;
    $('invite-card').hidden = false;
    $('invite-password').focus();
  })();
})();
