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
    for (const name of ['sign', 'chars', 'game']) $(`view-${name}`).hidden = name !== view;
    if (view !== 'game') document.title = 'Ceylon 1802';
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
    state.account = { email: data.email, isAdmin: data.isAdmin, characters: data.characters };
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
  }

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

  $('btn-signout').addEventListener('click', async () => {
    await api('POST', '/api/logout');
    signedOut();
  });

  // ─────────────────────────────── The log ───────────────────────────────

  const log = $('log');
  const MAX_LINES = 700;

  /** `**bold**` and `*italic*`, nested either way. Anything unbalanced is shown exactly as written. */
  function inline(text, parent) {
    const root = document.createDocumentFragment();
    const stack = [root];
    let buf = '';
    const top = () => stack[stack.length - 1];
    const flush = () => { if (buf) { top().append(buf); buf = ''; } };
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
      if (!toggle(bold ? 'B' : 'I')) { parent.append(text); return; }
      if (bold) i++;
    }
    flush();
    if (stack.length > 1) { parent.append(text); return; }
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
    if (await loadAccount()) show('chars');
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
