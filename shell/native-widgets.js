/* FluidOS native layer, part 4: widgets. Every widget shows the real system: weather from Open-Meteo,
   the calendar, what is playing (MPRIS), batteries (UPower), CPU, memory and storage. Apps with no widgets
   of their own get generated ones built from what they really share: their .desktop actions, their
   notifications, their media player and their recent files. Your own widgets read a web API, a command
   or an RSS feed. The Home Screen and desktop layout, widgets included, are saved and kept after a restart. */

  /* ---------- live data from the system ---------- */
  const WD = {wx:null, wxErr:'', media:[], batt:null, load:null, recent:{}, cust:{}};
  // extra weather glyphs (the shell's own icon table is out of reach here, so these are drawn the same way as ic())
  const WXG = {cloud:'<path d="M7.5 18.5h9.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 11a3.75 3.75 0 0 0 1.3 7.5z"/>', snow:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    storm:'<path d="M7.5 15.5h9.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 8a3.75 3.75 0 0 0 1.3 7.5z"/><path d="M12.5 15l-2 4h3l-2 3.5"/>'};
  const wic = k => WXG[k] ? `<svg class="g" viewBox="0 0 24 24" aria-hidden="true">${WXG[k]}</svg>` : ic(k);
  // WMO weather codes, as Open-Meteo reports them
  const wxIcon = c => c <= 1 ? 'sun' : c <= 3 || c === 45 || c === 48 ? 'cloud' : c >= 95 ? 'storm' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : 'drop';
  const wxText = c => ({0:'Clear', 1:'Mostly clear', 2:'Partly cloudy', 3:'Cloudy', 45:'Fog', 48:'Fog'})[c] || (c >= 95 ? 'Thunderstorms' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'Snow' : c >= 51 && c <= 57 ? 'Drizzle' : 'Rain');
  const shown = () => { const k = new Set([...(S.hp.items || []), ...S.dw.map(o => o.k)]); return [...k].filter(x => x.startsWith('wid:')).map(x => x.slice(4)); };
  const uses = name => shown().some(k => k === name || (cwOf(k) || {}).tpl === name) || S.wpick || !!S.ab || !!S.wcz || (S.locked && S.set.lockwid);
  let wdSig = '';
  const refresh = (force) => {
    if (!F.bridge || (MODE !== 'panel' && MODE !== 'background' && MODE !== 'kiosk')) return;
    const jobs = [];
    if (force || uses('weather')) jobs.push(F.call('weather', S.set.wcity || '').then(w => { WD.wx = w; WD.wxErr = ''; }, e => { WD.wxErr = String(e && e.message || e); }));
    if (force || uses('music') || uses('media')) jobs.push(F.call('media').then(m => { WD.media = m || []; }, () => {}));
    if (force || uses('batt')) jobs.push(F.call('batteries').then(b => { WD.batt = b || []; }, () => {}));
    if (force || uses('sys')) jobs.push(F.call('load').then(l => { WD.load = l; }, () => {}));
    shown().forEach(k => { const c = cwOf(k); if (c && c.kind === 'app' && c.tpl === 'files') jobs.push(F.call('recent_files', realOf(c.app) || '', 4).then(r => { WD.recent[c.app] = r; }, () => {})); });
    shown().forEach(k => { const c = S.cw[k]; if (c && c.def && c.def.src && !c.kind) jobs.push(readSrc(k)); });
    Promise.all(jobs).then(() => { const sig = JSON.stringify(WD); if (sig !== wdSig) { wdSig = sig; render(); } });
  };
  setInterval(() => { if (!S.locked || S.set.lockwid) refresh(); }, 20000);
  setTimeout(() => refresh(true), 2500);

  /* ---------- FluidOS's own widgets ---------- */
  const wnone = (t, s) => `<small style="opacity:.8">${t}</small>${s ? `<small style="opacity:.65">${s}</small>` : ''}`;
  const wpct = (label, g, v, sub) => `<span class="brow">${ic(g)} ${label}<b>${v}%</b></span><span class="wbar"><i style="width:${v}%"></i></span>${sub ? `<small style="opacity:.7">${sub}</small>` : ''}`;
  const day = d => new Date(d + 'T12:00').toLocaleDateString(undefined, {weekday:'short'});
  Object.assign(WIDS, {
    weather:{n:'Weather', h:(sz) => { const w = WD.wx;
      if (!w) return `<b>Weather</b>${WD.wxErr ? wnone('No weather right now', /where|find/i.test(WD.wxErr) ? 'Long-press › Customize to set your city' : 'It needs the internet') : wnone('Loading…')}`;
      return `<b>${esc(w.place)}</b><span class="big">${w.temp}°</span><small>${wxText(w.code)} · H ${w.hi}° L ${w.lo}°</small>`
        + (sz === 'm' || sz === 'l' ? `<span class="wfc">${w.hours.map(([h, t, c], i) => `<span><small>${i ? h : 'Now'}</small>${wic(wxIcon(c))}<b>${t}°</b></span>`).join('')}</span>` : '')
        + (sz === 'l' ? `<span class="wdays">${w.days.map(([d, hi, lo, c]) => `<span><b>${day(d)}</b>${wic(wxIcon(c))}<small>${lo}°</small><i></i><b>${hi}°</b></span>`).join('')}</span>` : ''); }},
    cal:{n:'Calendar', cls:'calw', app:null, h:(sz) => { const d = new Date(), y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      const head = `<span class="d">${d.toLocaleDateString(undefined, {weekday:'long'}).toUpperCase()}</span><b style="font-size:1.8em;font-weight:400;line-height:1">${d.getDate()}</b><small>${d.toLocaleDateString(undefined, {month:'long', year:'numeric'})}</small>`;
      if (sz === 's') return head + `<button class="wbtn" data-act="open" data-app="calendar">Open Calendar</button>`;
      const cells = [...Array(first).fill(''), ...Array.from({length:days}, (_, i) => i + 1)];
      return head + `<span class="wmon">${['M','T','W','T','F','S','S'].map(x => `<small>${x}</small>`).join('')}${cells.map(n => `<i class="${n === d.getDate() ? 'on' : ''}">${n}</i>`).join('')}</span>`; }},
    music:{n:'Now playing', cls:'musw', h:(sz) => { const p = WD.media[0];
      if (!p) return `<b>Now playing</b>${wnone('Nothing is playing', 'Music and videos show up here')}<button class="wbtn" data-act="open" data-app="music">Open Music</button>`;
      return `<b>Now playing</b><span style="display:flex;gap:.6em;align-items:center;margin-top:auto">${p.art ? `<img src="${esc(p.art)}" style="width:2.6em;height:2.6em;border-radius:.5em;object-fit:cover;flex:none" alt="">` : ''}<small><b>${esc(p.title || 'Unknown')}</b><br>${esc(p.artist || p.player)}</small></span>`
        + `<span class="wctl"><button data-act="wmedia" data-v="previous" data-p="${esc(p.player)}" aria-label="Previous">${ic('prev')}</button><button data-act="wmedia" data-v="play-pause" data-p="${esc(p.player)}" aria-label="${p.status === 'Playing' ? 'Pause' : 'Play'}">${ic(p.status === 'Playing' ? 'pause' : 'play')}</button><button data-act="wmedia" data-v="next" data-p="${esc(p.player)}" aria-label="Next">${ic('next')}</button></span>`; }},
    batt:{n:'Batteries', cls:'batw', h:() => { const b = WD.batt;
      if (!b) return `<b>Batteries</b>${wnone('Loading…')}`;
      if (!b.length) return `<b>Batteries</b>${wnone('No batteries here', 'This computer runs on mains power. Bluetooth devices show up when connected.')}`;
      return `<b>Batteries</b>${b.map(x => `<span class="brow">${ic(x.kind)} ${esc(x.name)}<b>${x.pct}%${x.charging ? ' ⚡' : ''}</b></span>`).join('')}`; }},
    sys:{n:'This device', cls:'batw', h:(sz) => { const l = WD.load;
      if (!l) return `<b>This device</b>${wnone('Loading…')}`;
      return `<b>This device</b>${wpct('CPU', 'pulse', l.cpu)}${wpct('Memory', 'layers', l.mem, sz !== 's' ? `of ${l.memT} GB` : '')}${wpct('Storage', 'disk', l.disk, sz !== 's' ? `${l.diskFree} GB free` : '')}`; }}
  });
  WIDS.cal.app = 'calendar'; WIDS.weather.app = null;

  /* ---------- generated widgets for any app, from what it really shares ---------- */
  const realOf = id => id.startsWith('x:') ? id : ALIAS[id] || null;
  const appInfo = id => { const r = realOf(id); return r && APPS ? APPS.find(a => 'x:' + a.id === r) : null; };
  // FluidOS's own apps have no .desktop actions: these are their real shortcuts
  const OWNACTS = {files:[['Home', 'Home'], ['Downloads', 'Downloads'], ['Documents', 'Documents'], ['Pictures', 'Pictures']], terminal:[['New window', '']],
    notes:[['New note', '']], store:[['Open the Store', '']], settings:[['Open Settings', '']], monitor:[['Processes', '']]};
  const actList = id => { const a = appInfo(id); if (a && a.actions && a.actions.length) return a.actions.map(x => [x.name, x.id]); return OWNACTS[id] || [['Open', '']]; };
  actsOf = id => actList(id).map(x => x[0]);
  const isPlayer = id => { const a = appInfo(id); return ['music', 'voicememo'].includes(id) || !!(a && /audio|video|music|player/i.test((a.cat || '') + ' ' + (a.exec || '') + ' ' + (a.name || ''))); };
  const notifsOf = id => S.notifs.filter(n => n.app === id);
  autoTpls = id => ['acts', ...(isPlayer(id) ? ['media'] : []), 'notif', ...(realOf(id) && !isPlayer(id) ? ['files'] : []), 'tile'].slice(0, 3);
  // the widget builder offers media controls only for apps that play music or video
  let mediaFor = -1;
  const syncMedia = () => { const n = (APPS || []).length; if (n === mediaFor) return; mediaFor = n; MEDIA.splice(0, MEDIA.length, ...Object.keys(A).filter(id => !A[id].gone && isPlayer(id))); };
  ['abuild', 'abset'].forEach(k => { const f = ACT[k]; ACT[k] = b => { syncMedia(); f(b); }; });
  Object.assign(ATPL.count, {n:'Unread count', d:'How many of its notifications you haven’t seen'});
  appWidBody = (c, sz) => { const a = A[c.app] || A.files, n = c.n || a.n, big = sz !== 's';
    const head = c.ttl === false ? '' : `<b class="awh">${icon(c.app)}<span>${esc(n)}</span></b>`;
    switch (c.tpl) {
      case 'notif': { const nf = notifsOf(c.app)[0];
        return head + (nf ? `<small class="awn"><b>${esc(nf.t)}</b><br>${esc(nf.b || '')}</small>` : `<small class="awn">No new notifications</small>`) + (big ? `<button class="wbtn" data-act="open" data-app="${c.app}">Open ${esc(a.n)}</button>` : ''); }
      case 'count': { const k = notifsOf(c.app).length; return head + `<span class="big">${k}</span><small>${k === 1 ? 'notification' : 'notifications'} from ${esc(a.n)}</small>`; }
      case 'media': { const p = WD.media.find(m => (appInfo(c.app) || {exec:'~'}).exec && m.player.toLowerCase().includes(((appInfo(c.app) || {}).exec || c.app).toLowerCase().slice(0, 6))) || WD.media[0];
        if (!p) return head + `<small>Nothing playing in ${esc(a.n)}</small><span class="wctl"><button data-act="open" data-app="${c.app}" aria-label="Open">${ic('play')}</button></span>`;
        return head + `<small><b>${esc(p.title || 'Unknown')}</b><br>${esc(p.artist || a.n)}</small><span class="wctl"><button data-act="wmedia" data-v="previous" data-p="${esc(p.player)}" aria-label="Previous">${ic('prev')}</button><button data-act="wmedia" data-v="play-pause" data-p="${esc(p.player)}" aria-label="Play or pause">${ic(p.status === 'Playing' ? 'pause' : 'play')}</button><button data-act="wmedia" data-v="next" data-p="${esc(p.player)}" aria-label="Next">${ic('next')}</button></span>`; }
      case 'files': { const r = WD.recent[c.app];
        if (!r) { if (F.bridge) F.call('recent_files', realOf(c.app) || '', 4).then(x => { WD.recent[c.app] = x; render(); }).catch(() => {}); WD.recent[c.app] = []; }
        const list = (WD.recent[c.app] || []).slice(0, big ? 3 : 2);
        return head + (list.length ? list.map(f => `<button class="awf" data-act="wfile" data-app="${c.app}" data-v="${esc(f.path)}">${ic('doc')}<span>${esc(f.name)}</span></button>`).join('') : `<small class="awn">Files you open in ${esc(a.n)} show up here</small>`); }
      case 'tile': return `<button class="awt" data-act="open" data-app="${c.app}">${icon(c.app)}<b>${esc(n)}</b></button>`;
      default: { const all = actList(c.app), names = (c.acts && c.acts.length ? c.acts : all.slice(0, 2).map(x => x[0])).slice(0, big ? 4 : 2);
        return head + `<span class="awa">${names.map(t => `<button data-act="wrun" data-app="${c.app}" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</span>`; }
    }
  };
  ACT.wrun = b => { const id = b.dataset.app, hit = actList(id).find(x => x[0] === b.dataset.v); if (!hit) return;
    const r = realOf(id);
    if (r && hit[1]) F.call('app_action', r, hit[1]).catch(e => toast(String(e.message || e)));
    else F.call('launch', id, hit[1] || null).catch(() => ACT.open({dataset:{app:id}})); };
  ACT.wmedia = b => F.call('media', b.dataset.v, b.dataset.p || null).then(m => { WD.media = m || []; render(); }).catch(() => toast('No media player is running'));
  ACT.wfile = b => F.call('open_with', realOf(b.dataset.app), b.dataset.v).catch(e => toast(String(e.message || e)));
  ACT.abexp = () => { const w = S.ab; F.call('widget_export', w.n || A[w.app].n, {fluidos_widget:1, kind:'app', app:realOf(w.app) || w.app, tpl:w.tpl, acts:w.acts, name:w.n, color:w.color, size:w.sz})
    .then(p => toast('Saved ' + p.split('/').pop() + ' in Documents')).catch(e => toast(String(e.message || e))); };

  /* ---------- widgets you make: a web API, a command or an RSS feed ---------- */
  const WBL2 = {json:['Web address (returns JSON)', 'Value to show (a path like data.price)'], shell:['Command', 'Which line of its output (1 = first)'], rss:['Feed address', '']};
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : Math.round(m / 60) + ' h ago'; };
  const readSrc = (k) => { const c = S.cw[k], d = c.def, last = WD.cust[k];
    if (last && Date.now() - last.t < (+d.r || 15) * 60000 - 5000) { c.val = last.val; c.when = ago(last.t); return Promise.resolve(); }
    return F.call('wsource', d.src, d.u, d.p || '').then(o => { WD.cust[k] = {t:Date.now(), val:String(o.val)}; c.val = String(o.val); c.when = 'just now'; },
      e => { c.val = '—'; c.when = 'couldn’t read it'; }); };
  wbPrev = () => { const w = S.wb; return `<div class="wid cw ${w.size === 'wide' ? 'w4' : ''}" style="background:${w.color}"><span class="wsrc">${ic('api')} ${esc(w.n || 'My widget')}</span><span class="big">${esc(w.x)}${esc(w.val != null ? w.val : '—')}</span><small>${w.src === 'shell' ? 'command' : esc(hostOf(w.u))} · every ${w.r} min</small></div>`; };
  wbHTML = () => { const w = S.wb, L = WBL2[w.src] || WBL2.json;
    return `<div class="ovl" data-act="close"></div><div class="sheet wbld" role="dialog" aria-label="Make a widget"><div class="sh"><b style="flex:1;font-size:1.15em">${w.edit ? 'Edit widget' : 'Make a widget'}</b><button data-act="close" aria-label="Close">${ic('x')}</button></div>
  <div class="wbg"><div class="wbf">
    <label class="hdr" for="wbn">Name</label><input id="wbn" class="tin" value="${esc(w.n)}" autocomplete="off">
    <div class="hdr">Source</div><div class="segc">${[['json', 'Web API'], ['shell', 'Command'], ['rss', 'RSS feed']].map(([v, l]) => `<button class="${w.src === v ? 'on' : ''}" data-act="wbset" data-k="src" data-v="${v}">${l}</button>`).join('')}</div>
    <label class="hdr" for="wbu">${L[0]}</label><input id="wbu" class="tin mono" value="${esc(w.u)}" autocomplete="off" spellcheck="false">
    ${L[1] ? `<label class="hdr" for="wbp">${L[1]}</label><input id="wbp" class="tin mono" value="${esc(w.p)}" autocomplete="off" spellcheck="false">` : ''}
    <label class="hdr" for="wbx">Text before the value</label><input id="wbx" class="tin" value="${esc(w.x)}" autocomplete="off">
    <div class="hdr">Refresh every</div><div class="segc">${[['5', '5 min'], ['15', '15 min'], ['60', '1 hour']].map(([v, l]) => `<button class="${w.r === v ? 'on' : ''}" data-act="wbset" data-k="r" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="hdr">Size</div><div class="segc">${[['small', 'Small'], ['wide', 'Wide']].map(([v, l]) => `<button class="${w.size === v ? 'on' : ''}" data-act="wbset" data-k="size" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="hdr">Colour</div><div class="glys">${WBC.map(c => `<button class="sw2 ${w.color === c ? 'on' : ''}" style="background:${c}" data-act="wbset" data-k="color" data-v="${c}" aria-label="Colour"></button>`).join('')}</div>
  </div><div class="wbp"><div class="hdr">Preview</div><div id="wbprev">${wbPrev()}</div>
    <button class="pbtn ghost" data-act="wbtest">${ic('play')} Test the source</button>
    ${w.err ? `<p class="note" style="margin:0;padding:0;color:#ff453a">${esc(w.err)}</p>` : w.val != null ? `<p class="note" style="margin:0;padding:0">It shows <b>${esc(w.x)}${esc(w.val)}</b>.</p>` : `<p class="note" style="margin:0;padding:0">${w.src === 'shell' ? 'The command runs on this device as you.' : 'Try for example https://api.open-meteo.com/v1/forecast?latitude=52.5&longitude=13.4&current=temperature_2m with current.temperature_2m'}</p>`}
  </div></div>
  <div class="iacts"><button class="pbtn ghost" data-act="wbexp">Export</button><button class="pbtn" data-act="wbadd">${w.edit ? 'Save' : form() === 'desktop' ? 'Add to desktop' : 'Add to Home Screen'}</button></div></div>`; };
  const wbRead = () => { const w = S.wb; [['wbn', 'n'], ['wbu', 'u'], ['wbp', 'p'], ['wbx', 'x']].forEach(([id, k]) => { const el = dev.querySelector('#' + id); if (el) w[k] = el.value; }); };
  ACT.wbuild = () => { S.wpick = false; S.info = null; S.wb = {n:'Uptime', src:'shell', u:'uptime -p', p:'1', x:'', r:'15', size:'small', color:WBC[1], val:null}; S.anim = true; render(); };
  const _wbset = ACT.wbset; ACT.wbset = b => { wbRead(); if (b.dataset.k === 'src') { S.wb.val = null; S.wb.err = ''; } _wbset(b); };
  ACT.wbtest = () => { wbRead(); const w = S.wb; w.err = ''; w.val = '…'; render();
    F.call('wsource', w.src, w.u, w.p || '').then(o => { w.val = String(o.val); render(); }, e => { w.val = null; w.err = 'Couldn’t read it: ' + String(e && e.message || e); render(); }); };
  ACT.wbadd = () => { wbRead(); const w = S.wb, id = w.edit || 'c' + (S.nid++), def = {n:w.n, src:w.src, u:w.u, p:w.p, x:w.x, r:w.r, size:w.size, color:w.color};
    S.cw[id] = {n:w.n || 'My widget', x:w.x, val:w.val != null && w.val !== '…' ? w.val : '—', sub:w.src === 'shell' ? 'Command' : hostOf(w.u), when:w.val != null ? 'just now' : '', size:w.size, color:w.color, def};
    if (w.val != null) WD.cust[id] = {t:Date.now(), val:w.val};
    S.wb = null;
    if (w.edit) { render(); toast('Widget saved'); return; }
    S.hp.wsz['wid:' + id] = w.size === 'wide' ? 'm' : 's';
    if (form() === 'desktop') { placeWid('wid:' + id); return; }
    if (!S.hp.items) homeItems(); S.hp.items.unshift('wid:' + id); S.edit = true; render(); refresh(); };
  ACT.wbexp = () => { wbRead(); const w = S.wb; F.call('widget_export', w.n || 'My widget', {fluidos_widget:1, kind:'source', src:w.src, url:w.u, path:w.p, prefix:w.x, refresh_min:+w.r, size:w.size, color:w.color})
    .then(p => toast('Saved ' + p.split('/').pop() + ' in Documents')).catch(e => toast(String(e.message || e))); };

  /* ---------- customizing: the weather widget's city ---------- */
  window.__wczExtra = id => id === 'weather' ? `<label class="hdr" for="wcity">City</label><input id="wcity" class="tin" placeholder="Found automatically from your internet connection" value="${esc(S.set.wcity || '')}" autocomplete="off">` : '';
  dev.addEventListener('change', e => { if (e.target.id === 'wcity') { S.set.wcity = e.target.value.trim(); WD.wx = null; WD.wxErr = ''; render(); refresh(true); } });

  /* ---------- lock screen widgets: real ones ---------- */
  window.__lockWid = () => { const w = WD.wx, b = (WD.batt || [])[0], p = WD.media[0];
    return [w ? `<span>${wic(wxIcon(w.code))} ${w.temp}° ${esc(w.place)}</span>` : '', p && p.status === 'Playing' ? `<span>${ic('play')} ${esc(p.title)}</span>` : '', b ? `<span>${ic('batt')} ${b.pct}%</span>` : ''].join(''); };

  /* ---------- keep the Home Screen, desktop widgets and custom widgets after a restart ---------- */
  if (!S.dw.length) S.dw.push({k:'wid:weather', x:null, y:24}, {k:'wid:cal', x:null, y:214});
  const homeNow = () => JSON.stringify({items:S.hp.items, wsz:S.hp.wsz, cw:Object.fromEntries(Object.entries(S.cw).map(([k, c]) => [k, {...c, val:undefined, when:undefined}])), wst:S.wst, dw:S.dw.map(o => ({k:o.k, x:o.x, y:o.y})), nid:S.nid});
  let homeApplied = '';
  const _render4 = render;
  render = function () {
    const saved = S.set.home ? JSON.stringify(S.set.home) : '';
    if (saved && saved !== homeApplied) {             // loaded from disk, or changed by the other half of the shell
      homeApplied = saved; const h = S.set.home;
      if (h.items) S.hp.items = h.items.slice(); Object.assign(S.hp.wsz, h.wsz || {});
      Object.keys(S.cw).forEach(k => delete S.cw[k]); Object.assign(S.cw, h.cw || {});
      Object.keys(S.wst).forEach(k => delete S.wst[k]); Object.assign(S.wst, h.wst || {});
      S.dw.splice(0, S.dw.length, ...(h.dw || [])); if (h.nid > S.nid) S.nid = h.nid;
      Object.entries(S.cw).forEach(([k, c]) => { if (WD.cust[k]) { c.val = WD.cust[k].val; c.when = ago(WD.cust[k].t); } });
    } else if (S.hp.items && MODE !== 'app') {
      const cur = homeNow();
      if (cur !== saved) { S.set.home = JSON.parse(cur); homeApplied = JSON.stringify(S.set.home); }
    }
    _render4();
  };

  // Android apps' own widgets need Waydroid to hand them over, which it can't yet: their apps get generated widgets instead
  delete WKIND.android;
