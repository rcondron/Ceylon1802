/* Ceylon 1802 — the player's page. No framework and no build step: this file is served as it is.
   Text from the server is never inserted as HTML; everything is built from text nodes. */
'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  /** localStorage may be unavailable (private windows, strict settings); the game still works without it. */
  const saved = {
    get(key) { try { return localStorage.getItem(`ceylon1802.${key}`); } catch { return null; } },
    set(key, value) { try { if (value === null) localStorage.removeItem(`ceylon1802.${key}`); else localStorage.setItem(`ceylon1802.${key}`, value); } catch { /* not kept */ } },
  };

  const state = {
    token: saved.get('token'),
    meta: null,
    account: null,
    characterId: null,
    ws: null,
    wanted: false,      // we mean to be connected
    ready: false,       // the server has let us in
    retry: 0,
    retryTimer: 0,
    roomId: null,
    history: [],
    historyAt: -1,
    stick: true,        // keep the log scrolled to the newest line
    view: null,         // which screen is showing: sign, chars, account or game
    newChar: false,     // the player has opened the form for another character
    back: 'chars',      // where the account screen was opened from
  };

  // ─────────────────────────────── Talking to the server ───────────────────────────────

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch(path, {
        method,
        headers: { 'content-type': 'application/json', ...(state.token ? { authorization: `Bearer ${state.token}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      return { ok: false, status: 0, data: { error: 'The server cannot be reached. Check your connection and try again.' } };
    }
    let data = null;
    try { data = await res.json(); } catch { data = null; }
    if (!res.ok && (!data || typeof data.error !== 'string')) data = { error: `Something went wrong (${res.status}).` };
    return { ok: res.ok, status: res.status, data };
  }

  function setToken(token) {
    state.token = token;
    saved.set('token', token);
  }

  // ─────────────────────────────── Views ───────────────────────────────

  const VIEWS = ['sign', 'chars', 'account', 'invite', 'settings', 'game'];
  /** The pages reached from the name menu in the game, or from the foot of the list of characters. */
  const PAGE_TITLES = { account: 'Your account', invite: 'Invite a friend', settings: 'Settings' };

  function show(view) {
    // Leaving the list of characters folds away the form for another one.
    if (view !== 'chars') state.newChar = false;
    for (const name of VIEWS) $(`view-${name}`).hidden = name !== view;
    state.view = view;
    if (view !== 'game') document.title = PAGE_TITLES[view] ? `${PAGE_TITLES[view]} — Ceylon 1802` : 'Ceylon 1802';
    window.scrollTo(0, 0);
  }

  function fail(id, message) {
    const node = $(id);
    node.textContent = message || '';
    node.hidden = !message;
  }

  /** Disable a form's button while a request is under way, so that a double tap does nothing twice. */
  async function busy(form, work) {
    const button = form.querySelector('button[type="submit"]');
    if (button.disabled) return;
    button.disabled = true;
    try { await work(); } finally { button.disabled = false; }
  }

  // ─────────────────────────────── Signing in ───────────────────────────────

  function pickTab(which) {
    const login = which === 'login';
    $('tab-login').setAttribute('aria-selected', String(login));
    $('tab-register').setAttribute('aria-selected', String(!login));
    $('form-login').hidden = !login;
    $('form-register').hidden = login;
    fail('login-error');
    fail('register-error');
  }

  async function loadMeta() {
    const res = await api('GET', '/api/meta');
    if (!res.ok) { $('meta-line').textContent = res.data.error; return; }
    state.meta = res.data;
    $('tab-register').hidden = !res.data.openRegistration;
    $('invite-only').hidden = !!res.data.openRegistration;
    $('invite-only-text').textContent = res.data.playerInvites
      ? 'New accounts are by invitation only. Anyone who already plays can send you a link, which works once.'
      : 'New accounts are by invitation only. Ask the keepers of this island for one.';
    // The same facts, as a player sees them on the page for inviting a friend.
    const open = !!res.data.openRegistration;
    $('inv-intro').textContent = !res.data.playerInvites
      ? 'New players come by invitation, and on this island the keepers send them. Ask a keeper to invite your friend.'
      : open ? 'Bring a friend to the island. Each link you make lets one person create an account, once.'
        : 'Nobody finds this island by accident: a new player needs an invitation from someone who already plays. Each link you make lets one person create an account, once.';
    const n = res.data.online;
    $('meta-line').textContent = `${n === 0 ? 'Nobody is' : n === 1 ? 'One traveller is' : `${n} travellers are`} abroad in the island just now.`;
    renderBackgrounds();
  }

  function renderBackgrounds() {
    const list = $('background-list');
    list.replaceChildren();
    (state.meta?.backgrounds ?? []).forEach((b, i) => {
      const label = el('label', 'background');
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'background';
      radio.value = b.id;
      radio.checked = i === 0;
      label.append(radio, el('b', '', b.name), el('span', '', b.desc));
      list.append(label);
    });
  }

  $('tab-login').addEventListener('click', () => pickTab('login'));
  $('tab-register').addEventListener('click', () => pickTab('register'));

  /** An invitation pasted whole ("https://…/join/abc", "…/join?code=abc") or as the bare code. */
  function inviteCode(pasted) {
    const text = pasted.trim();
    const found = /[?&]code=([^&#\s]+)/.exec(text) ?? /\/(?:join|invite)\/([^/?#\s]+)/.exec(text);
    let code = found ? found[1] : text;
    try { code = decodeURIComponent(code); } catch { /* use it as it is */ }
    return /^[A-Za-z0-9_-]{16,128}$/.test(code) ? code : null;
  }

  $('form-code').addEventListener('submit', ev => {
    ev.preventDefault();
    const code = inviteCode($('code-input').value);
    if (!code) { fail('code-error', 'That does not look like an invitation. Paste the whole link you were sent, or just its code.'); return; }
    fail('code-error');
    location.assign(`/join/${encodeURIComponent(code)}`);
  });

  $('form-login').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target, async () => {
      fail('login-error');
      const res = await api('POST', '/api/login', { email: $('login-email').value.trim(), password: $('login-password').value });
      if (!res.ok) { fail('login-error', res.data.error); return; }
      $('login-password').value = '';
      signedIn(res.data);
    });
  });

  $('form-register').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target, async () => {
      fail('register-error');
      const res = await api('POST', '/api/register', { email: $('register-email').value.trim(), password: $('register-password').value });
      if (!res.ok) { fail('register-error', res.data.error); return; }
      $('register-password').value = '';
      signedIn(res.data);
    });
  });

  function signedIn(data) {
    setToken(data.token);
    state.account = { email: data.email, isAdmin: data.isAdmin, since: data.since, characters: data.characters, maxCharacters: data.maxCharacters };
    renderAccount();
    show('chars');
  }

  function signedOut(message) {
    disconnect();
    setToken(null);
    state.account = null;
    pickTab('login');
    show('sign');
    if (message) fail('login-error', message);
    loadMeta();
  }

  async function loadAccount() {
    const res = await api('GET', '/api/me');
    if (!res.ok) { signedOut(res.status === 401 ? '' : res.data.error); return false; }
    state.account = res.data;
    renderAccount();
    return true;
  }

  // ─────────────────────────────── Characters ───────────────────────────────

  function renderAccount() {
    const account = state.account;
    $('account-email').textContent = account.email;
    $('link-admin').hidden = !account.isAdmin;
    const list = $('char-list');
    list.replaceChildren();
    for (const c of account.characters) {
      const item = el('li', 'char');
      const meta = `Level ${c.level} ${c.background.toLowerCase()}${c.title ? `, ${c.title}` : ''} · ${c.place}${c.online ? ' · in the game now' : ''}`;
      const enter = el('button', 'btn primary', 'Enter');
      enter.type = 'button';
      enter.addEventListener('click', () => enterGame(c.id));
      const remove = el('button', 'link', 'Delete');
      remove.type = 'button';
      remove.addEventListener('click', () => askDelete(c));
      const actions = el('div', 'char-actions');
      actions.append(enter, remove);
      item.append(el('span', 'char-name', c.name), actions, el('span', 'char-meta', meta));
      list.append(item);
    }
    $('char-none').hidden = account.characters.length > 0;
    renderNewChar();
    renderAccountFacts();
  }

  /**
   * The form for a new character stands open until the player has one. After that it is folded away
   * under a link, and once the account holds as many characters as it may, a note takes the link's place.
   */
  function renderNewChar() {
    const account = state.account;
    const count = account.characters.length;
    const room = count < (account.maxCharacters ?? Infinity);
    const open = room && (count === 0 || state.newChar);
    $('new-char').hidden = !open;
    $('new-char-open').hidden = !room || open;
    $('new-char-cancel').hidden = count === 0;
    $('char-full').hidden = room;
  }

  $('btn-new-char').addEventListener('click', () => {
    state.newChar = true;
    renderNewChar();
    $('char-name').focus({ preventScroll: true });
    $('new-char').scrollIntoView({ block: 'start' });
  });
  $('btn-new-char-cancel').addEventListener('click', () => {
    state.newChar = false;
    fail('char-error');
    renderNewChar();
    $('btn-new-char').focus();
  });

  $('form-char').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target, async () => {
      fail('char-error');
      const background = document.querySelector('input[name="background"]:checked')?.value ?? '';
      const handed = document.querySelector('#form-char input[name=handed]:checked')?.value ?? 'right';
      const res = await api('POST', '/api/characters', { name: $('char-name').value.trim(), background, handed });
      if (!res.ok) { fail('char-error', res.data.error); return; }
      state.account.characters = res.data.characters;
      $('char-name').value = '';
      renderAccount();
      enterGame(res.data.id);
    });
  });

  let deleting = null;
  function askDelete(character) {
    deleting = character;
    $('del-name').textContent = character.name;
    $('del-confirm').value = '';
    fail('del-error');
    $('dlg-delete').showModal();
  }
  $('form-delete').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target, async () => {
      const res = await api('DELETE', `/api/characters/${encodeURIComponent(deleting.id)}`, { confirm: $('del-confirm').value });
      if (!res.ok) { fail('del-error', res.data.error); return; }
      state.account.characters = res.data.characters;
      renderAccount();
      $('dlg-delete').close();
    });
  });

  $('btn-password').addEventListener('click', () => {
    $('pw-current').value = '';
    $('pw-next').value = '';
    fail('pw-error');
    $('dlg-password').showModal();
  });
  $('form-password').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target, async () => {
      const res = await api('POST', '/api/password', { current: $('pw-current').value, next: $('pw-next').value });
      if (!res.ok) { fail('pw-error', res.data.error); return; }
      setToken(res.data.token);
      $('dlg-password').close();
    });
  });
  for (const button of document.querySelectorAll('dialog [data-close]')) {
    button.addEventListener('click', () => button.closest('dialog').close());
  }

  for (const id of ['btn-signout', 'btn-signout-account']) {
    $(id).addEventListener('click', async () => {
      await api('POST', '/api/logout');
      signedOut();
    });
  }

  // ─────────────────────────────── The account, and inviting friends ───────────────────────────────

  const SHARE_LINE = 'Come and join me in Ceylon 1802, a multiplayer text adventure on the island of cinnamon, gems and kings. This link is yours alone and works once:';

  const day = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

  function renderAccountFacts() {
    const account = state.account;
    if (!account) return;
    $('acct-email').textContent = account.email;
    $('acct-since').textContent = account.since ? day(account.since) : 'before records were kept';
  }

  /** Account, invitations and settings open from the character list or from inside the game; the game stays connected behind them. */
  function openPage(view, from) {
    state.back = from;
    for (const button of document.querySelectorAll('[data-back]')) {
      button.textContent = from === 'game' ? 'Back to the game' : 'Back to your characters';
    }
    if (view === 'account') renderAccountFacts();
    if (view === 'settings') renderSettings();
    show(view);
    if (view === 'invite') { fail('inv-error'); loadInvites(); }
    $(`view-${view}`).querySelector('h1').focus?.();
  }

  for (const button of document.querySelectorAll('#view-chars [data-page]')) {
    button.addEventListener('click', () => openPage(button.dataset.page, 'chars'));
  }
  for (const button of document.querySelectorAll('[data-back]')) {
    button.addEventListener('click', () => {
      if (state.back === 'game' && state.wanted) {
        show('game');
        log.scrollTop = log.scrollHeight;
        $('btn-me').focus();
      } else {
        backToCharacters();
      }
    });
  }

  /** Tell a screen reader what has just happened; the short pause makes a repeated message be read again. */
  function announce(text) {
    const live = $('inv-live');
    live.textContent = '';
    setTimeout(() => { live.textContent = text; }, 40);
  }

  async function loadInvites() {
    const res = await api('GET', '/api/invites');
    if (res.status === 401) { signedOut('Please sign in again.'); return; }
    if (!res.ok) { fail('inv-error', res.data.error); return; }
    showInvites(res.data);
  }

  function selectText(node) {
    const range = document.createRange();
    range.selectNodeContents(node);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }

  /** Copy a link; where the browser will not do it for us, leave the link selected and say so. */
  async function copyLink(link, shown, button, note) {
    let copied = false;
    try { await navigator.clipboard.writeText(link); copied = true; } catch { /* no permission, or an older browser */ }
    if (!copied) {
      selectText(shown);
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      if (copied) window.getSelection().removeAllRanges();
    }
    const said = copied ? 'The link has been copied.' : 'The link could not be copied for you. It is selected above: copy it by hand.';
    button.textContent = copied ? 'Copied' : 'Copy link';
    note.textContent = copied ? '' : said;
    note.hidden = copied;
    announce(said);
    if (copied) setTimeout(() => { button.textContent = 'Copy link'; }, 2500);
  }

  /** The phone's own share sheet, where the browser has one: it reaches every messaging app the player uses. */
  function shareSheet(link) {
    if (typeof navigator.share !== 'function') return null;
    const sheet = el('button', 'btn', 'Share…');
    sheet.type = 'button';
    sheet.addEventListener('click', async () => {
      try { await navigator.share({ title: 'An invitation to Ceylon 1802', text: SHARE_LINE, url: link }); } catch { /* closed without choosing */ }
    });
    return sheet;
  }

  /** Other ways to pass a link on: e-mail, a text message and the common chat apps, each opened with the message already written. */
  function shareRow(link) {
    const row = el('div', 'share');
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Send this link');
    const enc = encodeURIComponent;
    const message = `${SHARE_LINE} ${link}`;
    const ways = [
      ['E-mail', `mailto:?subject=${enc('An invitation to Ceylon 1802')}&body=${enc(`${SHARE_LINE}\n\n${link}\n`)}`, false],
      ['Text message', `sms:?&body=${enc(message)}`, false],
      ['WhatsApp', `https://wa.me/?text=${enc(message)}`, true],
      ['Telegram', `https://t.me/share/url?url=${enc(link)}&text=${enc(SHARE_LINE)}`, true],
    ];
    for (const [label, href, outside] of ways) {
      const a = el('a', 'btn small', label);
      a.href = href;
      if (outside) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      row.append(a);
    }
    return row;
  }

  function inviteNode(invite, fresh) {
    const item = el('li', 'invite');
    item.dataset.status = invite.status;
    const remover = (label, done) => {
      const button = el('button', 'link', label);
      button.type = 'button';
      button.addEventListener('click', async () => {
        if (button.disabled) return;
        button.disabled = true;
        const res = await api('DELETE', `/api/invites/${encodeURIComponent(invite.id)}`);
        if (!res.ok) { button.disabled = false; fail('inv-error', res.data.error); loadInvites(); return; }
        fail('inv-error');
        showInvites(res.data);
        announce(done);
        $('btn-invite').focus();
      });
      return button;
    };
    if (invite.status === 'waiting') {
      if (fresh) item.dataset.fresh = '';
      const left = Math.max(1, Math.ceil((new Date(invite.expiresAt).getTime() - Date.now()) / 86400000));
      item.append(el('p', 'invite-state', `Waiting for a friend. It works once, and is good for ${left === 1 ? 'one more day' : `${left} more days`}.`));
      // The whole link, in full, where it can be read and selected by hand.
      const shown = el('span', 'invite-url-text', invite.link);
      const url = el('p', 'invite-url');
      url.append(el('span', 'visually-hidden', 'Invitation link: '), shown);
      const note = el('p', 'invite-note');
      note.hidden = true;
      const copy = el('button', 'btn primary', 'Copy link');
      copy.type = 'button';
      copy.addEventListener('click', () => copyLink(invite.link, shown, copy, note));
      const actions = el('div', 'invite-actions');
      const sheet = shareSheet(invite.link);
      actions.append(copy, ...(sheet ? [sheet] : []));
      item.append(url, actions, note, el('p', 'share-label', 'Or send it by'), shareRow(invite.link), remover('Withdraw this link', 'The link has been withdrawn. It no longer works.'));
    } else if (invite.status === 'joined') {
      const friend = invite.closed ? 'That account has since been closed.'
        : invite.joinedAs ? `Your friend plays as ${invite.joinedAs}.` : 'Your friend has not made a character yet.';
      item.append(el('p', 'invite-state', `Taken up on ${day(invite.joinedAt)}. ${friend}`));
    } else {
      item.append(el('p', 'invite-state', `Ran out on ${day(invite.expiresAt)} without being used.`), remover('Clear away', 'Cleared away.'));
    }
    return item;
  }

  function showInvites(data, freshId) {
    const list = $('inv-list');
    list.replaceChildren(...data.invites.map(invite => inviteNode(invite, invite.id === freshId)));
    const { limit, waiting, joined, days } = data;
    const button = $('btn-invite');
    button.hidden = limit === 0;
    button.disabled = !data.canInvite;
    const came = joined === 0 ? '' : joined === 1 ? ' One friend has joined by your invitation.' : ` ${joined} friends have joined by your invitation.`;
    $('inv-count').textContent = limit === 0
      ? came.trim()
      : `${waiting} of ${limit} links waiting to be used${waiting >= limit ? ': withdraw one, or wait for a friend to take theirs up, before making another' : ''}. A link is good for ${days} days.${came}`;
    if (freshId) {
      // The new link comes into view with its Copy button ready under the finger or the Enter key.
      const copy = list.querySelector('[data-fresh] .invite-actions .btn');
      if (copy) {
        copy.scrollIntoView({ block: 'center' });
        copy.focus();
      }
    }
  }

  $('btn-invite').addEventListener('click', async () => {
    const button = $('btn-invite');
    if (button.disabled) return;
    button.disabled = true;
    fail('inv-error');
    const res = await api('POST', '/api/invites');
    if (!res.ok) {
      fail('inv-error', res.data.error);
      await loadInvites();
      return;
    }
    showInvites(res.data, res.data.made);
    announce('A new link is ready. Copy it, or send it with the buttons beside it.');
  });

  // ─────────────────────────────── The log ───────────────────────────────

  const log = $('log');
  const MAX_LINES = 700;

  // ── Names: players in one colour, the island's people in another ──
  const names = { players: new Set(), npcs: [], re: null };
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function learnNames(data) {
    if (!data.add) names.players.clear();
    for (const n of data.players ?? []) names.players.add(n);
    if (data.npcs) names.npcs = data.npcs;
    const players = [...names.players].sort((a, b) => b.length - a.length).map(escapeRe);
    // A description or title may open a sentence ("A stout gentleman…", "The Venerable…"): its first letter goes either way.
    const npcs = [...names.npcs].filter(Boolean).sort((a, b) => b.length - a.length)
      .map(n => `[${n[0].toUpperCase()}${n[0].toLowerCase()}]${escapeRe(n.slice(1))}`);
    const parts = [];
    if (players.length) parts.push(`(${players.join('|')})`); else parts.push('(?!)');
    if (npcs.length) parts.push(`(${npcs.join('|')})`); else parts.push('(?!)');
    names.re = new RegExp(`(?<![\\w'’-])(?:${parts.join('|')})(?![\\w'’-])`, 'g');
  }
  /** Plain text, with the names in it picked out. */
  function addText(node, text) {
    if (!names.re || !text) { node.append(text); return; }
    let at = 0;
    names.re.lastIndex = 0;
    for (let m; (m = names.re.exec(text));) {
      if (m.index > at) node.append(text.slice(at, m.index));
      node.append(el('span', m[1] ? 'name-pc' : 'name-npc', m[0]));
      at = m.index + m[0].length;
    }
    if (at < text.length) node.append(text.slice(at));
  }

  /** `**bold**` and `*italic*`, nested either way. Anything unbalanced is shown exactly as written. */
  function inline(text, parent) {
    const root = document.createDocumentFragment();
    const stack = [root];
    let buf = '';
    const top = () => stack[stack.length - 1];
    const flush = () => { if (buf) { addText(top(), buf); buf = ''; } };
    const toggle = tag => {
      flush();
      if (top().nodeName === tag) { stack.pop(); return true; }
      if (stack.some(n => n.nodeName === tag)) return false; // crossed markers
      const node = document.createElement(tag);
      top().append(node);
      stack.push(node);
      return true;
    };
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== '*') { buf += text[i]; continue; }
      const bold = text[i + 1] === '*';
      if (!toggle(bold ? 'B' : 'I')) { addText(parent, text); return; }
      if (bold) i++;
    }
    flush();
    if (stack.length > 1) { addText(parent, text); return; }
    parent.append(root);
  }

  /** Lines of prose, with ``` fenced blocks kept in fixed-width type for the tables the game prints. */
  function format(text, parent) {
    const lines = text.split('\n');
    let pre = null;
    let para = [];
    const flushPara = () => {
      if (!para.length) return;
      inline(para.join('\n'), parent);
      para = [];
    };
    for (const line of lines) {
      if (line.trim() === '```') {
        if (pre) { pre = null; continue; }
        flushPara();
        pre = el('pre');
        parent.append(pre);
        continue;
      }
      if (pre) {
        if (pre.childNodes.length) pre.append('\n');
        inline(line, pre);
      } else {
        para.push(line);
      }
    }
    flushPara();
  }

  function addLine(type, text) {
    if (!text) return null;
    const node = el('div', `m m-${type}`);
    if (type === 'room') {
      const m = /^\*\*(.+?)\*\*\n?/.exec(text);
      if (m) {
        node.append(el('span', 'title', m[1]));
        text = text.slice(m[0].length);
      }
      // Each line of the room wears its own colour: the description, the things
      // standing about, the actions on offer (italic), and the ways on in green.
      const lines = text.split('\n');
      lines.forEach((line, i) => {
        if (!line.trim()) return;
        // The ways line: plain text, with only the ways themselves picked out in green.
        const ways = /^\*\*Ways on:\*\* (.*?)\.(?: \*\*Also:\*\* (.*?)\.)?$/.exec(line);
        if (ways) {
          const d = el('div', 'ln ln-ways');
          // Each way is tappable: a direction walks it, a named way is taken with GO.
          const list = (names, go) => names.split(', ').forEach((n, j) => {
            if (j) d.append(', ');
            const w = el('span', 'way', n);
            w.addEventListener('click', () => send(go ? `go ${n}` : n));
            d.append(w);
          });
          d.append(el('b', '', 'Ways on:'), ' ');
          if (ways[1] === 'none') d.append('none'); else list(ways[1], false);
          d.append('.');
          if (ways[2]) { d.append(' ', el('b', '', 'Also:'), ' '); list(ways[2], true); d.append('.'); }
          node.append(d);
          return;
        }
        // The company line: each soul coloured by kind — player, islander or creature.
        const also = /^Also here: (.*)\.$/.exec(line);
        if (also) {
          const d = el('div', 'ln');
          d.append(el('b', '', 'Also here:'), ' ');
          also[1].split(', ').forEach((e, j) => {
            if (j) d.append(', ');
            const m = /^(.*?)(?:\s*\*\*(\[[!?]\])\*\*)?(\s*\(.*\))?$/.exec(e) || [e, e];
            const base = m[1];
            const low = base.toLowerCase();
            let cls = 'name-mob';
            if (names.players.has(base) || names.players.has(base.split(' (')[0])) cls = 'name-pc';
            else if (names.npcs.some(n => n && n.toLowerCase() === low)) cls = 'name-npc';
            const who = el('span', cls, base);
            // A tap on a name: creatures are squared up to, corpses searched, people readied for a question.
            const plain = base.replace(/^(a|an|the) /i, '');
            if (cls === 'name-mob') who.dataset.cmd = /^dead /i.test(plain) ? `search ${plain}` : `attack ${plain}`;
            else who.dataset.fill = `ask ${base} `;
            d.append(who);
            if (m[2]) d.append(' ', el('b', '', m[2]));
            if (m[3]) d.append(m[3]);
          });
          d.append('.');
          node.append(d);
          return;
        }
        // The things worth picking up: the label plain, each item named in brass; a tap starts GET.
        const itemsLine = /^Items: (.*?)\.?$/.exec(line);
        if (itemsLine) {
          const d = el('div', 'ln ln-items');
          d.append(el('b', '', 'Items:'), ' ');
          itemsLine[1].split(', ').forEach((n, j) => {
            if (j) d.append(', ');
            if (n === 'and more besides') { d.append(n); return; }
            const it = el('span', 'item', n);
            it.dataset.fill = `get ${n.replace(/^(a|an|the|some) /i, '')}`;
            d.append(it);
          });
          d.append('.');
          node.append(d);
          return;
        }
        let cls = 'ln';
        if (/^Items:/.test(line)) cls += ' ln-items';
        else if (/^\(.*\)$/.test(line) || /\([A-Z][A-Z0-9 <>:,.''-]*\)[.!]?\s*$/.test(line)) cls += ' ln-act';
        else if (i === 0 || (i === 1 && lines[0].startsWith('**'))) cls += ' ln-desc';
        const d = el('div', cls);
        inline(line, d);
        node.append(d);
      });
    } else {
      format(text, node);
    }
    log.append(node);
    while (log.childElementCount > MAX_LINES) log.firstElementChild.remove();
    if (state.stick) log.scrollTop = log.scrollHeight;
    else $('btn-more').hidden = false;
    return node;
  }

  log.addEventListener('scroll', () => {
    state.stick = log.scrollHeight - log.scrollTop - log.clientHeight < 48;
    if (state.stick) $('btn-more').hidden = true;
  });
  $('btn-more').addEventListener('click', () => {
    log.scrollTop = log.scrollHeight;
    $('btn-more').hidden = true;
  });

  // ─────────────────────────────── The connection ───────────────────────────────

  function setConn(stateName, label) {
    $('conn').dataset.state = stateName;
    $('conn').setAttribute('aria-label', label);
  }

  function enterGame(characterId) {
    state.characterId = characterId;
    state.wanted = true;
    state.retry = 0;
    state.roomId = null;
    log.replaceChildren();
    state.exits = [];
    show('game');
    connect();
    if (saved.get('map') && matchMedia('(min-width: 62rem)').matches) openMap();
    if (matchMedia('(min-width: 62rem)').matches) $('cmd').focus();
  }

  function connect() {
    clearTimeout(state.retryTimer);
    if (!state.wanted) return;
    setConn('wait', 'Connecting');
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    state.ws = ws;
    state.ready = false;
    ws.addEventListener('open', () => {
      ws.send(JSON.stringify({ type: 'auth', token: state.token, characterId: state.characterId }));
    });
    ws.addEventListener('message', ev => {
      if (state.ws !== ws) return;
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg && typeof msg === 'object') handle(msg);
    });
    ws.addEventListener('close', () => {
      if (state.ws !== ws) return;
      state.ws = null;
      state.ready = false;
      if (!state.wanted) return;
      setConn('off', 'Not connected');
      if (state.retry === 0) addLine('note', 'The connection has dropped. Trying to reach the island again…');
      const wait = Math.min(15000, 1000 * 2 ** Math.min(state.retry, 4));
      state.retry++;
      state.retryTimer = setTimeout(connect, wait);
    });
    ws.addEventListener('error', () => { /* 'close' follows */ });
  }

  function disconnect() {
    state.wanted = false;
    clearTimeout(state.retryTimer);
    const ws = state.ws;
    state.ws = null;
    state.ready = false;
    if (ws) { try { ws.close(); } catch { /* already closed */ } }
  }

  /** The server closed the connection on purpose: say why, and offer the way back. */
  function farewell(reason) {
    disconnect();
    setConn('off', 'Not connected');
    if (reason === 'quit') { backToCharacters(); return; }
    const node = addLine('note', '');
    const holder = node ?? el('div', 'm m-note');
    if (!node) log.append(holder);
    const button = el('button', 'btn small', 'Back to your characters');
    button.type = 'button';
    button.addEventListener('click', backToCharacters);
    holder.append(button);
    log.scrollTop = log.scrollHeight;
  }

  async function backToCharacters() {
    disconnect();
    closeMenu();
    closeDrawer();
    closeMap(false, true); // leaving the game keeps the choice for next time
    if (!(await loadAccount())) return;
    // Someone reading one of the pages is left there; its way back now leads to the characters.
    if (PAGE_TITLES[state.view] && state.back === 'game') {
      state.back = 'chars';
      for (const button of document.querySelectorAll('[data-back]')) button.textContent = 'Back to your characters';
    } else {
      show('chars');
    }
  }

  function handle(msg) {
    const data = msg.data && typeof msg.data === 'object' ? msg.data : null;
    if (data?.auth === false) { signedOut(msg.content || 'Please sign in again.'); return; }
    if (data?.ready) {
      state.ready = true;
      state.retry = 0;
      setConn('on', 'Connected');
      return;
    }
    if (msg.type === 'vitals') { if (data) showVitals(data); return; }
    if (msg.type === 'cooldown') { if (data?.ms) showCooldown(data.ms); return; }
    if (data?.names) { learnNames(data.names); return; }
    if (data?.commands) {
      const seen = new Set();
      state.library = data.commands.filter(c => !seen.has(c.name) && seen.add(c.name));
      renderActions();
      return;
    }
    let node = null;
    if (typeof msg.content === 'string' && msg.content) node = addLine(typeof msg.type === 'string' ? msg.type : 'text', msg.content);
    if (data?.room) showRoom(data.room);
    if (data?.topics) linkCommands(node, data.topics.map(t => ({ label: t, cmd: `ask ${data.npc} about ${t}` })));
    if (data?.help) linkCommands(node, data.help.map(h => ({ label: h.title, cmd: `help ${h.id}` })));
    if (data?.bye) farewell(data.bye);
  }

  function send(input, echo = true) {
    const line = input.trim();
    if (!line) return;
    if (!state.ws || state.ws.readyState !== WebSocket.OPEN || !state.ready) {
      addLine('note', 'Not connected just now — your words were not sent.');
      return;
    }
    if (echo) addLine('echo', line);
    state.stick = true;
    log.scrollTop = log.scrollHeight;
    $('btn-more').hidden = true;
    state.ws.send(JSON.stringify({ type: 'command', input: line }));
  }

  // ─────────────────────────────── What the server tells us about ───────────────────────────────

  const pct = (value, max) => `${max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0}%`;

  // The recovery strip: a countdown bar over the foot of the story that empties and disappears.
  let cooldownTimer = null;
  function showCooldown(ms) {
    const wrap = $('cooldown');
    const fill = $('cooldown-fill');
    const secs = $('cooldown-secs');
    const until = Date.now() + ms;
    const paint = () => {
      const left = until - Date.now();
      if (left <= 0) { wrap.hidden = true; clearInterval(cooldownTimer); cooldownTimer = null; return; }
      fill.style.width = `${Math.max(0, Math.min(100, (left / ms) * 100))}%`;
      secs.textContent = `${Math.ceil(left / 1000)}s`;
    };
    wrap.hidden = false;
    clearInterval(cooldownTimer);
    paint();
    cooldownTimer = setInterval(paint, 80);
  }

  /** The full account of the player's condition, shown when the bar above the story is tapped. */
  function renderHudDetails() {
    const v = state.vitals;
    const box = $('hud-details');
    if (!v || box.hidden) return;
    // Small gauge cards in a wrapping grid: label, a short bar, and its number beneath.
    const gauges = el('div', 'hd-gauges');
    const gauge = (label, cls, value, max, text) => {
      const meter = el('span', `meter ${cls}`);
      const fill = document.createElement('i');
      fill.style.width = pct(value, max);
      meter.append(fill);
      const card = el('div', 'hd-g');
      card.append(el('span', 'hd-lab', label), meter, el('span', 'hd-num', text));
      gauges.append(card);
    };
    gauge('Health', 'hp', v.hp, v.hpMax, `${v.hp} of ${v.hpMax}`);
    gauge('Stamina', 'sp', v.sp, v.spMax, `${v.sp} of ${v.spMax}`);
    gauge('Focus', 'fp', v.fp, v.fpMax, `${v.fp} of ${v.fpMax}`);
    gauge(`Level ${v.level}`, 'xp', v.xp, v.xpNext, `${v.xp} of ${v.xpNext} xp`);
    gauge('Carrying', 'wt', v.weight, v.cap, `${v.weight} of ${v.cap} lb`);
    // The ledger beneath: purse, condition, company.
    const info = el('div', 'hd-info');
    const row = (k, val) => info.append(el('span', 'k', k), el('span', 'v', String(val)));
    row('Purse', `\u{1FA99} ${v.purse}`);
    if (v.down) row('State', 'senseless');
    else if (v.hidden) row('State', 'hidden');
    else if (v.pose && v.pose !== 'standing') row('State', v.pose);
    for (const s of v.statuses ?? []) row(`${s.icon || (s.good ? '\u2728' : '\u26a0\ufe0f')} ${s.name}`, s.desc || '');
    const party = v.party ?? [];
    if (party.length) row('Company', party.map(m => `${m.name} (${Math.max(0, Math.min(100, m.pct))}% health)`).join(', '));
    box.replaceChildren(gauges, info);
    // Skills as a wrapping shelf of tokens; a tap opens the skill's help page.
    const skills = v.skills ?? [];
    if (skills.length || v.points > 0) {
      const shelf = el('div', 'hd-skills');
      shelf.append(el('span', 'hd-lab', 'Skills'));
      for (const s of skills) {
        const pill = el('span', 'hd-skill', `${s.name} `);
        pill.append(el('b', '', String(s.rank)));
        pill.dataset.cmd = `help train ${s.name.toLowerCase()}`;
        pill.title = `Help on ${s.name}`;
        shelf.append(pill);
      }
      if (v.points > 0) shelf.append(el('div', 'hd-train', `${v.points} training point${v.points === 1 ? '' : 's'} to spend with a teacher (HELP TRAIN)`));
      box.append(shelf);
    }
  }

  $('hud').addEventListener('click', (e) => {
    if (e.target.closest('#statuses') || e.target.closest('#hud-details')) return;
    toggleHudDetails();
  });
  $('hud').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    toggleHudDetails();
  });
  function toggleHudDetails() {
    const box = $('hud-details');
    box.hidden = !box.hidden;
    $('hud').setAttribute('aria-expanded', String(!box.hidden));
    if (!box.hidden) renderHudDetails();
  }

  function showVitals(v) {
    state.vitals = v;
    renderHudDetails();
    for (const [key, label, value, max] of [['hp', 'Health', v.hp, v.hpMax], ['sp', 'Stamina', v.sp, v.spMax], ['fp', 'Focus', v.fp, v.fpMax]]) {
      $(`hud-${key}`).style.width = pct(value, max);
      $(`hud-${key}-m`).title = `${label} ${value} of ${max}`;
    }
    const state_ = v.down ? 'senseless · ' : v.hidden ? 'hidden · ' : v.pose && v.pose !== 'standing' ? `${v.pose} · ` : '';
    $('hud-text').textContent = `${state_}Lv ${v.level} · ${v.purse}`;
    $('hud-text').title = `Level ${v.level}: ${v.xp} of ${v.xpNext} experience. Carrying ${v.weight} of ${v.cap} lb.`;
    $('hud').setAttribute('aria-label', `Health ${v.hp} of ${v.hpMax}, stamina ${v.sp} of ${v.spMax}, focus ${v.fp} of ${v.fpMax}.`);

    $('me-name').textContent = v.name;
    $('me-avatar').textContent = (v.name || '?').charAt(0).toUpperCase();
    $('btn-me').setAttribute('aria-label', `${v.name}${v.title ? `, ${v.title}` : ''}. Menu`);
    $('btn-me').title = v.title ? `${v.name}, ${v.title}` : v.name;
    $('clock').textContent = `${v.clock} · ${v.weather}`;

    const conditions = (v.statuses ?? []).map(s => condition(s.icon || (s.good ? '✨' : '⚠️'), s.name, s.desc, s.good ? 'good' : 'bad'));
    const party = v.party ?? [];
    if (party.length) {
      conditions.push(condition('👥', 'Company', party.map(m => `${m.name} (${Math.max(0, Math.min(100, m.pct))}% health)`).join(', '), 'party'));
    }
    $('statuses').replaceChildren(...conditions);

    $('target').hidden = !v.target;
    if (v.target) {
      $('target-name').textContent = v.target.name;
      $('target-bar').style.width = `${Math.max(0, Math.min(100, v.target.pct))}%`;
    }
  }

  /** One icon beside the bars. Hovering shows what it means; tapping it (there is no hover on a phone) says so in the story. */
  function condition(icon, name, desc, kind) {
    const li = el('li', kind);
    const button = el('button', 'cond', icon);
    button.type = 'button';
    const words = desc ? `${name}: ${desc}` : name;
    button.title = words;
    button.setAttribute('aria-label', words);
    button.addEventListener('click', () => addLine('note', `${icon} ${words}`));
    li.append(button);
    return li;
  }

  function showRoom(room) {
    $('room-title').textContent = room.title;
    $('room-region').textContent = room.region + (room.safe ? ' · safe ground' : '');
    document.title = `${room.title} — Ceylon 1802`;
    if (room.id !== state.roomId) state.roomId = room.id;
    state.exits = room.exits;
    updateMapPane(room);
  }

  /** Bold words in a line that stand for commands — topics to ask about, help pages. They keep
   *  their plain look, but a tap types the command. Nothing ever pops up above the text box. */
  function linkCommands(node, choices) {
    if (!node) return;
    for (const b of node.querySelectorAll('b')) {
      const choice = choices.find(c => c.label === b.textContent);
      if (choice) b.dataset.cmd = choice.cmd;
    }
  }

  // ─────────────────────────────── Typing and tapping ───────────────────────────────

  const cmd = $('cmd');

  $('form-cmd').addEventListener('submit', ev => {
    ev.preventDefault();
    const line = cmd.value.trim();
    if (!line) return;
    if (state.history[state.history.length - 1] !== line) {
      state.history.push(line);
      if (state.history.length > 60) state.history.shift();
    }
    state.historyAt = -1;
    cmd.value = '';
    send(line);
  });

  cmd.addEventListener('keydown', ev => {
    if (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown') return;
    if (!state.history.length) return;
    // In an empty box the arrows walk (see "Walking with the keyboard"); Shift pages back through what you typed all the same.
    if (cmd.value === '' && !ev.shiftKey) return;
    ev.preventDefault();
    if (ev.key === 'ArrowUp') state.historyAt = state.historyAt < 0 ? state.history.length - 1 : Math.max(0, state.historyAt - 1);
    else if (state.historyAt < 0) return;
    else state.historyAt++;
    if (state.historyAt >= state.history.length) { state.historyAt = -1; cmd.value = ''; return; }
    cmd.value = state.history[state.historyAt];
    cmd.setSelectionRange(cmd.value.length, cmd.value.length);
  });

  // Any button carrying data-cmd types that command for you.
  $('view-game').addEventListener('click', ev => {
    const hit = ev.target instanceof Element ? ev.target.closest('[data-cmd], [data-fill]') : null;
    if (!hit) return;
    if (hit.dataset.cmd) { send(hit.dataset.cmd); return; }
    // data-fill starts a command for the player to finish: "ask Kumara ".
    cmd.value = hit.dataset.fill;
    cmd.focus();
    cmd.setSelectionRange(cmd.value.length, cmd.value.length);
  });

  // Start typing anywhere and the words go to the command line.
  document.addEventListener('keydown', ev => {
    if ($('view-game').hidden || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.closest('dialog'))) return;
    cmd.focus();
  });

  // ─────────────────────────────── The drawer of quick actions ───────────────────────────────

  // Opened by the ⚡ beside the command box: the whole library of commands and gestures, A to Z, with a search box.
  const drawer = $('drawer');
  const drawerNarrow = () => !matchMedia('(min-width: 62rem)').matches;
  function openDrawer() {
    drawer.hidden = false;
    $('scrim').hidden = false;
    $('btn-drawer').setAttribute('aria-expanded', 'true');
    $('act-search').focus({ preventScroll: true });
  }
  function closeDrawer(refocus = false) {
    if (drawer.hidden) return;
    drawer.hidden = true;
    $('scrim').hidden = true;
    $('btn-drawer').setAttribute('aria-expanded', 'false');
    if (refocus) cmd.focus();
  }
  $('btn-drawer').addEventListener('click', () => (drawer.hidden ? openDrawer() : closeDrawer(true)));
  $('btn-drawer-close').addEventListener('click', () => closeDrawer(true));
  $('scrim').addEventListener('click', () => { closeDrawer(); if (!matchMedia('(min-width: 62rem)').matches) closeMap(); });
  drawer.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); closeDrawer(true); } });

  drawer.addEventListener('click', ev => {
    const button = ev.target instanceof Element ? ev.target.closest('button') : null;
    if (!button || button.disabled) return;
    if (button.dataset.dir) {
      // Walking keeps the drawer open on a wide screen, so you can go on walking; a phone needs the story back.
      const exit = (state.exits ?? []).find(e => e.dir === button.dataset.dir);
      send(exit?.gate ? `go ${exit.dir}` : button.dataset.dir);
      if (drawerNarrow()) closeDrawer();
    } else if (button.dataset.act) {
      const command = button.dataset.act;
      closeDrawer();
      if (button.dataset.arg) {
        // A command that needs something named is put in the box to be finished.
        cmd.value = `${command} `;
        cmd.focus();
      } else {
        send(command);
      }
    }
  });

  function actionButton(c) {
    const button = el('button', 'act');
    button.type = 'button';
    button.dataset.act = c.name;
    if (c.arg) button.dataset.arg = '1';
    const said = c.usage.split(' — ');
    button.append(el('b', '', c.name), el('span', '', said.length > 1 ? said.slice(1).join(' — ') : said[0]));
    button.title = c.usage;
    return button;
  }
  function renderActions() {
    const list = $('act-list');
    const library = state.library ?? [];
    const query = $('act-search').value.trim().toLowerCase();
    list.replaceChildren();
    if (!library.length) { list.append(el('p', 'dim', 'The commands arrive when you are in the game.')); return; }
    const hits = library.filter(c => !query || c.name.includes(query) || c.usage.toLowerCase().includes(query) || c.cat.toLowerCase().includes(query));
    // The whole library, A to Z; under a search, names that begin with it come first.
    hits.sort((a, b) => (query ? Number(!a.name.startsWith(query)) - Number(!b.name.startsWith(query)) : 0) || a.name.localeCompare(b.name));
    list.append(...hits.map(actionButton));
    if (!hits.length) list.append(el('p', 'dim', `No command matches “${$('act-search').value.trim()}”.`));
  }
  $('act-search').addEventListener('input', renderActions);
  $('act-search').addEventListener('keydown', ev => {
    if (ev.key !== 'Enter') return;
    ev.preventDefault();
    $('act-list').querySelector('button')?.click();
  });

  // ─────────────────────────────── The map ───────────────────────────────

  // A pane beside the story on a wide screen, a drawer from the right on a phone: the compass,
  // the island with the districts walked, and a surveyor's plan of the ground underfoot.
  const mapview = $('mapview');
  // Each district's dot on the island, its label, and which side the label sits ('r' right, 'l' left).
  // Where each district's town sits on the painted map (island-map.webp, 1672×941).
  const REGION_SPOTS = {
    north: [597, 130, 'Jaffna'], rajarata: [655, 312, 'Rajarata'], negombo: [461, 441, 'Negombo'],
    kelani: [601, 637, 'Kelani'], kandy: [706, 553, 'Kandy'], bintenne: [786, 412, 'Bintenne'],
    colombo: [441, 612, 'Colombo'], ratnapura: [661, 738, 'Ratnapura'], uva: [839, 677, 'Uva'],
    ruhuna: [846, 806, 'Ruhuna'], galle: [497, 857, 'Galle'],
  };
  const SVG = (tag) => document.createElementNS('http://www.w3.org/2000/svg', tag);

  function updateIsland(map) {
    const marks = $('island-marks');
    marks.replaceChildren();
    for (const [id, [x, y, label]] of Object.entries(REGION_SPOTS)) {
      const [seen, total] = map.seen?.[id] ?? [0, 0];
      const here = id === map.region;
      const g = SVG('g');
      const dot = SVG('circle');
      dot.setAttribute('cx', x); dot.setAttribute('cy', y); dot.setAttribute('r', here ? 17 : 13);
      dot.setAttribute('class', `island-dot${here ? ' here' : ''}`);
      dot.setAttribute('fill-opacity', String(total ? 0.2 + 0.8 * (seen / total) : 0.2));
      if (here) {
        const ring = SVG('circle');
        ring.setAttribute('cx', x); ring.setAttribute('cy', y); ring.setAttribute('r', 30);
        ring.setAttribute('class', 'island-ring');
        g.append(ring);
      }
      const tip = SVG('title');
      tip.textContent = `${label} — ${seen} of ${total} places seen`;
      g.append(dot, tip);
      marks.append(g);
    }
  }

  // The chart of the ground underfoot: boxes for the rooms walked, lines for the ways
  // between them, dotted hints where a way has not been tried, a dot for a door gone
  // through. The box you stand in is always at the centre.
  const CX = 76, CY = 60, BW = 46, BH = 30, VW = 440, VH = 300;
  function renderChart(chart) {
    const svg = $('chart');
    svg.replaceChildren();
    if (!chart || !chart.rooms?.length) { $('h-chart').textContent = 'Hereabouts'; return; }
    $('h-chart').textContent = chart.name;
    const here = chart.rooms.find(r => r.here) ?? chart.rooms[0];
    svg.setAttribute('viewBox', `${here.x * CX - VW / 2} ${here.y * CY - VH / 2} ${VW} ${VH}`);
    const put = (node, attrs) => { for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); return node; };
    for (const [x1, y1, x2, y2] of chart.links ?? []) {
      svg.append(put(SVG('line'), { x1: x1 * CX, y1: y1 * CY, x2: x2 * CX, y2: y2 * CY, class: 'chart-link' }));
    }
    for (const [x, y, dx, dy] of chart.stubs ?? []) {
      svg.append(put(SVG('line'), {
        x1: x * CX + dx * (BW / 2 - 4), y1: y * CY + dy * (BH / 2 - 3),
        x2: x * CX + dx * CX * 0.52, y2: y * CY + dy * CY * 0.52, class: 'chart-stub',
      }));
    }
    for (const r of chart.rooms) {
      const g = SVG('g');
      g.append(put(SVG('rect'), {
        x: r.x * CX - BW / 2, y: r.y * CY - BH / 2, width: BW, height: BH, rx: 6,
        class: `chart-room${r.here ? ' here' : ''}`,
      }));
      if (r.int) g.append(put(SVG('circle'), { cx: r.x * CX, cy: r.y * CY, r: 4.5, class: 'chart-int' }));
      const tip = SVG('title');
      tip.textContent = r.title + (r.here ? ' — you are here' : '');
      g.append(tip);
      svg.append(g);
    }
  }

  function updateMapPane(room) {
    if (room) state.mapRoom = room;
    if (!mapview.classList.contains('open') || !state.mapRoom) return;
    const r = state.mapRoom;
    if (r.map) {
      updateIsland(r.map);
      const [seen, total] = r.map.seen?.[r.map.region] ?? [0, 0];
      $('map-where').textContent = `${r.title}, in ${r.map.regionName} — ${seen} of ${total} places seen.`;
      renderChart(r.map.chart);
    }
    // The painted map of this very room; the drawn surveyor's plan stands in where a painting is missing.
    const img = $('plan-img');
    if (img.dataset.room !== r.id) {
      img.dataset.room = r.id;
      img.dataset.stage = 'art';
      img.hidden = true;
      $('plan-note').hidden = true;
      img.alt = `A surveyor's plan of ${r.title}`;
      img.src = `art/rooms/${encodeURIComponent(r.id)}.webp`;
    }
  }
  $('plan-img').addEventListener('load', () => { $('plan-img').hidden = false; $('plan-note').hidden = true; });
  $('plan-img').addEventListener('error', () => {
    const img = $('plan-img');
    if (img.dataset.stage === 'art') {
      img.dataset.stage = 'plan';
      img.src = `plans/${encodeURIComponent(img.dataset.room)}.svg`;
      return;
    }
    img.hidden = true;
    $('plan-note').hidden = false;
  });

  function openMap() {
    mapview.classList.add('open');
    $('view-game').classList.add('map-open');
    $('btn-map').setAttribute('aria-expanded', 'true');
    if (!matchMedia('(min-width: 62rem)').matches) $('scrim').hidden = false;
    saved.set('map', '1');
    updateMapPane();
  }
  function closeMap(refocus = false, keep = false) {
    if (!mapview.classList.contains('open')) return;
    mapview.classList.remove('open');
    $('view-game').classList.remove('map-open');
    $('btn-map').setAttribute('aria-expanded', 'false');
    if ($('drawer').hidden) $('scrim').hidden = true;
    if (!keep) saved.set('map', null);
    if (refocus) cmd.focus();
  }
  $('btn-map').addEventListener('click', () => (mapview.classList.contains('open') ? closeMap(true) : openMap()));
  $('btn-map-close').addEventListener('click', () => closeMap(true));
  mapview.addEventListener('keydown', ev => { if (ev.key === 'Escape') { ev.preventDefault(); closeMap(true); } });
  // Buttons in the pane walk too; the pane stays open so the chart grows underfoot.
  // ── A map held up close: tap the island, the chart or the plan to fill the screen and drag it about.
  const zoomWrap = $('map-zoom');
  const zoomBody = $('map-zoom-body');
  let zoomInner = null, zoomPos = { x: 0, y: 0 }, zoomDrag = null;
  function zoomApply() { if (zoomInner) zoomInner.style.transform = `translate(${zoomPos.x}px, ${zoomPos.y}px)`; }
  function openZoom(node, width) {
    node.removeAttribute?.('id');
    for (const n of node.querySelectorAll?.('[id]') ?? []) n.removeAttribute('id');
    zoomInner = el('div', 'zoom-inner');
    zoomInner.style.width = `${Math.round(width)}px`;
    zoomInner.append(node);
    zoomBody.replaceChildren(zoomInner);
    zoomWrap.hidden = false;
    requestAnimationFrame(() => {
      const r = zoomInner.getBoundingClientRect();
      zoomPos = { x: (window.innerWidth - r.width) / 2, y: r.height > window.innerHeight ? Math.min(24, (window.innerHeight - r.height) / 4) : (window.innerHeight - r.height) / 2 };
      zoomApply();
    });
  }
  function closeZoom() { zoomWrap.hidden = true; zoomBody.replaceChildren(); zoomInner = null; }
  $('map-zoom-close').addEventListener('click', closeZoom);
  document.addEventListener('keydown', ev => { if (!zoomWrap.hidden && ev.key === 'Escape') closeZoom(); });
  zoomBody.addEventListener('pointerdown', ev => {
    zoomDrag = { x: ev.clientX - zoomPos.x, y: ev.clientY - zoomPos.y };
    zoomBody.setPointerCapture(ev.pointerId);
    zoomBody.classList.add('dragging');
  });
  zoomBody.addEventListener('pointermove', ev => {
    if (!zoomDrag) return;
    zoomPos = { x: ev.clientX - zoomDrag.x, y: ev.clientY - zoomDrag.y };
    zoomApply();
  });
  for (const evName of ['pointerup', 'pointercancel']) zoomBody.addEventListener(evName, () => { zoomDrag = null; zoomBody.classList.remove('dragging'); });
  $('island').addEventListener('click', () => openZoom($('island').cloneNode(true), Math.max(window.innerWidth * 1.8, 1500)));
  $('plan-img').addEventListener('click', () => {
    const img = el('img');
    img.src = $('plan-img').src;
    img.alt = '';
    openZoom(img, Math.max(window.innerWidth * 1.6, 1000));
  });

  mapview.addEventListener('click', ev => {
    const button = ev.target instanceof Element ? ev.target.closest('button') : null;
    if (!button || button.disabled) return;
    if (button.dataset.dir) {
      const exit = (state.exits ?? []).find(e => e.dir === button.dataset.dir);
      send(exit?.gate ? `go ${exit.dir}` : button.dataset.dir);
    } else if (button.dataset.act) {
      send(button.dataset.act);
    }
  });

  // ─────────────────────────────── The name menu ───────────────────────────────

  const menu = $('me-menu');
  const menuItems = () => [...menu.querySelectorAll('[role="menuitem"]')];
  function openMenu(focusLast = false) {
    menu.hidden = false;
    $('btn-me').setAttribute('aria-expanded', 'true');
    const items = menuItems();
    (focusLast ? items[items.length - 1] : items[0]).focus();
  }
  function closeMenu(refocus = false) {
    if (menu.hidden) return;
    menu.hidden = true;
    $('btn-me').setAttribute('aria-expanded', 'false');
    if (refocus) $('btn-me').focus();
  }
  $('btn-me').addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
  $('btn-me').addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); ev.stopPropagation(); openMenu(ev.key === 'ArrowUp'); }
  });
  menu.addEventListener('keydown', ev => {
    const items = menuItems();
    const at = items.indexOf(document.activeElement);
    let next = -1;
    if (ev.key === 'ArrowDown') next = (at + 1) % items.length;
    else if (ev.key === 'ArrowUp') next = (at - 1 + items.length) % items.length;
    else if (ev.key === 'Home') next = 0;
    else if (ev.key === 'End') next = items.length - 1;
    else if (ev.key === 'Escape') { ev.preventDefault(); closeMenu(true); return; }
    else if (ev.key === 'Tab') { closeMenu(); return; }
    else return;
    ev.preventDefault();
    ev.stopPropagation();
    items[next].focus();
  });
  document.addEventListener('click', ev => {
    if (!menu.hidden && ev.target instanceof Node && !$('btn-me').parentElement.contains(ev.target)) closeMenu();
  });
  for (const button of menu.querySelectorAll('[data-page]')) {
    button.addEventListener('click', () => { closeMenu(); openPage(button.dataset.page, 'game'); });
  }
  $('btn-leave').addEventListener('click', () => {
    closeMenu();
    if (state.ready) send('quit');
    else backToCharacters();
  });

  // ─────────────────────────────── Walking with the keyboard ───────────────────────────────

  // The arrow keys walk the four ways; a number pad also walks the diagonals (7 9 1 3), and + and − go up and down.
  // In the command box the arrows walk only while it is empty: with words in it, Up and Down page through what you
  // typed before, and Shift with Up or Down always does.
  const ARROWS = { ArrowUp: 'north', ArrowDown: 'south', ArrowLeft: 'west', ArrowRight: 'east' };
  const NUMPAD = {
    Numpad8: 'north', Numpad2: 'south', Numpad4: 'west', Numpad6: 'east',
    Numpad7: 'northwest', Numpad9: 'northeast', Numpad1: 'southwest', Numpad3: 'southeast',
    NumpadAdd: 'up', NumpadSubtract: 'down',
  };
  function walkKey(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.shiftKey) return null;
    return NUMPAD[ev.code] ?? ARROWS[ev.key] ?? null;
  }
  document.addEventListener('keydown', ev => {
    if ($('view-game').hidden || !menu.hidden || ev.defaultPrevented) return;
    const dir = walkKey(ev);
    if (!dir) return;
    const active = document.activeElement;
    if (active === cmd) { if (cmd.value !== '') return; }
    else if (active && (active.closest('input, textarea, select, dialog, [role="menu"]'))) return;
    ev.preventDefault();
    send(dir);
  });

  // ─────────────────────────────── Settings ───────────────────────────────

  const SIZES = ['small', 'normal', 'large'];
  const THEMES = ['system', 'light', 'dark'];
  function applySize(size) {
    if (size === 'normal') delete document.documentElement.dataset.size;
    else document.documentElement.dataset.size = size;
  }
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const light = theme === 'light' || (theme === 'system' && matchMedia('(prefers-color-scheme: light)').matches);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f3ead6' : '#14110e');
  }
  const savedSize = () => (SIZES.includes(saved.get('size')) ? saved.get('size') : 'normal');
  // "Match this device" follows the phone or computer, light or dark, until the player picks one.
  const savedTheme = () => (THEMES.includes(saved.get('theme')) ? saved.get('theme') : 'system');
  function renderSettings() {
    for (const input of document.querySelectorAll('#set-size input')) input.checked = input.value === savedSize();
    for (const input of document.querySelectorAll('#set-theme input')) input.checked = input.value === savedTheme();
  }
  $('set-size').addEventListener('change', ev => {
    const size = ev.target.value;
    applySize(size);
    saved.set('size', size === 'normal' ? null : size);
  });
  $('set-theme').addEventListener('change', ev => {
    const theme = ev.target.value;
    applyTheme(theme);
    saved.set('theme', theme === 'system' ? null : theme);
  });
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => applyTheme(savedTheme()));
  applySize(savedSize());
  applyTheme(savedTheme());

  // ─────────────────────────────── Start ───────────────────────────────

  (async () => {
    await loadMeta();
    if (state.token && await loadAccount()) show('chars');
    else if (!state.token) show('sign');
  })();
})();
