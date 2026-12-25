/* FluidOS native layer, part 1: turns the shell mockup into the real session shell.
   Full screen at the real screen size, real Files, Terminal, System Monitor, power, and the
   desktop session (background, panel and app windows under labwc). build-shell.py wraps
   native.js, native-apps.js and native-touch.js in one function, in that order. */
  const F = window.fluid;
  if (!F.native) return;
  const H = document.documentElement;

  /* ---------- full screen, real size, form switching ---------- */
  SIZES.native = {w:innerWidth, h:innerHeight, r:0, in:'desk'};
  fitObs.disconnect();
  fit = function () {
    const d = dims();
    k = S.size === 'native' ? 1 : Math.min(stage.clientWidth / d.pw, stage.clientHeight / d.ph);
    kk = k * d.s2;
    dev.style.transform = `translate(${d.ox*k}px,${d.oy*k}px) scale(${kk})`;
    frame.style.width = d.pw * k + 'px'; frame.style.height = d.ph * k + 'px';
  };
  const setForm = (f) => {
    if (f === 'phone') { S.size = 'pixel7'; S.input = 'touch'; S.orient = 'portrait'; }
    else { S.size = 'native'; S.input = f === 'desktop' ? 'desk' : 'touch'; S.orient = innerWidth < innerHeight ? 'portrait' : 'landscape'; }
    S.set.layout = 'auto'; S.set.pcmode = false; S.panel = S.mtm = false;
    H.classList.toggle('f-native', S.size === 'native');
    if (typeof keepFront === 'function') keepFront();
    render();
  };
  let hintT;
  const hint = (t) => { let el = document.querySelector('.fhint'); if (!el) { el = document.createElement('div'); el.className = 'fhint'; document.body.appendChild(el); } el.textContent = t; el.hidden = false; clearTimeout(hintT); hintT = setTimeout(() => { el.hidden = true; }, 2600); };
  addEventListener('resize', () => { SIZES.native.w = innerWidth; SIZES.native.h = innerHeight; if (S.size === 'native') S.orient = innerWidth < innerHeight ? 'portrait' : 'landscape'; render(); });
  document.addEventListener('keydown', e => {
    if (H.classList.contains('mode-kiosk') && e.ctrlKey && e.shiftKey && !e.altKey && ['Digit1','Digit2','Digit3'].includes(e.code)) {
      e.preventDefault(); e.stopPropagation();
      const f = {Digit1:'phone', Digit2:'tablet', Digit3:'desktop'}[e.code]; setForm(f);
      hint({phone:'Phone layout (Pixel 7 size)', tablet:'Tablet layout, touch', desktop:'Desktop layout, keyboard and mouse'}[f] + ' · Ctrl+Shift+1, 2, 3 to switch');
    }
  }, true);

  /* ---------- real system info ---------- */
  const gb = b => (b / 1073741824).toFixed(1);
  const fillInfo = (i) => {
    Object.assign(FNI, {name:i.hostname, model:i.model || 'This computer', cpu:`${i.cpu} · ${i.cores} cores`, mem:`${gb(i.mem_total)} GB`, gpu:i.gpu || '—',
      os:`${i.os}${i.live ? ' · live session' : ''}`, kernel:i.kernel, memT:+gb(i.mem_total), memU:+gb(i.mem_total - i.mem_avail), user:i.user === 'fluid' ? 'FluidOS user' : i.user,
      initials:(i.user || 'Me').slice(0, 2).toUpperCase(), net:i.net, home:i.home, battery:i.battery, uptime:i.uptime, build:i.build || ""});
  };
  const home = () => FNI.home || '/home/fluid';
  const remapPlaces = () => {
    const h = home(), m = {Home:h, Documents:h + '/Documents', Downloads:h + '/Downloads', Pictures:h + '/Pictures', Music:h + '/Music', 'Android shared':h + '/Android'};
    Object.keys(PATHLOC).forEach(x => delete PATHLOC[x]);
    Object.assign(LOCPATH, m);
    Object.entries(m).forEach(([k2, v]) => { PATHLOC[v] = k2; });
  };

  /* ---------- real Files ---------- */
  const TRASH = () => home() + '/.local/share/Trash/files';
  const loaded = {}, loading = {}, recentPath = {};
  const join = (d, n) => (d === '/' ? '' : d) + '/' + n;
  const dirOf = (L, name) => L === 'Recents' ? (recentPath[name] || '').replace(/\/[^/]*$/, '') : L === 'Trash' ? TRASH() : pathOf(L);
  const when = (t) => { const d = new Date(t * 1000), n = new Date(), y = new Date(n - 864e5);
    const hm = d.toLocaleTimeString(undefined, {hour:'numeric', minute:'2-digit'});
    if (d.toDateString() === n.toDateString()) return 'Today ' + hm;
    if (d.toDateString() === y.toDateString()) return 'Yesterday';
    return d.toLocaleDateString(undefined, {month:'short', day:'numeric', ...(d.getFullYear() !== n.getFullYear() ? {year:'numeric'} : {})}); };
  const human = (b) => b < 1024 ? b + ' B' : b < 1048576 ? Math.round(b / 1024) + ' KB' : b < 1073741824 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1073741824).toFixed(1) + ' GB';
  const KIND = [
    [/\.(png|jpe?g|gif|webp|svg|bmp)$/i, 'img', '#ff9a6b', '#ff5e7a', x => x.split('.').pop().toUpperCase() + ' image'],
    [/\.(mp3|ogg|flac|wav|m4a|opus)$/i, 'note', '#ff6b81', '#f2295b', () => 'Audio'],
    [/\.(mp4|mkv|webm|mov)$/i, 'play', '#8e7bff', '#5e5ce6', () => 'Video'],
    [/\.pdf$/i, 'doc', '#ff7a6b', '#d63a3a', () => 'PDF'],
    [/\.(zip|tar\.gz|tgz|tar\.xz|tar|7z)$/i, 'box', '#c7a26b', '#8b6b3a', x => (/zip$/i.test(x) ? 'ZIP' : 'Tar') + ' archive'],
    [/\.(odt|docx?)$/i, 'doc', '#6aa8ff', '#2b59d9', () => 'Document'],
    [/\.(ods|xlsx?|csv)$/i, 'card', '#5fd18b', '#259a5c', () => 'Spreadsheet'],
    [/\.(deb|apk|flatpakref|AppImage)$/i, 'box', '#34c759', '#1ea94a', x => x.split('.').pop() + ' package'],
  ];
  const tuple = (e, sys) => {
    if (e.dir) return [e.name, 'folder', ...(sys ? ['#a1a1aa', '#6b7280'] : ['#5cb8ff', '#1f6fe0']), e.link ? '→ ' + e.link : e.n == null ? 'No access' : `${e.n} item${e.n === 1 ? '' : 's'}`, 'Folder', when(e.mtime)];
    const m = KIND.find(r => r[0].test(e.name));
    if (m) return [e.name, m[1], m[2], m[3], human(e.size), m[4](e.name), when(e.mtime)];
    if (e.text) return [e.name, /\.md$/i.test(e.name) ? 'notes' : 'doc', '#8e8e93', '#5f6776', human(e.size), /\.md$/i.test(e.name) ? 'Markdown' : 'Text', when(e.mtime)];
    return [e.name, /x/.test(e.mode) ? 'term' : 'doc', '#8e8e93', '#5f6776', human(e.size), /x/.test(e.mode) ? 'Program' : 'File', when(e.mtime)];
  };
  let infoReady = !F.bridge;
  const loadDir = (L) => {
    if (loading[L] || !infoReady) return; loading[L] = true;
    const p = L === 'Recents' ? F.call('recents') : F.call('ls', L === 'Trash' ? TRASH() : pathOf(L), true);
    p.then(list => {
      const sys = isSys(L);
      if (L === 'Recents') list.forEach(e => { recentPath[e.name] = e.path; });
      FILES[L] = list.filter(e => !e.name.startsWith('.')).map(e => tuple(e, sys));
      HID[L] = list.filter(e => e.name.startsWith('.')).map(e => tuple(e, true));
    }).catch(err => {
      FILES[L] = []; HID[L] = [];
      if (L === '/android') toast('The Android container isn’t in this build yet');
      else if (!/No such file/.test(err.message)) toast(err.message);
    }).finally(() => { loading[L] = false; loaded[L] = Date.now(); render(); });
  };
  const reload = (...Ls) => { Ls.forEach(L => { delete loaded[L]; }); loaded.Recents = 0; render(); };
  const fail = e => toast(e.message || String(e));

  const _loc = ACT.loc;
  ACT.loc = b => { delete loaded[b.dataset.v]; _loc(b); };
  const _fop = ACT.fop;
  ACT.fop = b => {
    const v = b.dataset.v, L = S.fs.loc, name = S.fs.f, dir = dirOf(L, name), p = name ? join(dir, name) : null, adm = S.fs.admin && isSys(L);
    const after = (m) => { _fop(b); reload(L); if (m) toast(m); };
    switch (v) {
      case 'edit': F.call('read', p).then(t => { S.fs.txt[name] = t; _fop(b); }).catch(fail); return;
      case 'save': { const t = dev.querySelector('#fedit'); F.call('write', p, t ? t.value : '', adm).then(() => after()).catch(fail); return; }
      case 'del': F.call('delete', p, adm).then(r => { _fop(b); reload(L, 'Trash'); toast(r === 'trash' ? `${name} moved to Trash` : `${name} deleted`); }).catch(fail); return;
      case 'paste': { const c = S.fs.clip; if (!c) return; const src = join(dirOf(c.from, c.item[0]), c.item[0]);
        F.call('copy', src, dir, c.op === 'cut', adm).then(n => { _fop(b); S.fs.f = n; reload(L, c.from); }).catch(fail); return; }
      case 'zip': F.call('compress', p).then(n => { reload(L); S.fs.f = n; toast(`Compressed to ${n}`); }).catch(fail); return;
      case 'extract': F.call('extract', p).then(n => { reload(L); S.fs.f = n; toast(`Extracted to ${n}`); }).catch(fail); return;
      case 'newdir': { let n = 'New folder', i = 2; const list = FILES[L] || []; while (list.find(x => x[0] === n)) n = 'New folder ' + i++;
        F.call('mkdir', join(dir, n), adm).then(() => _fop(b)).catch(fail); return; }
      case 'props': F.call('info', p).then(i => toast(`${name} · ${human(i.size)} · ${i.owner} ${i.mode}`)).catch(fail); return;
      case 'term': termCwd(dir); _fop(b); return;
      case 'admin': _fop(b); toast('Administrator mode: changes use sudo'); return;
      default: _fop(b);
    }
  };
  /* Open files in their real app: double-click a file, or Open with… in the preview */
  const openSel = (name) => { const L = S.fs.loc, p = join(dirOf(L, name), name); F.call('open_path', p).then(() => toast(`Opening ${name}`)).catch(fail); };
  dev.addEventListener('dblclick', e => {
    const r = e.target.closest('.frow[data-act="file"], .fl[data-act="file"]'); if (!r || !F.bridge) return;
    e.preventDefault(); openSel(r.dataset.v);
  });
  dev.addEventListener('click', e => {
    const b = e.target.closest('[data-msg^="Open with"]'); if (!b || !F.bridge || !S.fs.f) return;
    e.preventDefault(); e.stopImmediatePropagation(); openSel(S.fs.f);
  }, true);
  document.addEventListener('keydown', e => {
    if (e.target.id !== 'fren' || e.key !== 'Enter') return;
    const L = S.fs.loc, old = S.fs.ren, nv = e.target.value.trim(), dir = dirOf(L, old);
    if (old && nv && nv !== old) F.call('rename', join(dir, old), join(dir, nv), S.fs.admin && isSys(L)).then(() => reload(L)).catch(e2 => { fail(e2); reload(L); });
  }, true);

  /* ---------- real Terminal ---------- */
  let T = null, fitA = null, tEl = null, tid = null, starting = false, cwd = null, hadFocus = false, termCmd = null;
  const termCwd = (d) => { cwd = d; if (tid) F.call('pty_write', tid, `cd -- '${d.replace(/'/g, "'\\''")}'\r`); };
  const startPty = () => {
    if (tid || starting || !T) return; starting = true;
    F.call('pty_open', T.rows, T.cols, cwd, termCmd).then(id => { tid = id; }).catch(e => T.write('\r\n' + e.message + '\r\n')).finally(() => { starting = false; });
  };
  F.on('ptyData', (id, b64) => { if (id === tid && T) T.write(Uint8Array.from(atob(b64), c => c.charCodeAt(0))); });
  F.on('ptyExit', (id) => { if (id === tid) { tid = null; T && T.write('\r\n\x1b[2m[Session ended. Press any key for a new one.]\x1b[0m\r\n'); } });
  const mountTerm = (host) => {
    if (!tEl) {
      tEl = document.createElement('div'); tEl.className = 'fterm';
      tEl.addEventListener('keydown', e => { if (!e.metaKey) e.stopPropagation(); });
      tEl.addEventListener('pointerdown', e => e.stopPropagation());
    }
    if (tEl.parentElement !== host) { host.innerHTML = ''; host.appendChild(tEl); }
    if (!F.bridge) { tEl.innerHTML = '<p class="fnote">The terminal works when FluidShell runs inside FluidOS.</p>'; return; }
    if (!T) {
      T = new Terminal({fontFamily:'"DejaVu Sans Mono", monospace', fontSize:14, cursorBlink:true, scrollback:5000, theme:{background:'#101014', foreground:'#e8e8ee', cursor:'#0a84ff'}});
      fitA = new FitAddon.FitAddon(); T.loadAddon(fitA); T.open(tEl);
      T.onData(d => { if (tid) F.call('pty_write', tid, d); else startPty(); });
      T.onResize(({rows, cols}) => { if (tid) F.call('pty_resize', tid, rows, cols); });
      new ResizeObserver(() => { try { fitA.fit(); } catch (e) { /* hidden */ } }).observe(tEl);
      hadFocus = true;
    }
    requestAnimationFrame(() => { try { fitA.fit(); } catch (e) { /* hidden */ } startPty(); if (hadFocus) T.focus(); });
  };

  /* ---------- real System Monitor ---------- */
  let pids = [];
  const APPOF = {fluidshell:'settings', 'python3':'settings', cage:'settings', labwc:'settings', WebKitWebProces:'browser', WebKitNetworkPr:'browser', epiphany:'browser', bash:'terminal', pwsh:'terminal', NetworkManager:'settings', systemd:'monitor', 'systemd-journal':'monitor', pipewire:'music', wireplumber:'music'};
  const pollMon = () => {
    if (!dev.querySelector('.host[data-app="monitor"]')) return;
    Promise.all([F.call('procs'), F.call('sysinfo')]).then(([rows, i]) => {
      fillInfo(i); pids = rows.map(r => r[3]);
      S.procs = rows.map(r => [/^python3/.test(r[0]) ? 'FluidShell' : r[0], APPOF[r[0]] || (/^python3/.test(r[0]) ? 'settings' : 'terminal'), r[1], r[2]]);
      const a = document.activeElement;
      if (!(a && a.closest && a.closest('input,textarea') && !a.closest('.fterm')) && !drag) render();
    }).catch(() => {});
  };
  if (F.bridge) setInterval(pollMon, 2000);
  const _endp = ACT.endp;
  ACT.endp = b => { const pid = pids[+b.dataset.v]; if (!F.bridge || !pid) return _endp && _endp(b); F.call('kill', pid).then(() => { toast(`Ended ${S.procs[+b.dataset.v][0]}`); pollMon(); }).catch(fail); };

  /* ---------- power ---------- */
  ACT.power = () => {
    const el = document.createElement('div'); el.className = 'fpow';
    el.innerHTML = '<div role="dialog" aria-label="Power"><b>Power</b><button data-p="lock">Lock</button><button data-p="suspend">Sleep</button><button data-p="reboot">Restart</button><button data-p="poweroff">Shut down</button><button class="cancel" data-p="">Cancel</button></div>';
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b && e.target !== el) return; el.remove();
      const p = b ? b.dataset.p : '';
      if (p === 'lock') { S.locked = true; S.pin = null; S.fpok = false; S.launcher = S.panel = false; render(); }
      else if (p) F.call('power', p).catch(() => toast('Power controls work inside FluidOS'));
    });
    document.body.appendChild(el);
  };

  /* ---------- after every render ---------- */
  const _render = render;
  let welcomed = false;
  render = function () {
    if (tEl && tEl.isConnected) hadFocus = tEl.contains(document.activeElement);
    _render();
    const fh = dev.querySelector('.host[data-app="files"]');
    if (fh && F.bridge && !loaded[S.fs.loc]) loadDir(S.fs.loc);
    const th = dev.querySelector('.host[data-app="terminal"]');
    if (th) mountTerm(th);
    H.classList.toggle('locked', !!S.locked);
    try { syncInput(); syncSettings(); } catch (e) { /* not set up yet */ }
    if (!S.locked && !welcomed) { welcomed = true; setTimeout(() => notify({id:'fwelcome', app:'settings', t:'Welcome to FluidOS 0.3' + (FNI.build ? ' · build ' + FNI.build.slice(0, 10) : ''), b:form() === 'desktop' ? 'Every app here is a real app. Get more in the Store: Flathub, GitHub, Ubuntu packages and Android.' : 'Swipe down from the top for controls, up from the bottom to go home, in from the side to go back.', time:'now', acts:[]}), 900); }
    try { afterRender(); } catch (e) { /* set up later */ }
  };

  /* ---------- desktop session: background, panel and app windows (labwc) ---------- */
  const P = new URLSearchParams(location.search), MODE = P.get('mode') || 'kiosk', APPID = P.get('app');
  H.classList.add('mode-' + MODE);
  SRC.Linux = 'Linux app'; SRCRUN.Linux = 'a Linux app in its own window';
  const ALIAS = {}, RALIAS = {};
  const hue = t => { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  const addApp = (key, o) => { if (!A[key]) A[key] = {g:'box', c:[`hsl(${hue(key)} 60% 60%)`, `hsl(${hue(key)} 60% 42%)`], src:'Linux', cat:'Utilities', ...o}; };
  let APPS = [];
  let loadApps = () => Promise.resolve();

  /* windows from the window manager, shown in the dock */
  const TOPS = new Map();
  const keyOfTop = (t) => {
    const a = t.app_id || '';
    if (a.startsWith('fluidos-') && A[a.slice(8)]) return a.slice(8);
    const al = a.toLowerCase();
    const m = APPS.find(x => x.id.toLowerCase() === al || (x.wmclass && x.wmclass.toLowerCase() === al)) || APPS.find(x => x.exec && x.exec.toLowerCase() === al) || APPS.find(x => x.id.toLowerCase().endsWith('.' + al));
    if (m) { const k2 = 'x:' + m.id; return RALIAS[k2] || k2; }
    const k2 = 'w:' + (a || t.title || 'app'); addApp(k2, {n:t.title || a || 'App'}); return k2;
  };
  const syncWins = () => {
    const seen = new Set();
    S.wins = [...TOPS.values()].map(t => ({app:keyOfTop(t), tid:t.id, min:t.minimized, act:t.activated, ws:S.ws, x:0, y:0, w:800, h:600, z:t.id}))
      .filter(w => !seen.has(w.app) && seen.add(w.app));
  };
  F.on('toplevel', ev => { if (ev.ev === 'closed') TOPS.delete(ev.id); else TOPS.set(ev.id, ev); syncWins(); render(); });

  let realOpen = (id, arg) => {
    const key = ALIAS[id] || id;
    S.launcher = S.search = S.panel = false; S.menu = S.ctx = null;
    if (MODE === 'panel') {
      const t = [...TOPS.values()].find(x => keyOfTop(x) === id || keyOfTop(x) === key);
      if (t) { F.call('top', t.activated && !t.minimized ? 'minimize' : 'activate', t.id); render(); return; }
    }
    F.call('launch', key, arg || (id === 'files' ? S.fs.loc : id === 'terminal' ? cwd : null), id === 'files' && key !== 'files' ? 'files' : null).catch(fail);
    render();
  };
  if (MODE !== 'kiosk') { openApp = (id) => realOpen(id); ACT.open = b => realOpen(b.dataset.app); }
  const _mitem = ACT.mitem;
  ACT.mitem = b => {
    const v = b.dataset.v;
    if (MODE === 'app' && (v === 'Close window' || /^Quit /.test(v))) { F.call('quit'); return; }
    if (MODE === 'app' && ['Minimise', 'Maximise', 'Snap left', 'Snap right', 'Move to next desktop', 'New window'].includes(v)) { S.menu = S.ctx = null; if (v === 'New window') F.call('launch', APPID); render(); return; }
    _mitem(b);
  };

  /* panel: only the bars, the dock and pop-ups take clicks; the rest falls through to the windows */
  let lastInput = '', reserved = 0;
  const overlayOpen = () => !!(S.locked || S.launcher || S.panel || S.search || S.clip || S.ovw || S.menu || S.ctx || S.share || S.alttab || S.qm || S.info || S.wpick || S.wb || S.icsheet || document.querySelector('.fpow'));
  let syncInput = () => {
    if (MODE !== 'panel' || !F.bridge) return;
    const full = overlayOpen();
    const rects = full ? [] : [...dev.querySelectorAll('.dbar, .ddock, .banner')].map(el => { const r = el.getBoundingClientRect(); return [r.left - 4, r.top - 4, r.width + 8, r.height + 8].map(Math.round); });
    const sig = JSON.stringify([full, rects]);
    if (sig !== lastInput) { lastInput = sig; F.call('set_input', rects, full); F.call('set_keyboard', full); }
    const dk = dev.querySelector('.ddock');
    if (dk && !S.locked) { const want = Math.round(innerHeight - dk.getBoundingClientRect().top + 8); if (want > 0 && Math.abs(want - reserved) > 2) { reserved = want; F.call('set_reserve', want); } }
  };
  new MutationObserver(() => syncInput()).observe(document.body, {childList:true});
  F.on('ctl', c => {
    if (c === 'launcher') ACT.launcher(); else if (c === 'search') ACT.search(); else if (c === 'panel') { S.panel = !S.panel; render(); }
    else if (c.startsWith('open ')) realOpen(c.slice(5).trim());
    else if (c === 'unlock' && S.locked) { S.locked = false; S.pin = null; render(); }
    else if (c === 'lock') { S.locked = true; S.pin = null; S.fpok = false; render(); } else if (c === 'power') ACT.power();
  });

  /* settings are shared by every FluidShell process */
  let lastSet = '';
  const syncSettings = () => { const cur = JSON.stringify(S.set); if (lastSet && cur !== lastSet && F.bridge) F.call('settings_save', S.set); lastSet = cur; };
  F.on('settings', st => { Object.assign(S.set, st); lastSet = JSON.stringify(S.set); render(); });


  /* Dock hover is the page's own mark: CSS :hover stays on after the pointer leaves the panel */
  const hovSet = ic => document.querySelectorAll('.ddock .ic.hov').forEach(x => { if (x !== ic) x.classList.remove('hov'); }) || (ic && ic.classList.add('hov'));
  document.addEventListener('mouseover', e => hovSet(e.target.closest ? e.target.closest('.ddock .ic') : null));
  document.addEventListener('mouseleave', () => hovSet(null));
  window.addEventListener('blur', () => hovSet(null));
  window.__fluidLeave = () => hovSet(null);
