/* FluidOS native layer, part 3: the layout follows the screen (phone, tablet or desktop),
   and on phones and tablets the panel adds the touch gestures: pull down for notifications
   and controls, swipe up from the bottom edge for home and recent apps, swipe along it to
   switch apps, and swipe in from the side to go back. */

  /* ---------- which layout ---------- */
  let INP = {touch:false, pointer:true, keyboard:true};
  let FORM = 'desktop';
  const decideForm = () => {
    if (F.form) return F.form;
    if (S.set.layout && S.set.layout !== 'auto') return S.set.layout;
    if (MODE === 'app') return S.set.form_now || 'desktop';
    // the panel and background fill the screen, so their own size is the screen's (screen.width can be stale after a change)
    const full = MODE === 'panel' || MODE === 'background';
    const w = full ? innerWidth : (screen.width || innerWidth), h = full ? innerHeight : (screen.height || innerHeight);
    if (Math.min(w, h) < 600) return 'phone';
    if (INP.touch && !INP.pointer) return 'tablet';
    return 'desktop';
  };
  const curForm = () => FORM;
  const touchForm = () => FORM !== 'desktop';
  const applyForm = (f, why) => {
    const changed = f !== FORM; FORM = f;
    S.size = 'native'; S.input = f === 'desktop' ? 'desk' : 'touch'; S.orient = innerWidth < innerHeight ? 'portrait' : 'landscape';
    S.set.pcmode = false; S.tmode = 'full';
    H.classList.toggle('f-native', true);
    H.classList.toggle('touchform', f !== 'desktop');
    ['phone', 'tablet', 'desktop'].forEach(x => H.classList.toggle('form-' + x, x === f));
    if (MODE === 'panel' && F.bridge) {
      if (S.set.form_now !== f) S.set.form_now = f;
      if (changed || why === 'start') {
        const was = changed && why !== 'start';
        F.call('wm_form', f).then(() => {
          // windows that are already open follow the new layout too: full screen on phone and tablet, normal windows on desktop
          if (was) setTimeout(() => TOPS.forEach(t => F.call('top', f === 'desktop' ? 'unmaximize' : 'maximize', t.id).catch(() => {})), 300);
        }).catch(() => {});
        lastInput = ''; reserved = -1;
      }
    }
    if (changed) { S.panel = S.launcher = S.search = false; closeSwitcher(); }
    render();
  };
  if (MODE !== 'kiosk') form = () => FORM;
  const relayout = (why) => { if (MODE !== 'kiosk') applyForm(decideForm(), why); };
  const pollInputs = () => F.call('inputs').then(i => { const before = JSON.stringify(INP); INP = i; if (JSON.stringify(i) !== before) relayout('inputs'); }).catch(() => {});
  addEventListener('resize', () => { if (MODE !== 'kiosk' && MODE !== 'app') relayout('resize'); });
  F.on('settings', () => { if (MODE !== 'kiosk') { const f = decideForm(); if (f !== FORM) applyForm(f); } });

  /* ---------- panel: what takes touches, and the room it keeps free ---------- */
  const GEST = 22;                          // height of the bottom gesture strip, px
  const EDGEW = () => ({low:10, med:16, high:24})[S.set.backsens] || 16;
  const sbH = () => { const sb = dev.querySelector('.sb'); return sb ? Math.round(sb.getBoundingClientRect().height) : 30; };
  const _syncInput = syncInput;
  syncInput = () => {
    if (MODE !== 'panel' || !F.bridge) return;
    if (!touchForm()) return _syncInput();
    const full = overlayOpen() || swt.open || !!G;
    const W = innerWidth, Hh = innerHeight, top = sbH(), e = EDGEW();
    const nav = S.set.nav === 'buttons';
    const bottom = nav ? Math.round((dev.querySelector('.navbar') || {getBoundingClientRect:() => ({height:44})}).getBoundingClientRect().height) : GEST;
    const rects = full ? [] : [[0, 0, W, top], [0, Hh - bottom, W, bottom], [0, top, e, Hh - top - bottom], [W - e, top, e, Hh - top - bottom],
      ...[...dev.querySelectorAll('.banner')].map(el => { const r = el.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round); })];
    const sig = JSON.stringify([full, rects]);
    if (sig !== lastInput) { lastInput = sig; F.call('set_input', rects, full); F.call('set_keyboard', full && !swt.open && !G); }
    const want = top + 10000 * bottom;
    if (want !== reserved) { reserved = want; F.call('set_reserve', bottom, top); }
  };
  // GTK can drop a window's input shape (for example when it is resized): set it again now and then
  if (MODE === 'panel') setInterval(() => { if (touchForm() && !G) { lastInput = ''; syncInput(); } }, 2500);
  const _syncInputDesk = _syncInput;

  /* ---------- the windows, newest first ---------- */
  const ORDER = [];                          // toplevel ids, most recently active first
  const THUMB = {};                          // toplevel id -> screenshot path
  F.on('toplevel', ev => {
    const i = ORDER.indexOf(ev.id);
    if (ev.ev === 'closed') { if (i >= 0) ORDER.splice(i, 1); delete THUMB[ev.id]; }
    else if (ev.activated && !ev.minimized) { if (i >= 0) ORDER.splice(i, 1); ORDER.unshift(ev.id); }
    else if (i < 0) ORDER.push(ev.id);
    H.classList.toggle('app-top', !!activeTop());
    if (swt.open) drawSwitcher();
  });
  const activeTop = () => [...TOPS.values()].find(t => t.activated && !t.minimized);
  const shotActive = () => { const t = activeTop(); if (!t) return Promise.resolve(); return F.call('thumb', t.id).then(p => { if (p) THUMB[t.id] = p + '?' + Date.now(); }).catch(() => {}); };
  const goHomeReal = () => {
    closeSwitcher(); S.panel = S.launcher = S.search = false;
    shotActive().finally(() => { TOPS.forEach(t => { if (!t.minimized) F.call('top', 'minimize', t.id); }); });
    render();
  };
  const switchApp = (dir) => {
    const list = ORDER.filter(id => TOPS.has(id)); if (list.length < 2 && !(list.length === 1 && TOPS.get(list[0]).minimized)) return;
    const cur = activeTop(), target = dir > 0 ? (cur ? list[1] : list[0]) : list[list.length - 1];
    if (target == null) return;
    shotActive().finally(() => { F.call('top', 'activate', target); if (cur && S.set.form_now !== 'desktop') F.call('top', 'minimize', cur.id); });
  };
  // in phone and tablet layouts an app always fills the screen: opening one hides the others
  const _realOpen = realOpen;
  realOpen = (id, arg) => {
    if (!touchForm()) return _realOpen(id, arg);
    const key = ALIAS[id] || id;
    S.launcher = S.search = S.panel = false; S.menu = S.ctx = null; closeSwitcher();
    const t = [...TOPS.values()].find(x => keyOfTop(x) === id || keyOfTop(x) === key);
    if (t) { F.call('top', 'activate', t.id); render(); return; }
    F.call('launch', key, arg || null).catch(fail); render();
  };
  if (MODE !== 'kiosk') { openApp = (id) => realOpen(id); ACT.open = b => realOpen(b.dataset.app); }

  /* ---------- recent apps (switcher) ---------- */
  const swt = {open:false, el:null};
  const closeSwitcher = () => { if (swt.el) swt.el.remove(); swt.el = null; swt.open = false; if (typeof syncInput === 'function') try { syncInput(); } catch (e) { /* early */ } };
  const drawSwitcher = () => {
    if (!swt.el) { swt.el = document.createElement('div'); swt.el.className = 'fswt'; document.body.appendChild(swt.el); }
    const list = ORDER.filter(id => TOPS.has(id)).concat([...TOPS.keys()].filter(id => !ORDER.includes(id)));
    const cards = list.map(id => { const t = TOPS.get(id), k = keyOfTop(t), a = A[k] || {n:t.title};
      return `<div class="fcard" data-t="${id}"><div class="fcap">${A[k] ? icon(k) : ''}<b>${esc(a.n || t.title || 'App')}</b><button data-x="${id}" aria-label="Close">${ic('x')}</button></div><div class="fshot">${THUMB[id] ? `<img src="file://${encodeURI(THUMB[id].split('?')[0])}?${THUMB[id].split('?')[1] || ''}" alt="">` : `<span>${esc(t.title || '')}</span>`}</div></div>`; }).join('');
    swt.el.innerHTML = `<div class="fswl">${cards || '<p class="fempty">No recent apps</p>'}</div>${list.length ? '<button class="fclear">Clear all</button>' : ''}`;
    swt.el.classList.toggle('tab', FORM === 'tablet');
  };
  const openSwitcher = () => { swt.open = true; shotActive().finally(drawSwitcher); drawSwitcher(); syncInput(); };
  document.addEventListener('click', e => {
    if (!swt.el || !swt.el.contains(e.target)) return;
    const x = e.target.closest('[data-x]'), c = e.target.closest('.fcard');
    if (x) { F.call('top', 'close', +x.dataset.x); x.closest('.fcard').remove(); return; }
    if (e.target.closest('.fclear')) { TOPS.forEach(t => F.call('top', 'close', t.id)); closeSwitcher(); return; }
    if (c) { const id = +c.dataset.t, cur = activeTop(); F.call('top', 'activate', id); if (cur && cur.id !== id) F.call('top', 'minimize', cur.id); closeSwitcher(); return; }
    goHomeReal();
  }, true);
  // swipe a card up to close that app
  let cdrag = null;
  document.addEventListener('pointerdown', e => { const c = swt.el && e.target.closest('.fcard'); if (c && !e.target.closest('button')) cdrag = {el:c, sy:e.clientY, sx:e.clientX, moved:false}; }, true);
  document.addEventListener('pointermove', e => { if (!cdrag) return; const dy = e.clientY - cdrag.sy; if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(e.clientX - cdrag.sx)) { cdrag.moved = true; cdrag.el.style.transform = `translateY(${Math.min(0, dy)}px)`; cdrag.el.style.opacity = 1 + Math.min(0, dy) / 400; } }, true);
  document.addEventListener('pointerup', e => {
    if (!cdrag) return; const c = cdrag; cdrag = null; if (!c.moved) return;
    e.stopPropagation(); const dy = e.clientY - c.sy;
    if (dy < -120) { F.call('top', 'close', +c.el.dataset.t); c.el.remove(); } else { c.el.style.transform = ''; c.el.style.opacity = ''; }
    const kill = ev => { ev.stopPropagation(); ev.preventDefault(); removeEventListener('click', kill, true); }; addEventListener('click', kill, true); setTimeout(() => removeEventListener('click', kill, true), 50);
  }, true);

  /* ---------- gestures in the panel (phone and tablet) ---------- */
  let G = null;                              // the gesture in progress
  const gestureOK = () => MODE === 'panel' && touchForm() && !S.locked && F.bridge;
  const pnl = () => dev.querySelector('.panel');
  const setPull = (y) => { const p = pnl(), o = dev.querySelector('.ovl'); if (!p) return; const h = p.offsetHeight || innerHeight; const t = Math.min(0, y - h);
    p.style.transition = 'none'; p.style.transform = `translateY(${t}px)`; if (o) { o.style.transition = 'none'; o.style.opacity = Math.max(0, Math.min(1, y / h)); } };
  const settlePull = (open) => { const p = pnl(), o = dev.querySelector('.ovl'); if (!p) { S.panel = open; render(); return; }
    p.style.transition = 'transform .22s ease'; if (o) o.style.transition = 'opacity .22s ease';
    p.style.transform = open ? 'translateY(0)' : `translateY(-${p.offsetHeight || innerHeight}px)`; if (o) o.style.opacity = open ? 1 : 0;
    setTimeout(() => { S.panel = open; render(); const p2 = pnl(); if (p2) { p2.style.transform = ''; p2.style.transition = ''; } }, 230); };
  const gpill = () => { let el = document.querySelector('.fgest'); if (!el) { el = document.createElement('div'); el.className = 'fgest'; el.innerHTML = '<i class="fgcard"></i><i class="fgpill"></i>'; document.body.appendChild(el); } return el; };
  addEventListener('pointerdown', e => {
    if (!gestureOK() || G) return;
    const x = e.clientX, y = e.clientY, W = innerWidth, Hh = innerHeight, top = sbH(), ew = EDGEW();
    const panelOpen = S.panel && pnl();
    if (panelOpen && !e.target.closest('button,input,[data-vs],.nc,a,select')) { G = {t:'close', sy:y, sx:x, moved:false}; return; }
    if (overlayOpen() || swt.open) return;
    if (y <= top + 4) { G = {t:'pull', sy:y, sx:x, moved:false, at:Date.now()}; e.stopPropagation(); return; }
    if (S.set.nav !== 'buttons' && y >= Hh - GEST - 2) { G = {t:'home', sy:y, sx:x, moved:false, at:Date.now(), lastMove:Date.now(), lx:x, ly:y}; e.stopPropagation(); e.preventDefault(); syncInput(); return; }
    if (x <= ew || x >= W - ew) { G = {t:'back', side:x <= ew ? 'l' : 'r', sx:x, sy:y, moved:false}; e.stopPropagation(); e.preventDefault(); syncInput(); }
  }, true);
  addEventListener('pointermove', e => {
    if (!G) return;
    const dx = e.clientX - G.sx, dy = e.clientY - G.sy;
    if (G.t === 'pull') {
      if (!G.moved && dy > 8) { G.moved = true; S.panel = true; S.anim = false; render(); }
      if (G.moved) setPull(dy + 30); e.stopPropagation(); return;
    }
    if (G.t === 'close') { if (!G.moved && dy < -10 && Math.abs(dy) > Math.abs(dx)) G.moved = true; if (G.moved) { const p = pnl(); setPull((p ? p.offsetHeight : innerHeight) + Math.min(0, dy)); e.stopPropagation(); } return; }
    if (G.t === 'home') {
      e.stopPropagation(); if (Math.abs(dx) > 6 || Math.abs(dy) > 6) G.moved = true;
      const g = gpill(), up = Math.max(0, -dy);
      g.style.setProperty('--up', up + 'px'); g.style.setProperty('--dx', dx + 'px'); g.classList.add('on'); g.classList.toggle('hold', !!G.recents);
      if (Math.hypot(e.clientX - G.lx, e.clientY - G.ly) > 6) { G.lastMove = Date.now(); G.lx = e.clientX; G.ly = e.clientY; clearTimeout(G.ht);
        if (up > 60 && !G.recents) G.ht = setTimeout(() => { if (G && G.t === 'home' && !G.recents) { G.recents = true; g.classList.add('hold'); openSwitcher(); } }, 260); }
      return;
    }
    if (G.t === 'back') {
      e.stopPropagation(); const d = G.side === 'l' ? dx : -dx; if (d > 8) G.moved = true;
      const arc = dev.querySelector('#backarc') || (() => { const a = document.createElement('div'); a.className = 'backarc'; a.id = 'backarc'; a.innerHTML = ic('back'); dev.appendChild(a); return a; })();
      if (G.moved) { const p = Math.max(0, Math.min(1, d / 90)); arc.className = `backarc on ${G.side} ${p >= .55 ? 'go' : ''}`; arc.style.setProperty('--p', p); arc.style.top = (e.clientY - 28) + 'px'; }
    }
  }, true);
  addEventListener('pointerup', e => {
    if (!G) return;
    const g0 = G; G = null; clearTimeout(g0.ht);
    const dx = e.clientX - g0.sx, dy = e.clientY - g0.sy, fast = Date.now() - (g0.at || 0) < 250;
    if (g0.t === 'pull') { if (g0.moved) { e.stopPropagation(); settlePull(dy > 90 || (fast && dy > 30)); } else { S.panel = true; S.anim = true; render(); } syncInput(); return; }
    if (g0.t === 'close') { if (g0.moved) { e.stopPropagation(); settlePull(!(dy < -60)); swallowClick(); } syncInput(); return; }
    if (g0.t === 'home') {
      e.stopPropagation(); const gp = document.querySelector('.fgest'); if (gp) gp.classList.remove('on', 'hold');
      if (g0.recents) { swallowClick(); syncInput(); return; }
      if (Math.abs(dx) > 60 && Math.abs(dy) < 50) switchApp(dx < 0 ? 1 : -1);
      else if (-dy > 40 || (fast && -dy > 15)) goHomeReal();
      swallowClick(); syncInput(); return;
    }
    if (g0.t === 'back') {
      e.stopPropagation(); const arc = dev.querySelector('#backarc'); if (arc) arc.className = 'backarc';
      const d = g0.side === 'l' ? dx : -dx;
      if (d > 50) { if (swt.open) closeSwitcher(); else if (S.panel) { S.panel = false; render(); } else sendBack(); }
      swallowClick(); syncInput();
    }
  }, true);
  addEventListener('pointercancel', () => { if (G && G.t === 'pull' && G.moved) settlePull(false); G = null; const gp = document.querySelector('.fgest'); if (gp) gp.classList.remove('on', 'hold'); }, true);
  // The back key goes to the app on top: give it the keyboard first (a tap on the shell can leave no window focused)
  const sendBack = () => {
    const t = activeTop() || TOPS.get(ORDER[0]);
    if (t) F.call('top', 'activate', t.id);
    setTimeout(() => F.call('key', 'back').catch(() => {}), 120);
  };
  const swallowClick = () => { const kill = ev => { ev.stopPropagation(); ev.preventDefault(); }; addEventListener('click', kill, true); setTimeout(() => removeEventListener('click', kill, true), 60); };
  // Lock screen: swipe up from anywhere to unlock, iPhone style; the lock screen follows the finger
  let LK = null;
  const lockEl = () => dev.querySelector('.lock');
  addEventListener('pointerdown', e => {
    if (MODE !== 'panel' || !S.locked || S.pin !== null || (e.target.closest('button,input,a') && !e.target.closest('.swipe'))) return;
    LK = {sy:e.clientY, moved:false};
  }, true);
  addEventListener('pointermove', e => {
    if (!LK) return; const dy = Math.min(0, e.clientY - LK.sy); if (dy < -8) LK.moved = true;
    const l = lockEl(); if (l && LK.moved) { l.style.transition = 'none'; l.style.transform = `translateY(${dy}px)`; l.style.opacity = String(Math.max(.2, 1 + dy / 500)); }
  }, true);
  addEventListener('pointerup', e => {
    if (!LK) return; const dy = e.clientY - LK.sy, moved = LK.moved; LK = null;
    const l = lockEl(); if (l) { l.style.transition = 'transform .25s, opacity .25s'; l.style.transform = ''; l.style.opacity = ''; }
    if (moved) { swallowClick(); if (dy < -80) ACT.unlockstart(); }
    // on a computer a click anywhere on the lock screen brings up the password, like a Mac
    else if (curForm() === 'desktop' && !e.target.closest('button,input,a')) ACT.unlockstart();
  }, true);
  // the three-button bar and the home bar's own buttons
  const _goHomeBtn = () => goHomeReal();
  dev.addEventListener('click', e => {
    if (!gestureOK()) return;
    if (e.target.closest('[data-hb]')) { e.stopImmediatePropagation(); _goHomeBtn(); return; }
    if (e.target.closest('[data-act="recents"]')) { e.stopImmediatePropagation(); swt.open ? closeSwitcher() : openSwitcher(); return; }
    if (e.target.closest('.navbar [data-act="back"]')) { e.stopImmediatePropagation(); sendBack(); }
  }, true);

  /* ---------- app windows: back key, and the touch layout inside them ---------- */
  if (MODE === 'app') {
    document.addEventListener('keydown', e => {
      if (e.key === 'BrowserBack' || e.key === 'GoBack' || (e.altKey && e.key === 'ArrowLeft')) {
        e.preventDefault(); e.stopPropagation();
        // Like Android: go back inside the app, and at its first screen send it to the background
        if (VIEWS.settings && VIEWS.settings.el.isConnected && SS.sel) { SS.sel = null; drawSet(); return; }
        if (S.qm || S.menu || S.ctx || S.search || S.share || (S.cur === 'files' && (S.fs.f || S.fs.hist.length))) { try { back(); } catch (x) { /* nothing */ } return; }
        F.call('minimize').catch(() => {});
      }
    }, true);
  }

  /* ---------- a quick tap must never turn into a long press ----------
     WebKit sometimes drops the pointerup in the Home Screen and panel; the host passes every release on. */
  // Set by the host from GTK's own event times: was the finger already lifted, and after how long?
  const HW = {down:false, up:false, held:0};
  window.__fluidPress = () => { HW.down = true; HW.up = false; };
  window.__fluidUp = (held) => { HW.down = false; HW.up = true; HW.held = held; };
  // The Home Screen's long press asks this before it opens a menu: a quick tap whose finger-up is still on its way is not a long press
  window.__fluidQuick = () => F.bridge && HW.up && HW.held < 500;

  /* ---------- debugging: FLUID_DEBUG=1 logs pointer events to the session log ---------- */
  if (P.get('debug')) addEventListener('keydown', e => console.log(`[${MODE}] keydown ${e.key} alt=${e.altKey}`), true);
  if (P.get('debug')) ['pointerdown', 'pointerup', 'pointercancel', 'click'].forEach(t => addEventListener(t, e => console.log(`[${MODE}] ${t} ${e.pointerType || ''} ${Math.round(e.clientX)},${Math.round(e.clientY)} ${e.target && e.target.className && e.target.className.baseVal == null ? e.target.className : e.target.tagName}`), true));

  /* ---------- start ---------- */
  remapPlaces();
  if (MODE === 'app') {
    S.locked = false; welcomed = true;
    if (APPID === 'files' && P.get('arg')) S.fs.loc = P.get('arg');
    if (APPID === 'terminal' && P.get('arg')) cwd = P.get('arg');
    if (APPID === 'terminal' && P.get('cmd')) termCmd = P.get('cmd');
    if (APPID === 'settings' && P.get('arg') && SP[P.get('arg')]) { SS.sel = P.get('arg'); }
    S.wins = [{app:APPID, x:0, y:0, w:innerWidth, h:innerHeight, z:1, min:false, max:true, ws:1}]; S.cur = APPID;
    document.title = P.get('cmd') === 'pwsh' ? 'PowerShell' : (A[APPID] || {}).n || 'FluidOS';
  } else if (MODE === 'background') { window.FLUID_NOWIN = true; S.locked = false; welcomed = true; }
  else if (MODE === 'panel') { window.FLUID_NOWIN = true; S.locked = true; }
  else S.locked = true;
  if (F.bridge) {
    F.call('settings_load').then(st => { if (st) Object.assign(S.set, st); if (MODE === 'panel') S.set.form_now = null; lastSet = JSON.stringify(S.set); relayout('settings'); }).catch(() => {});
    F.call('sysinfo').then(i => { fillInfo(i); remapPlaces(); infoReady = true; Object.keys(loaded).forEach(x => delete loaded[x]); loadDir('Recents'); render(); }).catch(() => { infoReady = true; });
    if (MODE !== 'kiosk') loadApps();
    if (MODE === 'panel' || MODE === 'background') { pollInputs(); setInterval(pollInputs, 4000); }
    if (MODE === 'panel') { loadCtl(); setInterval(() => { if (S.panel || Date.now() - ctlAt > 30000) loadCtl(); }, 5000); }
  }
  if (MODE === 'kiosk') {
    const first = F.form || (Math.min(innerWidth, innerHeight) < 600 ? 'phone' : 'desktop');
    setForm(first);
    if (!sessionStorage.fluidHint) { sessionStorage.fluidHint = 1; setTimeout(() => hint('Ctrl+Shift+1 phone · 2 tablet · 3 desktop'), 1500); }
  } else applyForm(decideForm(), 'start');
