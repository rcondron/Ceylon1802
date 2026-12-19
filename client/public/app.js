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

  function show(view) {
    // Leaving the list of characters folds away the form for another one.
    if (view !== 'chars') state.newChar = false;
    for (const name of ['sign', 'chars', 'account', 'game']) $(`view-${name}`).hidden = name !== view;
    state.view = view;
    if (view !== 'game') document.title = view === 'account' ? 'Your account — Ceylon 1802' : 'Ceylon 1802';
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
    // The same facts, as a player sees them on the account screen and in the game's side panel.
    const open = !!res.data.openRegistration;
    $('inv-intro').textContent = !res.data.playerInvites
      ? 'New players come by invitation, and on this island the keepers send them. Ask a keeper to invite your friend.'
      : open ? 'Bring a friend to the island. Each link you make lets one person create an account, once.'
        : 'Nobody finds this island by accident: a new player needs an invitation from someone who already plays. Each link you make lets one person create an account, once.';
    $('friends-note').textContent = !res.data.playerInvites ? 'On this island the keepers send the invitations.'
      : open ? 'Send a friend a link that brings them straight in.' : 'New players come by invitation only.';
    $('btn-account-game').textContent = res.data.playerInvites ? 'Invite a friend' : 'Your account';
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
      const res = await api('POST', '/api/characters', { name: $('char-name').value.trim(), background });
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
    $('acct-chars').textContent = account.characters.length ? account.characters.map(c => c.name).join(', ') : 'None yet';
  }

  /** The account screen can be opened from the character list or from inside the game; the game stays connected behind it. */
  function openAccount(from) {
    state.back = from;
    $('btn-account-back').textContent = from === 'game' ? 'Back to the game' : 'Back to your characters';
    renderAccountFacts();
    fail('inv-error');
    show('account');
    loadInvites();
  }

  $('btn-account').addEventListener('click', () => openAccount('chars'));
  $('btn-account-game').addEventListener('click', () => { closeSide(); openAccount('game'); });
  $('btn-account-back').addEventListener('click', () => {
    if (state.back === 'game' && state.wanted) {
      show('game');
      log.scrollTop = log.scrollHeight;
    } else {
      backToCharacters();
    }
  });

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
    }
    format(text, node);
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
    $('chips').hidden = true;
    $('ways').replaceChildren();
    $('pack').replaceChildren(el('p', 'dim', 'Press Refresh to see what you carry.'));
    show('game');
    connect();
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
    closeSide();
    if (!(await loadAccount())) return;
    // Someone reading their account screen is left there; its way back now leads to the characters.
    if (state.view === 'account' && state.back === 'game') {
      state.back = 'chars';
      $('btn-account-back').textContent = 'Back to your characters';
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
    if (data?.names) { learnNames(data.names); return; }
    if (typeof msg.content === 'string' && msg.content) addLine(typeof msg.type === 'string' ? msg.type : 'text', msg.content);
    if (data?.room) showRoom(data.room);
    if (data?.topics) showChips(`Ask ${data.npc} about`, data.topics.map(t => ({ label: t, cmd: `ask about ${t}` })));
    if (data?.help) showChips('Help on', data.help.map(h => ({ label: h.title, cmd: `help ${h.id}` })));
    if (data?.inventory) showPack(data.inventory);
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

  function showVitals(v) {
    $('hud-hp').style.width = $('bar-hp').style.width = pct(v.hp, v.hpMax);
    $('hud-sp').style.width = $('bar-sp').style.width = pct(v.sp, v.spMax);
    $('hud-fp').style.width = $('bar-fp').style.width = pct(v.fp, v.fpMax);
    $('bar-xp').style.width = pct(v.xp, v.xpNext);
    $('num-hp').textContent = `${v.hp} / ${v.hpMax}`;
    $('num-sp').textContent = `${v.sp} / ${v.spMax}`;
    $('num-fp').textContent = `${v.fp} / ${v.fpMax}`;
    $('num-xp').textContent = `${v.xp} / ${v.xpNext}`;
    $('lbl-level').textContent = `Level ${v.level}`;
    const state_ = v.down ? 'senseless · ' : v.hidden ? 'hidden · ' : v.pose && v.pose !== 'standing' ? `${v.pose} · ` : '';
    $('hud-text').textContent = `${state_}Lv ${v.level} · ${v.purse}`;
    $('hud').setAttribute('aria-label', `Health ${v.hp} of ${v.hpMax}, stamina ${v.sp} of ${v.spMax}, focus ${v.fp} of ${v.fpMax}. Open the character panel.`);

    $('side-name').textContent = v.name;
    $('side-title').textContent = v.title || '';
    $('clock').textContent = `${v.clock} · ${v.weather}`;
    $('purse').textContent = v.purse;
    $('burden').textContent = `Carrying ${v.weight} lb of ${v.cap} lb`;

    for (const [id, held] of [['hand-right', v.right], ['hand-left', v.left]]) {
      $(id).textContent = held || 'empty';
      $(id).classList.toggle('empty', !held);
    }

    const statuses = $('statuses');
    statuses.replaceChildren(...(v.statuses ?? []).map(s => el('li', s.good ? 'good' : '', s.name)));

    $('target').hidden = !v.target;
    if (v.target) {
      $('target-name').textContent = v.target.name;
      $('target-bar').style.width = `${Math.max(0, Math.min(100, v.target.pct))}%`;
    }

    const party = v.party ?? [];
    $('party-section').hidden = party.length === 0;
    $('party').replaceChildren(...party.map(m => {
      const item = el('li');
      const meter = el('span', 'meter hp');
      const fill = el('i');
      fill.style.width = `${Math.max(0, Math.min(100, m.pct))}%`;
      meter.append(fill);
      item.append(el('span', '', m.name), meter);
      return item;
    }));
  }

  function showRoom(room) {
    $('room-title').textContent = room.title;
    $('room-region').textContent = room.region + (room.safe ? ' · safe ground' : '');
    document.title = `${room.title} — Ceylon 1802`;
    if (room.id !== state.roomId) {
      state.roomId = room.id;
      $('chips').hidden = true;
    }
    const ways = $('ways');
    ways.replaceChildren();
    if (!room.exits.length) ways.append(el('span', 'ways-none', 'No obvious way out'));
    for (const exit of room.exits) {
      const button = el('button', exit.gate ? 'gate' : '', exit.label);
      button.type = 'button';
      button.dataset.cmd = exit.gate ? `go ${exit.dir}` : exit.dir;
      ways.append(button);
    }
  }

  /** A row of one-tap suggestions above the command line: things to ask the person you are talking to, help topics. */
  function showChips(heading, choices) {
    const chips = $('chips');
    chips.replaceChildren();
    if (!choices.length) { chips.hidden = true; return; }
    chips.append(el('span', 'chips-who', heading));
    for (const choice of choices) {
      const button = el('button', '', choice.label);
      button.type = 'button';
      button.dataset.cmd = choice.cmd;
      chips.append(button);
    }
    chips.hidden = false;
    chips.scrollLeft = 0;
  }

  function packNode(item) {
    const li = el('li');
    li.append(item.name);
    if (item.container && !item.open) li.append(el('span', 'shut', ' (closed)'));
    if (item.contents?.length) {
      const ul = el('ul');
      ul.append(...item.contents.map(packNode));
      li.append(ul);
    }
    return li;
  }

  function showPack(inv) {
    const pack = $('pack');
    pack.replaceChildren();
    const worn = el('ul');
    for (const item of inv.worn) worn.append(packNode(item));
    if (inv.worn.length) pack.append(worn);
    else pack.append(el('p', 'dim', 'You are wearing nothing worth the name.'));
    for (const [label, held] of [['Right hand', inv.right], ['Left hand', inv.left]]) {
      if (!held || !held.contents?.length) continue;
      pack.append(el('p', 'slot', `${label}: ${held.name}`));
      const ul = el('ul');
      ul.append(...held.contents.map(packNode));
      pack.append(ul);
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
    const button = ev.target instanceof Element ? ev.target.closest('button[data-cmd]') : null;
    if (!button) return;
    send(button.dataset.cmd);
    if (button.closest('#side') && !matchMedia('(min-width: 62rem)').matches) closeSide();
  });

  // Start typing anywhere and the words go to the command line.
  document.addEventListener('keydown', ev => {
    if ($('view-game').hidden || ev.ctrlKey || ev.metaKey || ev.altKey || ev.key.length !== 1) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.closest('dialog'))) return;
    cmd.focus();
  });

  function openSide() {
    $('side').classList.add('open');
    $('scrim').hidden = false;
    $('btn-side').setAttribute('aria-expanded', 'true');
    $('btn-side-close').focus();
  }
  function closeSide() {
    $('side').classList.remove('open');
    $('scrim').hidden = true;
    $('btn-side').setAttribute('aria-expanded', 'false');
  }
  $('btn-side').addEventListener('click', openSide);
  $('hud').addEventListener('click', openSide);
  $('btn-side-close').addEventListener('click', closeSide);
  $('scrim').addEventListener('click', closeSide);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeSide(); });

  $('btn-leave').addEventListener('click', () => {
    closeSide();
    if (state.ready) send('quit');
    else backToCharacters();
  });

  const SIZES = ['normal', 'large', 'small'];
  function applySize(size) {
    if (size === 'normal') delete document.documentElement.dataset.size;
    else document.documentElement.dataset.size = size;
  }
  $('btn-text').addEventListener('click', () => {
    const now = document.documentElement.dataset.size ?? 'normal';
    const next = SIZES[(SIZES.indexOf(now) + 1) % SIZES.length];
    applySize(next);
    saved.set('size', next === 'normal' ? null : next);
    if (state.stick) log.scrollTop = log.scrollHeight;
  });
  applySize(SIZES.includes(saved.get('size')) ? saved.get('size') : 'normal');

  // ─────────────────────────────── Start ───────────────────────────────

  (async () => {
    await loadMeta();
    if (state.token && await loadAccount()) show('chars');
    else if (!state.token) show('sign');
  })();
})();
