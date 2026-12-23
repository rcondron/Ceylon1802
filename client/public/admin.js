/* Ceylon 1802 — the keeper's page. No framework, no build step. Nothing from the server is ever
   inserted as HTML: the page is built from elements and text nodes. */
'use strict';

(() => {
  const $ = id => document.getElementById(id);

  /** h('td', { class: 'num', text: '3' }, child, child…) */
  function h(tag, attrs = {}, ...kids) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === undefined || value === null || value === false) continue;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key === 'click') node.addEventListener('click', value);
      else node.setAttribute(key, value === true ? '' : String(value));
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
    return node;
  }
  const button = (text, click, cls = 'btn small') => h('button', { type: 'button', class: cls, text, click });
  const tag = (text, kind = '') => h('span', { class: `tag ${kind}`.trim(), text });

  // The keeper's session lasts only as long as the tab: it is kept in sessionStorage.
  let token = null;
  try { token = sessionStorage.getItem('ceylon1802.keeper'); } catch { token = null; }
  function setToken(value) {
    token = value;
    try { if (value) sessionStorage.setItem('ceylon1802.keeper', value); else sessionStorage.removeItem('ceylon1802.keeper'); } catch { /* not kept */ }
  }

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch(`/api/admin${path}`, {
        method,
        headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      return { ok: false, status: 0, data: { error: 'The server cannot be reached.' } };
    }
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!res.ok && (!data || typeof data.error !== 'string')) data = { error: `Something went wrong (${res.status}).` };
    if (res.status === 401 && path !== '/login') showLogin();
    return { ok: res.ok, status: res.status, data };
  }

  let toastTimer = 0;
  function toast(message, bad = false) {
    const node = $('toast');
    node.textContent = message;
    node.className = bad ? 'toast bad' : 'toast';
    node.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.hidden = true; }, bad ? 6000 : 3200);
  }
  /** Run a request; say what went wrong, or `done` when it worked. Returns the data, or null. */
  async function act(method, path, body, done) {
    const res = await api(method, path, body);
    if (!res.ok) { if (res.status !== 401) toast(res.data.error, true); return null; }
    if (done) toast(done);
    return res.data;
  }

  /** SQLite's UTC "YYYY-MM-DD HH:MM:SS", or a millisecond stamp, as local time. */
  function when(value) {
    if (value === null || value === undefined || value === '') return '—';
    const date = typeof value === 'number' ? new Date(value) : new Date(`${String(value).replace(' ', 'T')}Z`);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  }
  const minutes = n => (n >= 90 ? `${Math.round(n / 60)} h` : `${n} min`);

  function table(id, columns, rows, empty) {
    const node = $(id);
    const head = h('thead', {}, h('tr', {}, columns.map(c => h('th', { scope: 'col', text: c.head }))));
    const body = h('tbody');
    if (!rows.length) body.append(h('tr', {}, h('td', { class: 'empty', colspan: columns.length, text: empty })));
    for (const row of rows) {
      body.append(h('tr', {}, columns.map(c => {
        const value = c.cell(row);
        return h('td', { class: c.cls }, Array.isArray(value) ? value : [value]);
      })));
    }
    node.replaceChildren(head, body);
  }

  function list(id, rows, render, empty) {
    $(id).replaceChildren(...(rows.length ? rows.map(r => h('li', {}, render(r))) : [h('li', { class: 'none', text: empty })]));
  }

  // ─────────────────────────────── A dialog for anything that needs a second thought ───────────────────────────────

  let settle = null;
  function ask({ title, text, label, okText = 'Confirm', danger = false, required = false }) {
    $('confirm-title').textContent = title;
    $('confirm-text').textContent = text ?? '';
    $('confirm-field').hidden = !label;
    $('confirm-label').textContent = label ?? '';
    $('confirm-input').value = '';
    $('confirm-input').required = required;
    $('confirm-error').hidden = true;
    $('confirm-ok').textContent = okText;
    $('confirm-ok').className = danger ? 'btn danger' : 'btn primary';
    $('dlg-confirm').showModal();
    if (label) $('confirm-input').focus();
    return new Promise(resolve => { settle = resolve; });
  }
  function closeAsk(value) {
    $('dlg-confirm').close();
    const done = settle;
    settle = null;
    if (done) done(value);
  }
  $('form-confirm').addEventListener('submit', ev => {
    ev.preventDefault();
    const value = $('confirm-input').value.trim();
    if ($('confirm-input').required && !value) {
      $('confirm-error').textContent = 'This is needed.';
      $('confirm-error').hidden = false;
      return;
    }
    closeAsk($('confirm-field').hidden ? true : value);
  });
  $('confirm-cancel').addEventListener('click', () => closeAsk(null));
  $('dlg-confirm').addEventListener('cancel', () => { const done = settle; settle = null; if (done) done(null); });

  // ─────────────────────────────── Signing in and out ───────────────────────────────

  function showLogin() {
    setToken(null);
    $('view-desk').hidden = true;
    $('view-login').hidden = false;
    $('login-password').value = '';
    $('login-password').focus();
  }

  $('form-login').addEventListener('submit', async ev => {
    ev.preventDefault();
    const error = $('login-error');
    error.hidden = true;
    const res = await api('POST', '/login', { password: $('login-password').value });
    if (!res.ok) { error.textContent = res.data.error; error.hidden = false; return; }
    setToken(res.data.token);
    showDesk();
  });

  $('btn-signout').addEventListener('click', async () => {
    await api('POST', '/logout');
    showLogin();
  });

  function showDesk() {
    $('view-login').hidden = true;
    $('view-desk').hidden = false;
    showTab('overview');
  }

  // ─────────────────────────────── Tabs ───────────────────────────────

  const LOADERS = {
    overview: () => Promise.all([loadOverview(), loadPlayers()]),
    people: () => Promise.all([loadInvites(), loadAccounts(), loadCharacters()]),
    moderation: () => Promise.all([loadReports(), loadDiscards(), loadChat()]),
    world: () => loadWorld(),
    living: () => Promise.all([loadEvents(), loadLiving()]),
    ai: () => loadAi(),
    server: () => Promise.all([loadOverview(), loadAudit()]),
  };
  let currentTab = 'overview';

  function showTab(name) {
    currentTab = name;
    for (const tabButton of $('tabs').querySelectorAll('button')) {
      if (tabButton.dataset.tab === name) tabButton.setAttribute('aria-current', 'page'); else tabButton.removeAttribute('aria-current');
    }
    for (const key of Object.keys(LOADERS)) $(`tab-${key}`).hidden = key !== name;
    LOADERS[name]();
    window.scrollTo(0, 0);
  }
  $('tabs').addEventListener('click', ev => {
    const tabButton = ev.target instanceof Element ? ev.target.closest('button[data-tab]') : null;
    if (tabButton) showTab(tabButton.dataset.tab);
  });

  // ─────────────────────────────── Overview ───────────────────────────────

  async function loadOverview() {
    const o = await act('GET', '/overview');
    if (!o) return;
    const stat = (value, label, warn = false) => h('div', { class: warn ? 'stat warn' : 'stat' }, h('b', { text: String(value) }), h('span', { text: label }));
    $('stats').replaceChildren(
      stat(o.counts.online, 'in the game now'),
      stat(o.counts.accounts, 'accounts'),
      stat(o.counts.characters, 'characters'),
      stat(o.counts.openReports, 'open reports', o.counts.openReports > 0),
      stat(o.counts.pendingInvites, 'invitations waiting'),
      stat(o.world.errors, 'problems in the world', o.world.errors > 0),
    );
    const fact = (name, value) => [h('dt', { text: name }), h('dd', { text: value })];
    $('overview-game').replaceChildren(...[
      fact('Date', `${o.game.date}, ${o.game.clock}`),
      fact('Season', o.game.season),
      fact('Events running', o.events.length ? o.events.join(', ') : 'none'),
      fact('World', `${o.world.counts.rooms} rooms, ${o.world.counts.npcs} people, ${o.world.counts.items} kinds of item, ${o.world.counts.quests} quests in ${o.world.counts.regions} region${o.world.counts.regions === 1 ? '' : 's'}`),
      fact('Keeper changes', `${o.world.overrides} definition(s) changed on this page`),
      fact('AI', o.ai.ready ? `${o.ai.provider}, ${o.ai.model} — ${o.ai.usedToday} of ${o.ai.dailyCap} calls used today` : o.ai.provider === 'none' ? 'off (written dialogue and the built-in director)' : `not ready: ${o.ai.problem}`),
    ].flat());
    const hours = Math.floor(o.server.uptimeSeconds / 3600);
    $('server-facts').replaceChildren(...[
      fact('Up for', hours >= 1 ? `${hours} h ${Math.floor((o.server.uptimeSeconds % 3600) / 60)} min` : `${Math.floor(o.server.uptimeSeconds / 60)} min`),
      fact('Registration', o.server.openRegistration ? 'open to anyone (OPEN_REGISTRATION=1)' : o.server.inviteLimit > 0 ? `by invitation only: players may invite (${o.server.inviteLimit} unused link${o.server.inviteLimit === 1 ? '' : 's'} each), and so may keepers` : 'by invitation only: keepers alone invite'),
      fact('Address for links', o.server.baseUrl ?? 'not set (BASE_URL) — invitation links use the address each person reaches the game by'),
      fact('Mail', o.server.mail ? 'configured: invitations are e-mailed' : 'not configured: copy invitation links by hand'),
      fact('Things in the world', `${o.counts.itemInstances} item instances`),
      fact('Database schema', String(o.server.schema)),
      fact('Node', o.server.node),
    ].flat());
  }

  async function loadPlayers() {
    const data = await act('GET', '/players');
    if (!data) return;
    table('table-players', [
      { head: 'Character', cell: p => [p.name, ' ', p.down ? tag('senseless', 'bad') : p.inCombat ? tag('fighting', 'note') : null, p.connected ? null : tag('link lost', 'bad')] },
      { head: 'Level', cls: 'num', cell: p => String(p.level) },
      { head: 'Where', cell: p => `${p.room}${p.region ? `, ${p.region}` : ''}` },
      { head: 'Health', cls: 'num', cell: p => `${p.hp} / ${p.hpMax}` },
      { head: 'Account', cell: p => p.account },
      { head: 'Here for', cls: 'num', cell: p => minutes(p.minutes) },
      { head: '', cell: p => button('Remove from game', async () => {
        const reason = await ask({ title: `Remove ${p.name} from the game?`, text: 'They are disconnected and may sign in again. To keep someone out, block their account.', label: 'Reason (shown to them; optional)', okText: 'Remove' });
        if (reason === null) return;
        if (await act('POST', `/players/${encodeURIComponent(p.id)}/kick`, { reason: reason === true ? '' : reason }, `${p.name} has been removed.`)) loadPlayers();
      }) },
    ], data.players, 'Nobody is in the game just now.');
  }

  $('form-announce').addEventListener('submit', async ev => {
    ev.preventDefault();
    const data = await act('POST', '/announce', { text: $('announce-text').value });
    if (!data) return;
    $('announce-text').value = '';
    toast(`Announced to ${data.heardBy} player(s).`);
  });

  // ─────────────────────────────── People ───────────────────────────────

  async function loadInvites() {
    const data = await act('GET', '/invites');
    if (!data) return;
    const life = `works once, for ${data.days} day${data.days === 1 ? '' : 's'}`;
    $('invite-note').textContent = data.mail
      ? `With an address, the invitation is for that address alone, and is e-mailed to it. Without one, you get a link to hand to whoever you like. Either ${life}.`
      : `No mail server is configured, so nothing is sent: copy the link and pass it on yourself. With an address, the invitation is for that address alone; without one, for whoever holds the link. Either ${life}.`;
    $('invite-players').textContent = data.playerLimit > 0
      ? `Players invite their friends from their own account screen: each may have ${data.playerLimit} unused link${data.playerLimit === 1 ? '' : 's'} at a time (INVITE_LIMIT). Their links appear below, and you can withdraw any of them.`
      : 'Players cannot invite anyone just now (INVITE_LIMIT=0): every invitation comes from this page.';
    table('table-invites', [
      { head: 'For', cell: i => i.email ?? tag('whoever holds the link', 'note') },
      { head: 'From', cell: i => i.from ?? 'the keepers' },
      { head: 'Made', cell: i => when(i.createdAt) },
      { head: 'State', cell: i => (i.accepted ? [tag('taken up', 'good'), ` ${i.acceptedBy ?? ''}`] : i.expired ? tag('ran out', 'bad') : tag('waiting', 'note')) },
      { head: '', cell: i => (i.accepted ? '' : [
        ...(i.link ? [button('Copy link', async () => {
          try { await navigator.clipboard.writeText(i.link); toast('Link copied.'); } catch { await ask({ title: 'The invitation link', text: i.link, okText: 'Done' }); }
        })] : []),
        button(i.expired ? 'Clear away' : 'Withdraw', async () => { if (await act('DELETE', `/invites/${encodeURIComponent(i.id)}`, undefined, 'Invitation withdrawn.')) loadInvites(); }),
      ]) },
    ], data.invites, 'No invitations yet.');
  }

  $('form-invite').addEventListener('submit', async ev => {
    ev.preventDefault();
    const email = $('invite-email').value.trim();
    const data = await act('POST', '/invites', { email });
    if (!data) return;
    $('invite-email').value = '';
    if (data.emailed) {
      toast('Invitation e-mailed.');
    } else {
      let copied = false;
      try { await navigator.clipboard.writeText(data.link); copied = true; } catch { copied = false; }
      toast(copied ? 'Invitation made, and its link copied.' : 'Invitation made — copy the link from the list.');
    }
    loadInvites();
  });

  async function loadAccounts() {
    const q = $('accounts-q').value.trim();
    const data = await act('GET', `/accounts${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    if (!data) return;
    table('table-accounts', [
      { head: 'E-mail', cell: a => [a.email, ' ', a.online ? tag('in game', 'good') : null, a.keeper ? tag('keeper', 'note') : null, a.blocked ? tag('blocked', 'bad') : null, a.locked ? tag('needs a new password', 'bad') : null] },
      { head: 'Characters', cls: 'wrap', cell: a => a.characters || '—' },
      { head: 'Last here', cell: a => when(a.lastLogin ?? a.createdAt) },
      { head: '', cell: a => [
        a.blocked
          ? button('Unblock', async () => { if (await act('POST', `/accounts/${a.id}/unblock`, {}, 'Unblocked.')) loadAccounts(); })
          : button('Block', async () => {
            const reason = await ask({ title: `Block ${a.email}?`, text: 'Their characters leave the game at once and they cannot sign in until unblocked.', label: 'Reason (shown to them when they try to sign in)', okText: 'Block', danger: true });
            if (reason === null) return;
            if (await act('POST', `/accounts/${a.id}/block`, { reason: reason === true ? '' : reason }, 'Blocked.')) loadAccounts();
          }),
        button(a.keeper ? 'Remove keeper' : 'Make keeper', async () => {
          if (!a.keeper && !(await ask({ title: `Make ${a.email} a keeper?`, text: 'Their characters gain the @ commands inside the game (teleport, grant items, start events). They do not get this page: that needs the keeper password.', okText: 'Make keeper' }))) return;
          if (await act('POST', `/accounts/${a.id}/keeper`, { on: !a.keeper }, a.keeper ? 'No longer a keeper.' : 'Now a keeper.')) loadAccounts();
        }),
        button('New password', async () => {
          if (!(await ask({ title: `Reset the password for ${a.email}?`, text: 'A temporary password is made and shown to you once. They are signed out everywhere.', okText: 'Reset password' }))) return;
          const done = await act('POST', `/accounts/${a.id}/password`, {});
          if (done) await ask({ title: 'Temporary password', text: `${done.temporaryPassword}\n\nPass it to them privately. It is not shown again.`, okText: 'Done' });
        }),
        button('Delete', async () => {
          const typed = await ask({ title: `Delete ${a.email}?`, text: 'The account and all of its characters are removed for good.', label: "Type the account's e-mail address to confirm", okText: 'Delete for ever', danger: true, required: true });
          if (!typed) return;
          if (await act('DELETE', `/accounts/${a.id}`, { confirm: typed }, 'Account deleted.')) { loadAccounts(); loadCharacters(); }
        }),
      ] },
    ], data.accounts, q ? 'No account matches that.' : 'No accounts yet.');
  }
  $('form-accounts').addEventListener('submit', ev => { ev.preventDefault(); loadAccounts(); });

  async function loadCharacters() {
    const q = $('characters-q').value.trim();
    const data = await act('GET', `/characters${q ? `?q=${encodeURIComponent(q)}` : ''}`);
    if (!data) return;
    table('table-characters', [
      { head: 'Name', cell: c => [c.name, ' ', c.online ? tag('in game', 'good') : null] },
      { head: 'Level', cls: 'num', cell: c => String(c.level) },
      { head: 'Was', cell: c => String(c.background).replace(/_/g, ' ') },
      { head: 'Where', cell: c => c.room },
      { head: 'Purse / bank', cls: 'num', cell: c => `${c.coins} / ${c.bank} duits` },
      { head: 'Played', cls: 'num', cell: c => `${c.hours} h` },
      { head: 'Last here', cell: c => when(c.lastActive ?? c.createdAt) },
      { head: 'Account', cell: c => c.account },
    ], data.characters, q ? 'No character matches that.' : 'No characters yet.');
  }
  $('form-characters').addEventListener('submit', ev => { ev.preventDefault(); loadCharacters(); });

  // ─────────────────────────────── Moderation ───────────────────────────────

  async function loadReports() {
    const data = await act('GET', `/reports?status=${$('reports-all').checked ? 'all' : 'open'}`);
    if (!data) return;
    const resolve = (r, status) => async () => {
      const note = await ask({ title: status === 'dismissed' ? 'Dismiss this report?' : 'Mark this report as dealt with?', label: 'Note for the other keepers (optional)', okText: status === 'dismissed' ? 'Dismiss' : 'Resolve' });
      if (note === null) return;
      if (await act('POST', `/reports/${r.id}/resolve`, { status, note: note === true ? '' : note }, 'Done.')) loadReports();
    };
    table('table-reports', [
      { head: 'When', cell: r => when(r.createdAt) },
      { head: 'Against', cell: r => r.target },
      { head: 'From', cell: r => r.reporter },
      { head: 'What they said', cls: 'wrap', cell: r => r.reason },
      { head: 'State', cell: r => [tag(r.status, r.status === 'open' ? 'note' : 'good'), r.note ? h('div', { class: 'dim', text: r.note }) : null] },
      { head: '', cell: r => (r.status === 'open' ? [button('Resolve', resolve(r, 'resolved')), button('Dismiss', resolve(r, 'dismissed'))] : '') },
    ], data.reports, 'Nothing has been reported.');
  }
  $('reports-all').addEventListener('change', loadReports);

  async function loadDiscards() {
    const data = await act('GET', '/discards');
    if (!data) return;
    const restore = d => async () => {
      if (await act('POST', `/discards/${d.id}/restore`, {}, 'Restored to their bank strongbox.')) loadDiscards();
    };
    table('table-discards', [
      { head: 'When', cell: d => when(d.at) },
      { head: 'Who', cell: d => d.character },
      { head: 'What', cell: d => (d.qty > 1 ? `${d.qty} × ${d.item}` : d.item) },
      { head: 'Where', cell: d => d.room },
      { head: 'State', cell: d => (d.restoredAt ? tag('restored', 'good') : tag('gone', 'note')) },
      { head: '', cell: d => (d.restoredAt ? '' : button('Restore', restore(d))) },
    ], data.discards, 'Nothing has been cast away.');
  }

  async function loadChat() {
    const params = new URLSearchParams({ limit: '200' });
    if ($('chat-channel').value) params.set('channel', $('chat-channel').value);
    if ($('chat-q').value.trim()) params.set('q', $('chat-q').value.trim());
    const data = await act('GET', `/chat?${params}`);
    if (!data) return;
    table('table-chat', [
      { head: 'When', cell: l => when(l.at) },
      { head: 'Channel', cell: l => tag(l.channel) },
      { head: 'Who', cell: l => l.name },
      { head: 'Said', cls: 'wrap', cell: l => l.message },
      { head: 'Where', cell: l => l.room ?? '' },
    ], data.lines, 'Nothing has been said that matches.');
  }
  $('form-chat').addEventListener('submit', ev => { ev.preventDefault(); loadChat(); });

  // ─────────────────────────────── The world's definitions ───────────────────────────────

  const editor = { kind: 'items', defs: [], id: null, source: null, shipped: false };

  async function loadWorld() {
    const data = await act('GET', '/world');
    if (!data) return;
    const health = $('world-health');
    health.replaceChildren(
      data.errorCount ? tag(`${data.errorCount} problem(s)`, 'bad') : tag('No problems', 'good'),
      ' ',
      tag(`${data.warningCount} warning(s)`),
      data.errorCount ? h('span', { class: 'dim', text: ` ${data.errors.slice(0, 3).join(' · ')}` }) : '',
    );
    const select = $('world-kind');
    if (!select.options.length) {
      for (const k of data.kinds) select.append(h('option', { value: k.kind, text: `${k.kind} (${k.count})` }));
      select.value = editor.kind;
    } else {
      for (const k of data.kinds) { const opt = [...select.options].find(o => o.value === k.kind); if (opt) opt.textContent = `${k.kind} (${k.count})`; }
    }
    table('table-overrides', [
      { head: 'Kind', cell: o => o.kind },
      { head: 'Id', cell: o => o.id },
      { head: 'What', cell: o => (o.deleted ? tag('removed', 'bad') : tag('changed', 'note')) },
      { head: 'By', cell: o => o.source },
      { head: 'When', cell: o => when(o.updatedAt) },
      { head: '', cell: o => button('Open', () => { $('world-kind').value = o.kind; editor.kind = o.kind; loadKind().then(() => openDef(o.id)); }) },
    ], data.overrides, 'Nothing has been changed: the world is as it shipped.');
    await loadKind();
  }

  async function loadKind() {
    editor.kind = $('world-kind').value || editor.kind;
    const data = await act('GET', `/world/${editor.kind}`);
    if (!data) return;
    editor.defs = data.defs;
    renderDefList();
  }

  function renderDefList() {
    const words = $('world-filter').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const shown = editor.defs.filter(d => words.every(w => `${d.id} ${d.label} ${d.group}`.toLowerCase().includes(w)));
    const nodes = [];
    let group = null;
    for (const d of shown.slice(0, 400)) {
      if (d.group !== group) { group = d.group; if (group) nodes.push(h('li', { class: 'group', text: group })); }
      nodes.push(h('li', {}, h('button', { type: 'button', 'aria-current': d.id === editor.id ? 'true' : undefined, click: () => openDef(d.id) },
        d.label, d.source ? [' ', tag(d.removed ? 'removed' : 'changed', d.removed ? 'bad' : 'note')] : null, h('small', { text: d.id }))));
    }
    if (!shown.length) nodes.push(h('li', { class: 'group', text: 'Nothing matches' }));
    if (shown.length > 400) nodes.push(h('li', { class: 'group', text: `…and ${shown.length - 400} more: narrow the filter` }));
    $('def-list').replaceChildren(...nodes);
  }
  $('world-kind').addEventListener('change', () => { editor.id = null; loadKind(); });
  $('world-filter').addEventListener('input', renderDefList);

  function showProblems(problems) {
    const node = $('def-problems');
    node.replaceChildren(...problems.map(p => h('li', { text: p })));
    node.hidden = problems.length === 0;
  }

  async function openDef(id) {
    const data = await act('GET', `/world/${editor.kind}/${encodeURIComponent(id)}`);
    if (!data) return;
    editor.id = id;
    editor.source = data.source;
    editor.shipped = data.builtin !== null;
    $('def-id').value = id;
    $('def-json').value = JSON.stringify(data.def ?? data.builtin, null, 2);
    $('def-title').textContent = `${editor.kind} · ${id}`;
    $('def-source').textContent = data.removed ? 'Removed on this page. Revert to bring it back.'
      : data.source && editor.shipped ? `Changed on this page (by ${data.source}). Revert to go back to the shipped version.`
        : data.source ? `Added on this page (by ${data.source}).` : 'As shipped with the game.';
    $('def-revert').disabled = !data.source || !editor.shipped;
    showProblems([]);
    renderDefList();
  }

  $('def-save').addEventListener('click', async () => {
    const id = $('def-id').value.trim();
    let def;
    try { def = JSON.parse($('def-json').value); } catch (e) { showProblems([`This is not valid JSON: ${e.message}`]); return; }
    const res = await api('PUT', `/world/${editor.kind}/${encodeURIComponent(id)}`, { def });
    if (!res.ok) { showProblems(res.data.problems ?? [res.data.error]); if (res.data.problems) toast(res.data.error, true); return; }
    toast(res.data.created ? `Added ${id}.` : `Saved ${id}. It is live now.`);
    await loadWorld();
    openDef(id);
  });

  $('def-revert').addEventListener('click', async () => {
    if (!editor.id) return;
    if (!(await ask({ title: `Revert ${editor.id}?`, text: 'The change made on this page is thrown away and the shipped definition comes back.', okText: 'Revert' }))) return;
    const res = await api('POST', `/world/${editor.kind}/${encodeURIComponent(editor.id)}/revert`, {});
    if (!res.ok) { showProblems(res.data.problems ?? [res.data.error]); return; }
    toast('Reverted.');
    await loadWorld();
    openDef(editor.id);
  });

  $('def-delete').addEventListener('click', async () => {
    const id = $('def-id').value.trim();
    if (!id) return;
    if (!(await ask({ title: `Remove ${id}?`, text: 'It disappears from the game at once. A shipped definition can be brought back with Revert; one added here is gone for good.', okText: 'Remove', danger: true }))) return;
    const res = await api('DELETE', `/world/${editor.kind}/${encodeURIComponent(id)}`);
    if (!res.ok) { showProblems(res.data.problems ?? [res.data.error]); return; }
    toast(`Removed ${id}.`);
    editor.id = null;
    $('def-json').value = '';
    $('def-title').textContent = 'Choose a definition';
    $('def-source').textContent = '';
    loadWorld();
  });

  // ─────────────────────────────── The living world ───────────────────────────────

  async function loadEvents() {
    const data = await act('GET', '/events');
    if (!data) return;
    $('events-paused-row').replaceChildren(
      h('span', { class: data.paused ? 'warn' : 'dim', text: data.paused ? 'Events are paused: nothing opens, by schedule or by the director. ' : 'Events run on their own: the calendar and the director may open them. ' }),
      button(data.paused ? 'Resume events' : 'Pause all events', async () => {
        if (await act('POST', '/events/paused', { paused: !data.paused }, data.paused ? 'Events resumed.' : 'Events paused.')) loadEvents();
      }),
    );
    $('events-active').replaceChildren(...(data.active.length ? data.active.map(a => h('div', { class: 'event-row' },
      h('b', { text: a.name }), ' ', tag(a.kind), ' ', h('span', { class: 'dim', text: `${minutes(a.minutesLeft)} left ` }),
      button('End now', async () => { if (await act('POST', `/events/${a.rowId}/end`, {}, `${a.name} has ended.`)) loadEvents(); }),
      a.scores.length ? h('div', { class: 'scores', text: `Leading: ${a.scores.map(s => `${s.name} ${s.score}`).join(', ')}` }) : null,
    )) : [h('p', { class: 'dim', text: 'No event is running.' })]));
    const select = $('event-id');
    const chosen = select.value;
    select.replaceChildren(...data.defs.map(d => h('option', { value: d.id, text: `${d.name} — ${d.kind}${d.scheduled ? ', on the calendar' : ''}` })));
    if (chosen) select.value = chosen;
    list('events-upcoming', data.upcoming, u => `${u.name} in ${u.inGameHours} game hours`, 'Nothing on the calendar.');
  }

  $('form-event').addEventListener('submit', async ev => {
    ev.preventDefault();
    const hours = $('event-hours').value.trim();
    if (await act('POST', '/events/start', { id: $('event-id').value, ...(hours ? { hours: Number(hours) } : {}) }, 'Event started.')) loadEvents();
  });

  async function loadLiving() {
    const data = await act('GET', '/living');
    if (!data) return;
    if (document.activeElement !== $('director-minutes')) $('director-minutes').value = data.directorMinutes;
    list('director-log', data.directorLog, d => [h('span', { class: 'when', text: when(d.at) }), d.summary || d.applied.join('; ')], 'The director has not acted yet.');
    list('rumors', data.rumors, r => [r.text, h('span', { class: 'when', text: `${r.source} · fades in ${minutes(r.minutesLeft)}` }),
      button('Silence', async () => { if (await act('DELETE', `/rumors/${r.id}`, undefined, 'Rumour silenced.')) loadLiving(); })], 'No rumours are going round.');
    list('bounties', data.bounties, b => [h('b', { text: b.name }), ` — ${b.desc}`, h('span', { class: 'when', text: `${minutes(b.minutesLeft)} left` })], 'No bounties are posted.');
    list('deeds', data.deeds, d => [d.text, h('span', { class: 'when', text: when(d.at) })], 'Nothing of note yet.');
    list('chronicle', data.chronicle, c => String(c), 'The chronicle is empty.');
    $('market').textContent = `Markets (price multipliers)\n${JSON.stringify(data.market, null, 1)}`;
    $('world-flags').textContent = `World flags\n${JSON.stringify(data.worldFlags, null, 1)}`;
  }

  $('form-director').addEventListener('submit', async ev => {
    ev.preventDefault();
    if (await act('POST', '/director', { minutes: Number($('director-minutes').value) }, 'Pace set.')) loadLiving();
  });
  $('btn-beat').addEventListener('click', async () => {
    $('btn-beat').disabled = true;
    const data = await act('POST', '/director', { beat: true });
    $('btn-beat').disabled = false;
    if (!data) return;
    toast(data.by === 'ai' ? 'The AI director has taken a beat.' : 'The built-in director has taken a beat.');
    loadLiving();
    loadEvents();
  });

  $('form-rumor').addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!(await act('POST', '/rumors', { text: $('rumor-text').value }, 'The rumour is abroad.'))) return;
    $('rumor-text').value = '';
    loadLiving();
  });

  // ─────────────────────────────── AI ───────────────────────────────

  function showAi(s) {
    $('ai-provider').value = s.provider;
    $('ai-fields').hidden = s.provider === 'none';
    $('ai-key').value = '';
    $('ai-clear').checked = false;
    $('ai-clear').closest('label').hidden = s.keySource !== 'admin';
    $('ai-key-hint').textContent = !s.hasKey ? 'No key is stored. The key is kept on the server and is never shown again, here or anywhere.'
      : s.keySource === 'environment' ? `Using the key from the server's environment (ending ${s.keyHint}). A key saved here takes its place.`
        : `A key is stored (ending ${s.keyHint}). It is never shown in full. Paste a new one to replace it.`;
    $('ai-endpoint').value = s.baseUrl ?? '';
    $('ai-endpoint-wrap').hidden = s.provider !== 'openai';
    $('ai-model').value = s.model ?? '';
    $('ai-npc').checked = s.npcChat;
    $('ai-director').checked = s.director;
    $('ai-daily').value = s.dailyCap;
    $('ai-hourly').value = s.playerHourlyCap;
    $('ai-usage').textContent = `Today: ${s.usedToday} call(s), ${s.tokensToday.input.toLocaleString()} tokens in and ${s.tokensToday.output.toLocaleString()} out. When the daily allowance is spent, the game carries on with written dialogue and the built-in director.`;
    $('ai-status').replaceChildren(s.ready ? tag('Ready', 'good') : s.provider === 'none' ? tag('Off') : tag('Not ready', 'bad'),
      s.ready ? ` ${s.provider}, model ${s.model}` : s.provider === 'none' ? ' The game is running on written dialogue and the built-in director.' : ` ${s.problem}`);
  }

  async function loadAi() {
    const data = await act('GET', '/ai');
    if (data) showAi(data.settings);
  }

  $('ai-provider').addEventListener('change', () => {
    $('ai-fields').hidden = $('ai-provider').value === 'none';
    $('ai-endpoint-wrap').hidden = $('ai-provider').value !== 'openai';
  });

  $('form-ai').addEventListener('submit', async ev => {
    ev.preventDefault();
    const error = $('ai-error');
    error.hidden = true;
    const body = { provider: $('ai-provider').value };
    if (body.provider !== 'none') {
      const key = $('ai-key').value.trim();
      if (key) body.apiKey = key;
      if ($('ai-clear').checked) body.clearKey = true;
      body.model = $('ai-model').value.trim();
      if (body.provider === 'openai') body.baseUrl = $('ai-endpoint').value.trim();
      body.npcChat = $('ai-npc').checked;
      body.director = $('ai-director').checked;
      if ($('ai-daily').value) body.dailyCap = Number($('ai-daily').value);
      if ($('ai-hourly').value) body.playerHourlyCap = Number($('ai-hourly').value);
    }
    const res = await api('PUT', '/ai', body);
    $('ai-key').value = '';
    if (!res.ok) { error.textContent = res.data.error; error.hidden = false; return; }
    showAi(res.data.settings);
    $('ai-test-result').textContent = '';
    toast('AI settings saved.');
  });

  $('btn-models').addEventListener('click', async () => {
    $('ai-models-note').textContent = 'Asking the provider…';
    const data = await act('GET', '/ai/models');
    if (!data) { $('ai-models-note').textContent = ''; return; }
    $('ai-models').replaceChildren(...data.models.map(m => h('option', { value: m })));
    $('ai-models-note').textContent = data.error ? data.error
      : data.models.length ? `${data.models.length} models found. Click the model box to choose one (save your key first if you have just pasted it).` : 'The provider listed no models.';
  });

  $('btn-ai-test').addEventListener('click', async () => {
    $('btn-ai-test').disabled = true;
    $('ai-test-result').textContent = 'Calling the provider…';
    const data = await act('POST', '/ai/test', {});
    $('btn-ai-test').disabled = false;
    $('ai-test-result').textContent = data ? data.message : '';
    if (data) loadAi();
  });

  // ─────────────────────────────── Server ───────────────────────────────

  async function loadAudit() {
    const data = await act('GET', '/audit?limit=300');
    if (!data) return;
    table('table-audit', [
      { head: 'When', cell: e => when(e.at) },
      { head: 'What', cell: e => String(e.action).replace(/_/g, ' ') },
      { head: 'Details', cls: 'wrap', cell: e => (e.details && e.details !== '{}' ? e.details : '') },
      { head: 'By', cell: e => e.by },
    ], data.entries, 'Nothing yet.');
  }

  $('btn-backup').addEventListener('click', async () => {
    const data = await act('POST', '/backup', {});
    if (data) $('backup-note').textContent = `Copied to ${data.file} on the server.`;
  });

  $('form-password').addEventListener('submit', async ev => {
    ev.preventDefault();
    const error = $('pw-error');
    error.hidden = true;
    const res = await api('POST', '/password', { current: $('pw-current').value, next: $('pw-next').value });
    if (!res.ok) {
      if (res.status === 401) return;
      error.textContent = res.data.error;
      error.hidden = false;
      return;
    }
    setToken(res.data.token);
    $('pw-current').value = '';
    $('pw-next').value = '';
    toast('Keeper password changed.');
  });

  // Keep the lists that change by themselves fresh while they are on screen.
  setInterval(() => {
    if ($('view-desk').hidden || document.hidden || $('dlg-confirm').open) return;
    if (currentTab === 'overview') { loadOverview(); loadPlayers(); }
  }, 20000);

  // ─────────────────────────────── Start ───────────────────────────────

  (async () => {
    if (!token) { showLogin(); return; }
    const res = await api('GET', '/overview');
    if (res.ok) showDesk();
  })();
})();
