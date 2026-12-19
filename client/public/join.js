/* Ceylon 1802 — accepting an invitation. The code is the last part of the address
   (/join/<code>, or /invite/<code> in older links) or its ?code= parameter. */
'use strict';

(() => {
  const $ = id => document.getElementById(id);

  function codeFromAddress() {
    const query = new URLSearchParams(location.search).get('code');
    if (query) return query.trim();
    const parts = location.pathname.split('/').filter(Boolean);
    if (parts.length < 2) return '';
    try { return decodeURIComponent(parts[parts.length - 1]).trim(); } catch { return ''; }
  }
  const code = codeFromAddress();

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
    $('join-wait').hidden = true;
    $('join-card').hidden = true;
    $('join-bad-text').textContent = message;
    $('join-bad').hidden = false;
  }

  $('form-join').addEventListener('submit', async ev => {
    ev.preventDefault();
    const button = ev.target.querySelector('button[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;
    const error = $('join-error');
    error.hidden = true;
    const res = await api('POST', '/api/invite/accept', { token: code, email: $('join-email').value.trim(), password: $('join-password').value });
    button.disabled = false;
    if (!res.ok) {
      error.textContent = res.data.error;
      error.hidden = false;
      return;
    }
    try { localStorage.setItem('ceylon1802.token', res.data.token); } catch { /* they can sign in by hand */ }
    // replace(): the invitation's address does not stay in this tab's history.
    location.replace('/');
  });

  (async () => {
    if (!code) { refuse('This address has no invitation code in it. Open the whole link you were sent.'); return; }
    const res = await api('GET', `/api/invite/${encodeURIComponent(code)}`);
    if (!res.ok) { refuse(res.data.error); return; }
    const invite = res.data;
    $('join-line').textContent = invite.invitedBy ? `${invite.invitedBy} has invited you to the island.`
      : invite.fromKeeper ? 'The keepers have invited you to the island.' : 'A friend has invited you to the island.';
    const email = $('join-email');
    if (invite.email) {
      // A keeper's invitation is for one address and no other.
      email.value = invite.email;
      email.readOnly = true;
      $('join-email-hint').textContent = 'This invitation is for this address. You sign in with it; other players never see it.';
    }
    // A player who opens their own link sees that it is not for them.
    let signedIn = false;
    try { signedIn = Boolean(localStorage.getItem('ceylon1802.token')); } catch { signedIn = false; }
    $('join-signed').hidden = !signedIn;
    $('join-wait').hidden = true;
    $('join-card').hidden = false;
    (invite.email ? $('join-password') : email).focus();
  })();
})();
