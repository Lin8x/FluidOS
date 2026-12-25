/* FluidOS native layer, part 2: only real apps, real notifications and controls,
   and FluidOS's own Store, Settings and Notes working on the real system. */

  /* ---------- the app catalog: every built-in app is a real app or is gone ---------- */
  // Built-in names that a real Linux app now fills (desktop file id)
  // Dan's own Fluid apps (github.com/Lin8x) come first; a GNOME app fills in if one is missing
  const OWN = {gallery:'FluidGallery', library:'FluidLibrary', messages:'io.github.Lin8x.FluidMessages', transfer:'io.github.lin8x.fluidtransfer', music:'FluidMusic', camera:'io.github.lin8x.fluidcamera',
    budget:'FluidBudgeting', seccenter:'FluidNettest'};
  const REAL = {camera:'org.gnome.Snapshot', gallery:'org.gnome.Shotwell', music:'org.gnome.Lollypop', browser:'org.gnome.Epiphany', mail:'org.gnome.Geary',
    calendar:'org.gnome.Calendar', clock:'org.gnome.clocks', weather:'org.gnome.Weather', maps:'org.gnome.Maps', phone:'org.gnome.Calls', messages:'sm.puri.Chatty',
    library:'com.github.johnfactotum.Foliate', tasks:'org.gnome.Todo', sketch:'com.github.maoschanz.drawing', writer:'abiword', voicememo:'org.gnome.SoundRecorder'};
  // Short names on the Home Screen, like a phone's; the app itself shows its full name
  const FRIENDLY = {camera:'Camera', music:'Music', browser:'Web', mail:'Mail', calendar:'Calendar', clock:'Clock', weather:'Weather', maps:'Maps',
    phone:'Phone', messages:'Messages', library:'Library', gallery:'Gallery', transfer:'Transfer', budget:'Budget', seccenter:'Nettest', tasks:'To Do', sketch:'Drawing', writer:'Writer', voicememo:'Recorder'};
  // FluidOS's own apps, each real on this system
  const FLUIDAPPS = ['settings', 'files', 'store', 'notes', 'terminal', 'monitor'];
  // Real apps that would only repeat another one in the list
  const HIDE = ['org.gnome.eog', 'org.gnome.Shotwell-Viewer'];
  SRC.Linux = 'Linux app'; SRC.GitHub = 'From GitHub'; SRC.System = 'Ubuntu package';
  SRCRUN.Linux = 'a Linux app in its own window'; SRCRUN.GitHub = 'an AppImage from GitHub'; SRCRUN.Android = 'an Android app (Waydroid) in its own window'; SRCRUN.Flatpak = 'a Flatpak app from Flathub';
  LIBTABS.Linux = id => ['FluidOS', 'Flatpak', 'Linux', 'GitHub', 'System'].includes(A[id].src);
  Object.keys(BADGE).forEach(k => delete BADGE[k]);
  Object.keys(NFAKE).forEach(k => delete NFAKE[k]);
  Object.keys(WIDS).forEach(k => delete WIDS[k]);
  Object.keys(ACTS).forEach(k => delete ACTS[k]);
  S.notifs = []; S.clipItems = []; S.dw = []; S.cfold = []; S.procs = []; S.chat = [];
  S.installed = FLUIDAPPS.slice();
  S.hp.items = ['settings', 'files', 'store', 'notes', 'terminal', 'monitor'];
  S.notes = ''; S.hp.gone.disc = true; S.set.htoday = false;
  ['chatter', 'rides', 'recipes', 'trailmap', 'radar', 'podplay', 'arcade', 'oldgame', 'admin', 'flows'].forEach(id => { A[id].gone = true; });
  const setList = (arr, items) => { arr.splice(0, arr.length, ...items); };
  const pick = (ids) => ids.filter(id => S.installed.includes(id));
  setList(DESKDOCK, pick(FLUIDAPPS));
  setList(DOCK_M, ['files', 'store', 'settings', 'notes']);
  setList(PAGE1, FLUIDAPPS.slice());

  loadApps = () => F.call('apps').then(list => {
    APPS = list;
    const byId = Object.fromEntries(list.map(a => [a.id, a]));
    const inst = FLUIDAPPS.slice();
    [...new Set([...Object.keys(OWN), ...Object.keys(REAL)])].forEach(id => {
      const own = byId[OWN[id]], did = own ? OWN[id] : REAL[id], a = byId[did]; if (!a) { A[id].gone = true; return; }
      Object.assign(A[id], {n:own ? a.name.replace(/ Web$/, '') : FRIENDLY[id] || a.name, img:a.icon, src:own ? 'FluidOS' : 'Linux', real:'x:' + did, gone:false, desc:a.name});
      ALIAS[id] = 'x:' + did; RALIAS['x:' + did] = id; inst.push(id);
    });
    list.forEach(a => {
      const key = 'x:' + a.id;
      if (RALIAS[key] || HIDE.includes(a.id)) return;
      addApp(key, {});
      Object.assign(A[key], {n:a.name, img:a.icon, cat:a.cat, src:a.src || 'Linux', desc:a.desc});
      inst.push(key);
    });
    S.installed = inst;
    const x = id => byId[id] ? 'x:' + id : null;
    setList(DESKDOCK, pick(['files', 'store', 'browser', 'mail', 'music', 'calendar', 'notes', x('org.gnome.TextEditor'), x('org.gnome.Calculator'), 'terminal', 'settings']));
    setList(DOCK_M, pick(['phone', 'browser', 'messages', 'camera']).concat(pick(['music', 'files', 'store'])).slice(0, 4));
    setList(PAGE1, pick(['calendar', 'gallery', 'camera', 'mail', 'clock', 'weather', 'maps', 'notes', 'settings', 'store', 'files', 'music', 'library', 'budget', 'transfer', 'seccenter', x('io.github.lin8x.fluidlink'), 'tasks', 'terminal', 'monitor', x('fluidos-powershell')]));
    if (!S.hp.items || S.hp.items.filter(k => !k.startsWith('wid:')).length <= FLUIDAPPS.length) S.hp.items = ['wid:weather', 'wid:cal', ...PAGE1];
    else S.hp.items = S.hp.items.filter(k => k.startsWith('wid:') || S.installed.includes(k));
    render();
  }).catch(() => {});
  F.on('appsChanged', () => { loadApps(); if (APPID === 'store') storeRefresh(); });
  const launchX = (id) => F.call('launch', 'x:' + id).catch(fail);

  /* ---------- real notifications (FluidShell is the notification server) ---------- */
  const NACTS = {};
  const appKeyFor = (n) => {
    const want = (n.desktop || '').replace(/\.desktop$/, '').toLowerCase(), nm = (n.app || '').toLowerCase();
    const m = APPS.find(a => a.id.toLowerCase() === want) || APPS.find(a => a.name.toLowerCase() === nm) || APPS.find(a => a.exec && a.exec.toLowerCase() === nm);
    if (m) return RALIAS['x:' + m.id] || 'x:' + m.id;
    const key = 'n:' + (n.app || 'app');
    addApp(key, {n:n.app || 'Notification', g:'bell', img:n.icon || null});
    return key;
  };
  F.on('notif', n => {
    const id = 'd' + n.id, acts = (n.acts || []).filter(a => a.key !== 'default');
    NACTS[id] = n;
    const item = {id, dbus:n.id, app:appKeyFor(n), t:n.t || n.app, b:n.b || '', time:'now', acts:acts.map(a => a.label).slice(0, 3)};
    S.notifs = S.notifs.filter(x => x.id !== id);
    if (S.set.dnd && n.urgency !== 2) { S.notifs.unshift(item); render(); } else { S.notifs.unshift(item); S.notifs.shift(); notify(item); }
  });
  F.on('notifClose', nid => { S.notifs = S.notifs.filter(x => x.id !== 'd' + nid); if (S.banner && S.banner.id === 'd' + nid) S.banner = null; render(); });
  const _nact = ACT.nact, _nopen = ACT.nopen, _ndel = ACT.ndel, _nclear = ACT.nclear;
  ACT.nact = b => {
    const n = NACTS[b.dataset.v]; if (!n) return _nact(b);
    const a = (n.acts || []).find(x => x.label === b.dataset.x); if (a) F.call('notif_action', n.id, a.key);
    S.notifs = S.notifs.filter(x => x.id !== b.dataset.v); S.banner = null; render();
  };
  ACT.nopen = b => {
    const n = NACTS[b.dataset.v]; if (!n) return _nopen(b);
    S.notifs = S.notifs.filter(x => x.id !== b.dataset.v); S.banner = null;
    if ((n.acts || []).some(x => x.key === 'default')) { F.call('notif_action', n.id, 'default'); render(); return; }
    F.call('notif_closed', n.id, 2); openApp(appKeyFor(n));
  };
  ACT.ndel = b => { const n = NACTS[b.dataset.v]; if (n) F.call('notif_closed', n.id, 2); _ndel(b); };
  ACT.nclear = () => { S.notifs.forEach(x => { if (NACTS[x.id]) F.call('notif_closed', NACTS[x.id].id, 2); }); _nclear(); };

  /* ---------- real quick controls ---------- */
  let CTL = {}, ctlAt = 0, sentVol = null, sentBright = null, volT = null;
  const loadCtl = () => {
    if (!F.bridge) return; ctlAt = Date.now();
    F.call('controls').then(c => {
      CTL = c;
      if (c.wifi != null) S.set.wifi = c.wifi;
      S.set.bt = !!c.bt; S.set.plane = !!c.plane; S.set.data = !!c.wwan; S.set.dark = !!c.dark; S.theme = c.dark ? 'dark' : 'light';
      if (c.vol != null) { S.set.vol = Math.min(1, c.vol); sentVol = S.set.vol; }
      if (c.bright != null) { S.set.bright = c.bright; sentBright = c.bright; }
      S.set.playing = !!(c.media && c.media.status === 'Playing');
      render();
    }).catch(() => {});
  };
  const _tg = ACT.tg;
  ACT.tg = b => {
    const k2 = b.dataset.k;
    if (['wifi', 'bt', 'plane', 'dark'].includes(k2) && F.bridge) {
      const v = !S.set[k2]; S.set[k2] = v; if (k2 === 'dark') S.theme = v ? 'dark' : 'light'; render();
      F.call('set_control', k2, v).then(() => setTimeout(loadCtl, 600)).catch(e => { fail(e); loadCtl(); }); return;
    }
    if (k2 === 'playing' && F.bridge) { F.call('set_control', 'media', 'play-pause').then(() => setTimeout(loadCtl, 400)).catch(fail); return; }
    _tg(b);
  };
  ACT.shot = () => { S.panel = false; render(); setTimeout(() => F.call('screenshot').then(p => toast(`Screenshot saved to ${p.replace(home() + '/', '')}`)).catch(fail), 450); };
  dev.addEventListener('click', e => {
    const b = e.target.closest('.panel .media .pc button'); if (!b || !F.bridge) return;
    const lbl = b.getAttribute('aria-label'); if (lbl === 'Previous' || lbl === 'Next') { e.stopPropagation(); F.call('set_control', 'media', lbl === 'Next' ? 'next' : 'previous').then(() => setTimeout(loadCtl, 500)).catch(fail); }
  }, true);
  const syncSliders = () => {
    if (!F.bridge) return;
    if (sentVol != null && Math.abs(S.set.vol - sentVol) > .01) { sentVol = S.set.vol; clearTimeout(volT); volT = setTimeout(() => F.call('set_control', 'vol', sentVol).catch(() => {}), 60); }
    if (sentBright != null && Math.abs(S.set.bright - sentBright) > .01) { sentBright = S.set.bright; F.call('set_control', 'bright', sentBright).catch(() => {}); }
  };
  const fixPanel = () => {
    const p = dev.querySelector('.panel'); if (!p) return;
    if (Date.now() - ctlAt > 4000) loadCtl();
    const hide = sel => p.querySelectorAll(sel).forEach(el => { el.style.display = 'none'; });
    ['rot', 'torch', 'hot', 'saver', 'rec', 'night', 'pcmode'].forEach(k => hide(`[data-k="${k}"]`));
    hide('[data-act="pwin"]'); hide('[data-msg^="QR"]');
    if (!CTL.wwan) hide('.conn [data-k="data"]');
    if (!CTL.bthw) hide('.conn [data-k="bt"]');
    if (!CTL.wifihw) { hide('.conn [data-k="wifi"]'); hide('.conn [data-k="plane"]'); }
    if (CTL.bright == null) hide('[data-vs="bright"]');
    const m = p.querySelector('.media');
    if (m) {
      if (!CTL.media || !CTL.media.title) m.style.display = 'none';
      else {
        const t = m.querySelector('.mtx'); if (t) t.innerHTML = `<b>${esc(CTL.media.title)}</b>${esc(CTL.media.artist || CTL.media.player || '')}`;
        const art = m.querySelector('.art'); if (art && /^file:/.test(CTL.media.art || '')) art.style.background = `center/cover url("${CTL.media.art}")`;
        const o = m.querySelector('.out'); if (o) o.textContent = CTL.media.player || '';
      }
    }
    if (!p.querySelector('.conn button:not([style*="none"])')) hide('.conn');
  };
  const fixStatus = () => {
    dev.querySelectorAll('.tray').forEach(t => { const pc = t.querySelector('.pct'); if (pc) { if (FNI.battery == null) pc.remove(); else pc.textContent = FNI.battery + '%'; }
      const w = t.querySelector(':scope > svg'); if (w && !S.set.plane && CTL.conntype && CTL.conntype !== 'wifi') w.remove(); });
    dev.querySelectorAll('.batt').forEach(bt => { if (FNI.battery == null) bt.remove(); else { const i = bt.querySelector('i'); if (i) i.style.width = FNI.battery + '%'; } });
    dev.querySelectorAll('.sb').forEach(sb => {
      const sig = sb.querySelector('.sig'); if (sig && !CTL.modem) sig.remove();
      const wf = sb.querySelector('.r > svg'); if (wf && !S.set.plane && CTL.conntype !== 'wifi') wf.remove();
    });
  };

  /* ---------- the lock screen asks for the real password ---------- */
  let nopass = null;
  if (F.bridge) F.call('check_password', '').then(ok => { nopass = ok; }).catch(() => { nopass = false; });
  const realUnlock = () => { S.locked = false; S.pin = null; S.pwv = ''; render(); };
  ACT.unlockstart = () => { if (nopass) { realUnlock(); return; } S.pin = ''; S.pw = true; S.pwv = ''; render(); };
  ACT.fp = () => ACT.unlockstart();
  ACT.unlock = () => {
    if (nopass) { realUnlock(); return; }
    const pw = S.pwv; F.call('check_password', pw).then(ok => { if (ok) realUnlock(); else { S.pwv = ''; render(); toast('Wrong password'); } }).catch(fail);
  };
  document.addEventListener('input', e => {
    if (e.target.id !== 'pwin') return; e.stopImmediatePropagation(); S.pwv = e.target.value;
    const ok = dev.querySelector('.pin .ok'); if (ok) ok.disabled = !S.pwv.length; const pc = dev.querySelector('.pin .pcount'); if (pc) pc.textContent = '';
  }, true);
  document.addEventListener('keydown', e => { if (e.target.id === 'pwin' && e.key === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); ACT.unlock(); } }, true);

  /* ---------- persistent app views (Store, Settings, Notes) ---------- */
  const VIEWS = {};
  const _appHTML = appHTML;
  appHTML = (id) => VIEWS[id] && F.bridge ? '' : _appHTML(id);
  const mountViews = () => Object.entries(VIEWS).forEach(([id, v]) => {
    const h = dev.querySelector(`.host[data-app="${id}"]`); if (!h || !F.bridge) return;
    if (v.el.parentElement !== h) { h.innerHTML = ''; h.appendChild(v.el); if (v.shown && Date.now() - (v.at || 0) > 5000) { v.at = Date.now(); v.shown(); } }
  });
  const view = (id, cls, shown) => {
    const el = document.createElement('div'); el.className = 'app fview ' + cls;
    ['keydown', 'keyup', 'keypress'].forEach(t => el.addEventListener(t, e => { if (e.target.closest('input,textarea,select') && !e.metaKey) e.stopPropagation(); }));
    VIEWS[id] = {el, shown}; return el;
  };
  const btn = (label, sa, v, cls = '', extra = '') => `<button class="pbtn ${cls}" data-sa="${sa}" data-v="${esc(v == null ? '' : v)}" ${extra}>${label}</button>`;
  const img = (p, g = 'box') => p ? `<span class="fsic"><img src="${/^https?:/.test(p) ? p : 'file://' + encodeURI(p)}" alt="" loading="lazy"></span>` : `<span class="fsic g">${ic(g)}</span>`;
  const human2 = b => b == null ? '' : human(+b);

  /* ================= Notes: one real file, ~/Documents/Notes.md ================= */
  const notesEl = view('notes', 'fnotes', () => { if (!notesLoaded) F.call('notes_load').then(t => { notesLoaded = true; ta.value = t; }).catch(fail); });
  let notesLoaded = false, notesT = null;
  notesEl.innerHTML = '<div class="nhd"><h1 class="lt">Notes</h1><small class="nst">Saved in Documents/Notes.md</small></div><textarea aria-label="Notes" placeholder="Write anything. It saves by itself."></textarea>';
  const ta = notesEl.querySelector('textarea'), nst = notesEl.querySelector('.nst');
  ta.addEventListener('input', () => { nst.textContent = 'Editing…'; clearTimeout(notesT); notesT = setTimeout(() => F.call('notes_save', ta.value).then(() => { nst.textContent = 'Saved in Documents/Notes.md'; }).catch(fail), 600); });

  /* ================= Store ================= */
  const FPFEAT = ['org.mozilla.firefox', 'org.libreoffice.LibreOffice', 'com.visualstudio.code', 'com.spotify.Client', 'com.discordapp.Discord', 'org.gimp.GIMP', 'org.videolan.VLC',
    'com.obsproject.Studio', 'com.valvesoftware.Steam', 'org.telegram.desktop', 'org.signal.Signal', 'md.obsidian.Obsidian', 'org.inkscape.Inkscape', 'org.kde.krita', 'org.blender.Blender',
    'com.bitwarden.desktop', 'org.chromium.Chromium', 'com.brave.Browser', 'org.audacityteam.Audacity', 'net.lutris.Lutris', 'org.kde.kdenlive', 'io.missioncenter.MissionCenter',
    'com.github.tchx84.Flatseal', 'org.localsend.localsend_app', 'com.mattjakeman.ExtensionManager', 'org.gnome.Boxes', 'com.usebottles.bottles', 'org.qbittorrent.qBittorrent'];
  const FPCATS = [['', 'Popular'], ['Office', 'Work'], ['Development', 'Developer'], ['Game', 'Games'], ['Graphics', 'Graphics'], ['AudioVideo', 'Music and video'],
    ['Network', 'Internet'], ['Education', 'Learning'], ['Science', 'Science'], ['Utility', 'Tools'], ['System', 'System']];
  const GHFEAT = [['Lin8x/FluidMessages', 'FluidMessages', 'Your texts and chats in one private inbox'], ['Lin8x/FluidGallery', 'FluidGallery', 'Your photos and videos, kept on your devices'],
    ['Lin8x/FluidLibrary', 'FluidLibrary', 'Ebook library and reader'], ['Lin8x/FluidBudgeting', 'FluidBudgeting', 'Private budgeting with no ads or tracking'],
    ['Lin8x/FluidFiles', 'FluidFiles', 'Move and back up anything between phones and computers'], ['Lin8x/FluidNettest', 'FluidNettest', 'Network and security toolkit'],
    ['Lin8x/FluidMusic', 'FluidMusic', 'Your music library and player'], ['Lin8x/FluidLink', 'FluidLink', 'Link your phone and computer'], ['Lin8x/FluidCamera', 'FluidCamera', 'A private, fast camera'],
    ['localsend/localsend', 'LocalSend', 'Send files to nearby phones and computers, no internet needed'], ['obsidianmd/obsidian-releases', 'Obsidian', 'Notes and a personal knowledge base'],
    ['jgraph/drawio-desktop', 'draw.io', 'Diagrams, flowcharts and network maps'], ['laurent22/joplin', 'Joplin', 'Notes and to-dos with sync'], ['upscayl/upscayl', 'Upscayl', 'Make images sharper with AI, offline'],
    ['Heroic-Games-Launcher/HeroicGamesLauncher', 'Heroic Games Launcher', 'Your Epic, GOG and Amazon games'], ['th-ch/youtube-music', 'YouTube Music', 'Desktop app for YouTube Music'],
    ['PowerShell/PowerShell', 'PowerShell', 'The newest PowerShell 7 from Microsoft (.deb)'], ['pbek/QOwnNotes', 'QOwnNotes', 'Markdown notes kept as plain files'], ['Kong/insomnia', 'Insomnia', 'Try out web APIs']];
  const ANDFEAT = [['https://github.com/Lin8x/FluidCamera/releases/latest/download/FluidCamera-x86_64.apk', 'FluidCamera', 'A private, fast camera (Android app)'], ['https://f-droid.org/F-Droid.apk', 'F-Droid', 'The free and open source Android app store. Get Aurora Store from it to reach Google Play apps without a Google account.']];
  const ST = {tab:'flathub', q:'', cat:'', fp:null, cat_apps:null, fpInst:[], fpUpd:null, gh:{res:null, busy:false, rel:{}, err:''}, ghInst:{}, apt:{res:undefined, busy:false}, andr:null, jobs:{}, busy:{}, apps:[], err:''};
  const storeEl = view('store', 'fstore', () => storeRefresh());
  storeEl.innerHTML = `<div class="scr" data-keep="fstore"><h1 class="lt">Store</h1>
    <div class="locpills ftabs">${[['flathub', 'Flathub'], ['github', 'GitHub'], ['android', 'Android'], ['apt', 'Ubuntu'], ['installed', 'Installed']].map(([k, l]) => `<button data-sa="tab" data-v="${k}">${l}</button>`).join('')}</div>
    <label class="sfield">${ic('search')}<input id="fsq" placeholder="Search" autocomplete="off"></label><div class="fsb"></div></div><div class="fjobs"></div>`;
  const fsq = storeEl.querySelector('#fsq'), fsb = storeEl.querySelector('.fsb'), fjobs = storeEl.querySelector('.fjobs');
  let sqT = null;
  fsq.addEventListener('input', () => { ST.q = fsq.value; clearTimeout(sqT); if (ST.tab === 'flathub' || ST.tab === 'installed') sqT = setTimeout(drawStore, 120); });
  fsq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); storeSearch(); } });
  const storeSearch = () => {
    const q = ST.q.trim();
    if (ST.tab === 'github' && q) { ST.gh.busy = true; ST.gh.err = ''; drawStore(); F.call('gh_search', q).then(r => { ST.gh.res = r; }).catch(e => { ST.gh.err = e.message; }).finally(() => { ST.gh.busy = false; drawStore(); }); }
    if (ST.tab === 'apt' && q) { ST.apt.busy = true; drawStore(); F.call('apt_search', q).then(r => { ST.apt.res = r; }).catch(e => { toast(e.message); }).finally(() => { ST.apt.busy = false; drawStore(); }); }
    if (ST.tab === 'github' && !q) { ST.gh.res = null; drawStore(); }
  };
  const storeRefresh = () => {
    F.call('fp_status').then(s => { ST.fp = s; if (s.catalog && !ST.cat_apps) return F.call('fp_catalog').then(c => { ST.cat_apps = c || []; }); }).catch(e => { ST.err = e.message; }).finally(drawStore);
    F.call('fp_installed').then(l => { ST.fpInst = l; drawStore(); }).catch(() => {});
    F.call('gh_installed').then(r => { ST.ghInst = r || {}; drawStore(); }).catch(() => {});
    F.call('android_status').then(r => { ST.andr = r; drawStore(); }).catch(() => {});
    F.call('apps').then(l => { ST.apps = l; drawStore(); }).catch(() => {});
  };
  const jobFor = key => { const j = ST.busy[key] && ST.jobs[ST.busy[key]]; return j && j.state === 'running' ? j : null; };
  const runJob = (key, call, ...args) => F.call(call, ...args).then(jid => { ST.busy[key] = jid; ST.jobs[jid] = ST.jobs[jid] || {title:'…', state:'running', pct:null, line:'Starting…'}; drawStore(); }).catch(fail);
  F.on('job', (jid, j) => {
    const was = ST.jobs[jid]; ST.jobs[jid] = j;
    if (j.state !== 'running' && (!was || was.state === 'running')) {
      toast(j.state === 'done' ? `${j.title.replace(/^(Installing|Removing|Updating|Setting up|Getting) /, m => ({'Installing ':'Installed ', 'Removing ':'Removed ', 'Updating ':'Updated ', 'Setting up ':'Set up ', 'Getting ':'Got '})[m])}` : `${j.title} failed: ${j.line}`);
      storeRefresh(); setTimeout(() => { delete ST.jobs[jid]; drawJobs(); }, j.state === 'done' ? 4000 : 15000);
    }
    drawJobs(); if (!was || j.state !== 'running') drawStore(); else drawStoreProgress(jid, j);
  });
  const drawJobs = () => {
    const js = Object.entries(ST.jobs);
    fjobs.innerHTML = js.map(([jid, j]) => `<div class="fjob ${j.state}" data-j="${jid}"><b>${esc(j.title)}</b><small>${esc(j.state === 'done' ? 'Done' : j.line || '')}</small><span class="fbar2"><i style="width:${j.state === 'done' ? 100 : j.pct || 0}%" class="${j.pct == null && j.state === 'running' ? 'ind' : ''}"></i></span></div>`).join('');
    fjobs.hidden = !js.length;
  };
  const drawStoreProgress = (jid, j) => { const b = storeEl.querySelector(`[data-job="${jid}"]`); if (b) b.textContent = j.pct != null ? `${j.pct}%` : '…'; drawJobs(); };
  const progBtn = key => { const j = jobFor(key); return j ? `<button class="pbtn ghost" disabled data-job="${ST.busy[key]}">${j.pct != null ? j.pct + '%' : '…'}</button>` : null; };
  const fpIsInst = id => ST.fpInst.some(a => a.id === id);
  const fpCard = a => {
    const inst = fpIsInst(a.id);
    const b = progBtn('fp:' + a.id) || (inst ? btn('Open', 'open', a.id, 'ghost') + btn('Remove', 'fprm', a.id, 'ghost red') : btn('Get', 'fpget', a.id));
    return `<div class="fsi">${img(a.icon)}<span class="t"><b>${esc(a.n)}</b><small>${esc(a.s)}</small>${a.dev ? `<span class="chip">${esc(a.dev)}</span>` : ''}</span><span class="fsb2">${b}</span></div>`;
  };
  const section = (h, body, note) => `<div class="hdr">${h}</div>${body}${note ? `<p class="note">${note}</p>` : ''}`;
  const drawStore = () => {
    storeEl.querySelectorAll('.ftabs button').forEach(b => b.classList.toggle('on', b.dataset.v === ST.tab));
    fsq.placeholder = {flathub:'Search Flathub', github:'Search GitHub and press Enter', android:'Android apps', apt:'Search Ubuntu packages and press Enter', installed:'Search your apps'}[ST.tab];
    storeEl.querySelector('.sfield').hidden = ST.tab === 'android';
    let h = '';
    const q = ST.q.trim().toLowerCase();
    if (ST.tab === 'flathub') {
      if (!ST.fp) h = '<p class="note">Checking Flatpak…</p>';
      else if (!ST.fp.flathub || !ST.fp.catalog) {
        const j = jobFor('fpsetup');
        h = `<div class="fhero"><b>Flathub</b><p>Flathub has thousands of apps for any Linux, each in its own sandbox: Firefox, LibreOffice, VS Code, Spotify, Discord, Steam, GIMP and more. Setting it up downloads the app list (about 10 MB).</p>${j ? `<button class="pbtn" disabled>${esc(j.line || 'Setting up…')}</button>` : btn('Set up Flathub', 'fpsetup', '')}</div>`;
      } else if (!ST.cat_apps) h = '<p class="note">Loading the Flathub app list…</p>';
      else {
        let list;
        if (q) list = ST.cat_apps.filter(a => (a.n + ' ' + a.s + ' ' + a.id).toLowerCase().includes(q)).sort((a, b) => (b.n.toLowerCase().startsWith(q) - a.n.toLowerCase().startsWith(q)) || (FPFEAT.includes(b.id) - FPFEAT.includes(a.id)));
        else if (ST.cat) list = ST.cat_apps.filter(a => a.cats.includes(ST.cat)).sort((a, b) => (FPFEAT.includes(b.id) - FPFEAT.includes(a.id)) || a.n.localeCompare(b.n));
        else list = FPFEAT.map(id => ST.cat_apps.find(a => a.id === id)).filter(Boolean);
        h = (q ? '' : `<div class="locpills">${FPCATS.map(([k, l]) => `<button class="${ST.cat === k ? 'on' : ''}" data-sa="cat" data-v="${k}">${l}</button>`).join('')}</div>`)
          + `<div class="sgrid">${list.slice(0, 80).map(fpCard).join('') || '<p class="note">No Flathub apps match.</p>'}</div>`
          + `<p class="note">${list.length > 80 ? `Showing 80 of ${list.length}. Search to find the rest. ` : ''}${ST.cat_apps.length} apps on Flathub. Flatpak apps install for you alone and update from the Installed tab.</p>`;
      }
    } else if (ST.tab === 'github') {
      const ghRow = (repo, n, d, extra = '') => {
        const rel = ST.gh.rel[repo], inst = ST.ghInst[repo];
        let body = '';
        if (rel === 'loading') body = '<small class="v">Looking at the latest release…</small>';
        else if (rel && rel.err) body = `<small class="v">${esc(rel.err)}</small>`;
        else if (rel) body = rel.assets.length ? `<div class="fass">${rel.assets.map((a, i) => [a, i]).sort((x, y) => (inst && inst.kind ? (y[0].kind === inst.kind) - (x[0].kind === inst.kind) : 0)).slice(0, 4).map(([a, i]) => `<span><small>${esc(a.name)} · ${human2(a.size)}</small>${progBtn('gh:' + repo) || btn(inst && inst.tag === rel.tag ? 'Reinstall' : inst ? 'Update' : a.kind === 'deb' ? 'Install .deb' : a.kind === 'flatpak' ? 'Install Flatpak' : 'Install AppImage', 'ghget', repo + '|' + i)}</span>`).join('')}</div><small class="v">Release ${esc(rel.tag)}</small>`
          : `<small class="v">Release ${esc(rel.tag)} has no AppImage, .deb or Flatpak for this computer.</small>`;
        const right = inst ? (progBtn('gh:' + repo) || (inst.desktop ? btn('Open', 'ghopen', inst.desktop.replace(/^.*\//, '').replace(/\.desktop$/, ''), 'ghost') : '') + btn('Remove', 'ghrm', repo, 'ghost red')) : rel ? '' : btn('Get', 'ghrel', repo);
        return `<div class="fsi wide">${img(null, 'code')}<span class="t"><b>${esc(n)}</b><small>${esc(d)}</small><span class="chip">github.com/${esc(repo)}</span>${extra}${inst ? `<span class="chip on">Installed ${esc(inst.tag || '')}</span>` : ''}${body}</span><span class="fsb2">${right}</span></div>`;
      };
      if (ST.gh.busy) h = '<p class="note">Searching GitHub…</p>';
      else if (ST.gh.err) h = `<p class="note">${esc(ST.gh.err)}</p>`;
      else if (ST.gh.res) h = section('Results', `<div class="flist2">${ST.gh.res.map(r => ghRow(r.repo, r.n, r.desc, `<span class="chip">★ ${r.stars.toLocaleString()}</span>${r.lang ? `<span class="chip">${esc(r.lang)}</span>` : ''}`)).join('') || '<p class="note">Nothing found.</p>'}</div>`, 'Get looks at the newest release and lists what it can install. AppImages go to the Applications folder in your home and show up with your apps.');
      else h = section('Apps from GitHub', `<div class="flist2">${GHFEAT.map(([r, n, d]) => ghRow(r, n, d)).join('')}</div>`, 'Search for any project and press Enter. FluidOS installs the AppImage, .deb or Flatpak from its latest GitHub release, adds it to your apps, and checks for new releases in Installed.')
        + (Object.keys(ST.ghInst).length ? section('Installed from GitHub', `<div class="flist2">${Object.entries(ST.ghInst).map(([r, e]) => ghRow(r, e.name || r, e.kind === 'appimage' ? 'AppImage' : e.kind)).join('')}</div>`) : '');
    } else if (ST.tab === 'android') {
      const a = ST.andr, j = jobFor('android');
      if (!a) h = '<p class="note">Checking…</p>';
      else if (!a.installed || !a.ready) h = `<div class="fhero"><b>Android apps</b><p>FluidOS runs Android apps with Waydroid: a full Android (LineageOS with Google Play) in a container that shares this computer's kernel. Each Android app opens in its own window next to your Linux apps.</p><p>Setting it up downloads Waydroid and Android, about 1 GB, and needs the internet. It works best on a computer with an Intel or AMD graphics chip; in a virtual machine Android draws in software and is slow.</p>${j ? `<button class="pbtn" disabled>${esc(j.line || 'Setting up…')}</button>` : btn('Set up Android apps', 'andsetup', '')}</div>`;
      else {
        const andApps = ST.apps.filter(x => x.id.startsWith('waydroid.'));
        h = `<div class="fhero"><b>Android is set up</b><p>Install apps from Google Play inside Android, or from F-Droid. They show up with your other apps.</p>${btn('Open Android', 'andopen', '')}</div>`
          + section('Android apps to start with', `<div class="flist2">${ANDFEAT.map(([u, n, d]) => `<div class="fsi wide">${img(null, 'droid')}<span class="t"><b>${n}</b><small>${d}</small></span><span class="fsb2">${progBtn('apk:' + u) || btn('Get', 'apk', u + '|' + n)}</span></div>`).join('')}</div>`, 'Google Play may ask you to register this device first: android.com/uncertified.')
          + section('Your Android apps', andApps.length ? `<div class="sgrid">${andApps.map(x => `<div class="fsi">${img(x.icon, 'droid')}<span class="t"><b>${esc(x.name)}</b></span><span class="fsb2">${btn('Open', 'open', x.id, 'ghost')}${btn('Remove', 'rm', x.id, 'ghost red')}</span></div>`).join('')}</div>` : '<p class="note">None yet.</p>');
      }
    } else if (ST.tab === 'apt') {
      const j = jobFor('aptupdate');
      if (ST.apt.busy) h = '<p class="note">Searching…</p>';
      else if (ST.apt.res === null) h = `<div class="fhero"><b>Ubuntu packages</b><p>Every package in Ubuntu 24.04: command line tools, libraries, drivers and apps. FluidOS needs to download the package list first (about 40 MB).</p>${j ? `<button class="pbtn" disabled>${esc(j.line || '…')}</button>` : btn('Get the package list', 'aptupdate', '')}</div>`;
      else if (ST.apt.res) h = `<div class="flist2">${ST.apt.res.map(p => `<div class="fsi wide">${img(null, 'box')}<span class="t"><b>${esc(p.pkg)}</b><small>${esc(p.desc)}</small></span><span class="fsb2">${progBtn('apt:' + p.pkg) || (p.installed ? btn('Remove', 'aptrm', p.pkg, 'ghost red') : btn('Install', 'aptget', p.pkg))}</span></div>`).join('') || '<p class="note">No packages match.</p>'}</div>`;
      else h = '<p class="note">Search for a package by name and press Enter, for example htop, vlc or git.</p>';
      h += `<p class="note">${FNI.os && /live/.test(FNI.os) ? 'This is the live system: packages you add last until you restart. Install FluidOS to keep them.' : 'Packages install for every user on this computer.'}</p>`;
    } else if (ST.tab === 'installed') {
      const upd = ST.fpUpd;
      h = section('Updates', `<div class="grp">
        <div class="row"><span class="t">Flatpak apps<small class="sub">${upd == null ? 'Not checked yet' : upd.length ? `${upd.length} update${upd.length > 1 ? 's' : ''} ready` : 'Up to date'}</small></span>${progBtn('fpupd') || (upd && upd.length ? btn('Update all', 'fpupdall', '') : btn('Check', 'fpcheck', '', 'ghost'))}</div>
        <div class="row"><span class="t">System packages<small class="sub">Ubuntu and FluidOS, PowerShell included</small></span>${progBtn('aptup') || btn('Update', 'aptup', '', 'ghost')}</div>
        <div class="row"><span class="t">Apps from GitHub<small class="sub">${Object.keys(ST.ghInst).length} installed</small></span>${btn('Check', 'ghcheck', '', 'ghost')}</div></div>`);
      const groups = {};
      ST.apps.filter(a => !q || a.name.toLowerCase().includes(q)).forEach(a => { (groups[a.src || 'Linux'] = groups[a.src || 'Linux'] || []).push(a); });
      const GN = {Flatpak:'From Flathub', GitHub:'From GitHub', Android:'Android', Linux:'Installed with FluidOS', System:'Ubuntu packages'};
      h += section('FluidOS apps', `<div class="sgrid">${FLUIDAPPS.filter(id => !q || A[id].n.toLowerCase().includes(q)).map(id => `<div class="fsi">${icon(id)}<span class="t"><b>${A[id].n}</b><small>Built in</small></span><span class="fsb2">${btn('Open', 'fopen', id, 'ghost')}</span></div>`).join('')}</div>`);
      ['Flatpak', 'GitHub', 'Android', 'Linux', 'System'].forEach(g => { if (!groups[g]) return;
        h += section(GN[g], `<div class="sgrid">${groups[g].map(a => `<div class="fsi">${img(a.icon)}<span class="t"><b>${esc(a.name)}</b><small>${esc(a.desc || a.cat || '')}</small></span><span class="fsb2">${progBtn('rm:' + a.id) || btn('Open', 'open', a.id, 'ghost') + (g === 'Linux' ? '' : btn('Remove', 'rm', a.id, 'ghost red'))}</span></div>`).join('')}</div>`); });
    }
    fsb.innerHTML = h; drawJobs();
  };
  storeEl.addEventListener('click', e => {
    const b = e.target.closest('[data-sa]'); if (!b) return;
    const sa = b.dataset.sa, v = b.dataset.v;
    if (sa === 'tab') { ST.tab = v; ST.q = ''; fsq.value = ''; if (v === 'installed' && ST.fpUpd == null && ST.fp && ST.fp.flathub) F.call('fp_updates').then(u => { ST.fpUpd = u; drawStore(); }).catch(() => {}); drawStore(); return; }
    if (sa === 'cat') { ST.cat = v; drawStore(); return; }
    if (sa === 'fpsetup') return runJob('fpsetup', 'fp_setup');
    if (sa === 'fpget') { const a = ST.cat_apps.find(x => x.id === v); return runJob('fp:' + v, 'fp_install', v, a ? a.n : v); }
    if (sa === 'fprm') return runJob('fp:' + v, 'fp_remove', v);
    if (sa === 'open') return launchX(v);
    if (sa === 'fopen') return realOpen(v);
    if (sa === 'ghopen') return launchX(v);
    if (sa === 'ghrel') { ST.gh.rel[v] = 'loading'; drawStore(); F.call('gh_release', v).then(r => { ST.gh.rel[v] = r; }).catch(e2 => { ST.gh.rel[v] = {err:e2.message}; }).finally(drawStore); return; }
    if (sa === 'ghget') { const [repo, i] = v.split('|'), rel = ST.gh.rel[repo], a = rel.assets[+i], n = (GHFEAT.find(x => x[0] === repo) || [0, repo.split('/')[1]])[1];
      return runJob('gh:' + repo, 'gh_install', repo, a.url, n, a.kind, rel.tag); }
    if (sa === 'ghrm') { F.call('gh_remove', v).then(() => { toast('Removed'); storeRefresh(); }).catch(fail); return; }
    if (sa === 'ghcheck') { Object.keys(ST.ghInst).forEach(r => { ST.gh.rel[r] = 'loading'; F.call('gh_release', r).then(x => { ST.gh.rel[r] = x; }).catch(e2 => { ST.gh.rel[r] = {err:e2.message}; }).finally(drawStore); }); ST.tab = 'github'; ST.gh.res = null; drawStore(); return; }
    if (sa === 'andsetup') return runJob('android', 'android_setup');
    if (sa === 'andopen') { F.call('android_open').catch(fail); return; }
    if (sa === 'apk') { const [u, n] = v.split('|'); return runJob('apk:' + u, 'android_install_apk', u, n); }
    if (sa === 'aptupdate') return runJob('aptupdate', 'apt_update');
    if (sa === 'aptget') return runJob('apt:' + v, 'apt_install', v, false);
    if (sa === 'aptrm') return runJob('apt:' + v, 'apt_install', v, true);
    if (sa === 'aptup') return runJob('aptup', 'apt_upgrade');
    if (sa === 'fpcheck') { F.call('fp_updates').then(u => { ST.fpUpd = u; drawStore(); }).catch(fail); return; }
    if (sa === 'fpupdall') return runJob('fpupd', 'fp_update_all');
    if (sa === 'rm') { const a = ST.apps.find(x => x.id === v); F.call('uninstall', v).then(jid => { if (typeof jid === 'string') { ST.busy['rm:' + v] = jid; drawStore(); } else { toast(`Removed ${a ? a.name : v}`); storeRefresh(); } }).catch(fail); }
  });
  F.on('jobsDone', () => {});
  const _aptStatus = () => F.call('apt_search', 'zzzz-none').then(r => { ST.apt.res = r === null ? null : undefined; drawStore(); }).catch(() => {});
  if (APPID === 'store') setTimeout(_aptStatus, 300);

  /* ================= Settings ================= */
  const SETP = [
    ['Connections', [['wifi', 'Wi-Fi', 'wifi', '#0a84ff'], ['bt', 'Bluetooth', 'bt', '#0a84ff'], ['net', 'Network', 'net', '#8e8e93']]],
    ['', [['notif', 'Notifications', 'bell', '#ff3b30'], ['sound', 'Sound', 'spk', '#ff2d55']]],
    ['', [['display', 'Display', 'disp', '#0a84ff'], ['style', 'Wallpaper and style', 'img', '#30b0c7'], ['layout', 'Layout and gestures', 'windows', '#5856d6'], ['keys', 'Keyboard shortcuts', 'kbd', '#8e8e93']]],
    ['', [['apps', 'Apps', 'apps', '#ff9500'], ['storage', 'Storage', 'disk', '#8e8e93'], ['power', 'Power and battery', 'batt', '#34c759']]],
    ['', [['time', 'Date and time', 'clock', '#ff9500'], ['users', 'Account and password', 'user', '#8e8e93'], ['about', 'About', 'info', '#8e8e93']]]];
  const SP = Object.fromEntries(SETP.flatMap(g => g[1]).map(r => [r[0], r]));
  const SS = {sel:null, wifi:null, bt:null, audio:null, disp:null, stor:null, time:null, pw:null, wsel:null, busy:{}, scan:false};
  const setEl = view('settings', 'fsettings', () => { loadCtl(); F.call('sysinfo').then(i => { fillInfo(i); drawSet(); }).catch(() => {}); if (SS.sel) loadPage(SS.sel); drawSet(); });
  setEl.innerHTML = `<div class="app settings"><nav class="side"><h1 class="lt">Settings</h1><div class="sacct"></div><div class="slist"></div></nav><section class="det"><div></div></section></div>`;
  const sRoot = setEl.firstChild, sList = setEl.querySelector('.slist'), sDet = setEl.querySelector('.det > div'), sAcct = setEl.querySelector('.sacct');
  const sq = (g, c) => `<span class="sq" style="background:${c}">${ic(g)}</span>`;
  const srow = (o) => `<${o.se ? 'button' : 'div'} class="row ${o.sel ? 'sel' : ''}" ${o.se ? `data-se="${o.se}" data-v="${esc(o.v == null ? '' : o.v)}"` : ''}>${o.sq || ''}<span class="t">${o.t}${o.s ? `<small class="sub">${o.s}</small>` : ''}</span>${o.val != null ? `<span class="v">${o.val}</span>` : ''}${o.right || ''}${o.chev ? `<span class="chev">${ic('chev')}</span>` : ''}</${o.se ? 'button' : 'div'}>`;
  const sw2 = (on, se, v = '') => `<button class="sw ${on ? 'on' : ''}" data-se="${se}" data-v="${v}" role="switch" aria-checked="${!!on}"></button>`;
  const seg = (k, opts, cur) => `<div class="segc">${opts.map(([v, l]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-se="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const grp = (rows, note) => `<div class="grp">${rows.join('')}</div>${note ? `<p class="note">${note}</p>` : ''}`;
  const hd = t => `<div class="hdr">${t}</div>`;
  const pct = v => Math.round((v || 0) * 100) + '%';
  const sideVal = k => ({wifi:CTL.wifihw ? (S.set.wifi ? (CTL.conntype === 'wifi' ? CTL.conn : 'On') : 'Off') : 'No Wi-Fi', bt:CTL.bthw ? (S.set.bt ? 'On' : 'Off') : 'None',
    net:CTL.conn ? esc(CTL.conn) : 'Not connected', notif:S.set.dnd ? 'Do not disturb' : '', layout:{auto:'Automatic', phone:'Phone', tablet:'Tablet', desktop:'Desktop'}[S.set.layout] || ''})[k] || '';
  const loadPage = (k) => {
    const set = (key, p) => p.then(r => { SS[key] = r; }).catch(e => { SS[key] = {err:e.message}; }).finally(drawSet);
    if (k === 'wifi') set('wifi', F.call('wifi_list', false));
    if (k === 'bt') set('bt', F.call('bt_list', false));
    if (k === 'sound') set('audio', F.call('audio'));
    if (k === 'display') set('disp', F.call('displays'));
    if (k === 'storage') set('stor', F.call('storage'));
    if (k === 'time') set('time', F.call('timeinfo'));
    if (k === 'apps') F.call('apps').then(l => { ST.apps = l; drawSet(); }).catch(() => {});
    if (k === 'about' || k === 'power' || k === 'net') F.call('sysinfo').then(i => { fillInfo(i); FNI.battery = i.battery; FNI.uptime = i.uptime; drawSet(); }).catch(() => {});
    loadCtl();
  };
  const page = (k) => {
    const s = S.set, err = o => o && o.err ? `<p class="note">${esc(o.err)}</p>` : '';
    switch (k) {
    case 'wifi': {
      if (!CTL.wifihw) return grp([srow({t:'No Wi-Fi adapter', s:'This computer has no Wi-Fi, or its driver isn\'t loaded. Wired networks are in Network.'})]);
      const nets = Array.isArray(SS.wifi) ? SS.wifi : [];
      return grp([srow({t:'Wi-Fi', right:sw2(s.wifi, 'ctl', 'wifi')})])
        + (s.wifi ? hd('Networks') + (SS.wifi == null ? '<p class="note">Looking for networks…</p>' : err(SS.wifi) + grp(nets.map(n => srow({t:esc(n.ssid), s:n.on ? 'Connected' : n.sec && n.sec !== '--' ? n.sec : 'Open', val:`${n.signal}%`, se:n.on ? null : 'wjoin', v:n.ssid, right:n.on ? `<button class="pbtn ghost" data-se="wforget" data-v="${esc(n.ssid)}">Forget</button>` : ''})
            + (SS.wsel === n.ssid ? `<form class="fpw" data-se-form="wpw"><input id="fwpw" type="password" placeholder="Password for ${esc(n.ssid)}" autocomplete="off"><button class="pbtn">${SS.busy.wifi ? 'Joining…' : 'Join'}</button></form>` : ''))))
          + `<p class="note"><button class="lnk2" data-se="wscan">Scan again</button></p>` : '');
    }
    case 'bt': {
      if (!CTL.bthw) return grp([srow({t:'No Bluetooth adapter', s:'This computer has no Bluetooth, or it is switched off in its firmware.'})]);
      const ds = Array.isArray(SS.bt) ? SS.bt : [];
      return grp([srow({t:'Bluetooth', right:sw2(s.bt, 'ctl', 'bt')})])
        + (s.bt ? hd('Devices') + (SS.bt == null ? '<p class="note">Loading…</p>' : err(SS.bt) + grp(ds.length ? ds.map(d => srow({t:esc(d.name), s:d.connected ? 'Connected' : d.paired ? 'Paired' : 'Available', right:SS.busy[d.mac] ? '<span class="v">…</span>' : (d.connected ? btn('Disconnect', 'se-bt', 'disconnect|' + d.mac, 'ghost') : btn('Connect', 'se-bt', 'connect|' + d.mac, 'ghost')) + (d.paired ? btn('Forget', 'se-bt', 'remove|' + d.mac, 'ghost red') : '')})) : [srow({t:'No devices yet', s:'Put your device in pairing mode, then Scan.'})]))
          + `<p class="note"><button class="lnk2" data-se="btscan">${SS.scan ? 'Scanning for 8 seconds…' : 'Scan for devices'}</button></p>` : '');
    }
    case 'net': {
      const ns = (FNI.net || []);
      return grp(ns.length ? ns.map(n => srow({t:n.type === 'wifi' ? 'Wi-Fi' : 'Ethernet', s:`${esc(n.dev)} · ${esc(n.state)}${n.conn ? ' · ' + esc(n.conn) : ''}`, val:esc(n.ip || '')})) : [srow({t:'No network adapters found'})])
        + grp([srow({t:'Airplane mode', s:'Turns off Wi-Fi, mobile data and Bluetooth', right:sw2(s.plane, 'ctl', 'plane')})]);
    }
    case 'notif': return grp([srow({t:'Do not disturb', s:'Notifications go quietly to the list instead of popping up. Urgent ones still show.', right:sw2(s.dnd, 'tgs', 'dnd')}),
        srow({t:'Notifications on the lock screen', right:sw2(s.lknotif !== false, 'tgs', 'lknotif')})], 'Apps send notifications to FluidOS the standard Linux way, so every app\'s notifications show here, with their buttons.');
    case 'sound': {
      const a = SS.audio || {}, out = a.sinks || [], inn = a.sources || [];
      return grp([`<div class="row"><span class="t">Volume</span><input type="range" class="frange" min="0" max="100" value="${Math.round(s.vol * 100)}" data-se-range="vol"></div>`, srow({t:'Mute', right:sw2(CTL.muted, 'ctl', 'mute')})])
        + hd('Output') + (SS.audio == null ? '<p class="note">Loading…</p>' : grp(out.length ? out.map(o => srow({t:esc(o.name), se:o.default ? null : 'adef', v:o.id, right:o.default ? `<span class="v">${ic('check')}</span>` : ''})) : [srow({t:'No sound outputs found'})]))
        + hd('Input') + (SS.audio == null ? '' : grp(inn.length ? inn.map(o => srow({t:esc(o.name), se:o.default ? null : 'adef', v:o.id, right:o.default ? `<span class="v">${ic('check')}</span>` : ''})) : [srow({t:'No microphones found'})]));
    }
    case 'display': {
      const outs = Array.isArray(SS.disp) ? SS.disp : [];
      return (CTL.bright != null ? grp([`<div class="row"><span class="t">Brightness</span><input type="range" class="frange" min="5" max="100" value="${Math.round(s.bright * 100)}" data-se-range="bright"></div>`]) : '')
        + grp([srow({t:'Dark mode', s:'FluidOS and apps that follow the system style', right:sw2(s.dark, 'ctl', 'dark')})])
        + (SS.disp == null ? '<p class="note">Loading screens…</p>' : err(SS.disp) + outs.map(o => {
          const cur = (o.modes || []).find(m => m.current) || {};
          const modes = [...new Map((o.modes || []).map(m => [`${m.width}x${m.height}`, m])).values()].slice(0, 12);
          return hd(esc(o.name) + (o.description ? ' · ' + esc(o.description) : '')) + grp([
            `<div class="row"><span class="t">Resolution</span><select class="fsel" data-se-sel="mode" data-o="${esc(o.name)}">${modes.map(m => `<option value="${m.width}x${m.height}" ${m.width === cur.width && m.height === cur.height ? 'selected' : ''}>${m.width} × ${m.height}${m.preferred ? ' (best)' : ''}</option>`).join('')}</select></div>`,
            `<div class="row"><span class="t">Scale</span><select class="fsel" data-se-sel="scale" data-o="${esc(o.name)}">${[1, 1.25, 1.5, 1.75, 2].map(x => `<option value="${x}" ${Math.abs((o.scale || 1) - x) < .01 ? 'selected' : ''}>${x * 100}%</option>`).join('')}</select></div>`]);
        }).join(''))
        + '<p class="note">Screen changes last until you sign out.</p>';
    }
    case 'style': return hd('Wallpaper') + `<div class="fwalls">${[['tide', 'Tide'], ['dusk', 'Dusk'], ['forest', 'Forest'], ['graphite', 'Graphite'], ['sunrise', 'Sunrise'], ['photo', 'Photo']].map(([v, l]) => `<button class="${s.wall === v ? 'on' : ''}" data-se="set" data-k="wall" data-v="${v}"><span class="wlv wall-${v}"></span>${l}</button>`).join('')}</div>`
        + hd('Accent colour') + `<div class="faccs">${['#0a84ff', '#5e5ce6', '#bf5af2', '#ff2d55', '#ff9500', '#ffcc00', '#34c759', '#30b0c7', '#8e8e93'].map(c => `<button class="${s.accent === c ? 'on' : ''}" style="background:${c}" data-se="set" data-k="accent" data-v="${c}" aria-label="${c}"></button>`).join('')}</div>`
        + hd('Icon shape') + seg('shape', [['squircle', 'Squircle'], ['round', 'Circle'], ['square', 'Square']], s.shape)
        + grp([srow({t:'Dark mode', right:sw2(s.dark, 'ctl', 'dark')}), srow({t:'App names on the Home Screen', right:sw2(s.hlabels, 'tgs', 'hlabels')}),
          srow({t:'Same shape for every icon', s:'Puts every app\'s icon in the same rounded square, like iPhone, even apps whose own icon is another shape.', right:sw2(s.iconforce !== false, 'tgs', 'iconforce')})]);
    case 'layout': {
      const now = curForm();
      return hd('Layout') + seg('layout', [['auto', 'Automatic'], ['phone', 'Phone'], ['tablet', 'Tablet'], ['desktop', 'Desktop']], s.layout)
        + `<p class="note">Automatic picks the phone layout on a screen narrower than 600 points, the tablet layout on a touchscreen with no mouse, and the desktop otherwise. Now: <b>${{phone:'Phone', tablet:'Tablet', desktop:'Desktop'}[now]}</b> · screen ${screen.width} × ${screen.height} · ${INP.touch ? 'touchscreen' : 'no touchscreen'} · ${INP.pointer ? 'mouse or touchpad' : 'no mouse'}${F.form ? ` · fixed to ${F.form} from the boot menu` : ''}.</p>`
        + hd('Phone and tablet navigation') + seg('nav', [['gestures', 'Gestures'], ['buttons', 'Three buttons']], s.nav)
        + hd('Back gesture sensitivity') + seg('backsens', [['low', 'Low'], ['med', 'Medium'], ['high', 'High']], s.backsens)
        + '<p class="note">Swipe down from the top for notifications and controls. Swipe up from the bottom edge to go home, or up and hold for recent apps. Swipe along the bottom edge to switch to the last app. Swipe in from the left or right edge to go back.</p>'
        + hd('Desktop') + grp([srow({t:'Window snapping', s:'Drag a window to the screen edge', right:sw2(s.snapon, 'tgs', 'snapon')})]);
    }
    case 'keys': return grp([['Super + Space', 'All apps'], ['Ctrl + Space', 'Search'], ['Super + Return', 'Terminal'], ['Super + E', 'Files'], ['Super + N', 'Notifications and controls'], ['Super + L', 'Lock'],
        ['Alt + Tab', 'Switch windows'], ['Super + Left / Right', 'Snap a window to half the screen'], ['Super + Up / Down', 'Maximize or restore'], ['Ctrl + Super + Left / Right', 'Switch desktop'], ['Alt + F4', 'Close the window']].map(([a, b]) => srow({t:b, val:`<kbd>${a}</kbd>`})));
    case 'apps': return grp(ST.apps.length ? ST.apps.map(a => srow({sq:img(a.icon), t:esc(a.name), s:{Flatpak:'Flathub', GitHub:'GitHub', Android:'Android', System:'Ubuntu package', Linux:'Comes with FluidOS'}[a.src || 'Linux'], right:a.src && a.src !== 'Linux' ? btn('Remove', 'se-rm', a.id, 'ghost red') : ''})) : ['<p class="note">Loading…</p>'], 'Get more apps in the Store.')
        + grp([srow({t:'Open the Store', chev:1, se:'open', v:'store'})]);
    case 'storage': {
      const st = SS.stor; if (!st) return '<p class="note">Measuring…</p>'; if (st.err) return err(st);
      const tot = st.total || 1, cols = ['#0a84ff', '#ff9500', '#34c759', '#ff2d55', '#5e5ce6', '#30b0c7', '#ffcc00'];
      const parts = Object.entries(st.dirs || {}).filter(([, b]) => b > 0);
      return `<div class="fstor"><b>${human(st.used)} of ${human(st.total)} used</b><span class="fsbar">${parts.map(([, b], i) => `<i style="width:${b / tot * 100}%;background:${cols[i % cols.length]}"></i>`).join('')}<i style="width:${Math.max(0, (st.used - parts.reduce((x, [, b]) => x + b, 0)) / tot * 100)}%;background:#8e8e93"></i></span></div>`
        + grp(parts.map(([n, b], i) => srow({sq:`<span class="sq" style="background:${cols[i % cols.length]}"></span>`, t:esc(n), val:human(b)})).concat([srow({sq:'<span class="sq" style="background:#8e8e93"></span>', t:'System and other', val:human(Math.max(0, st.used - parts.reduce((x, [, b]) => x + b, 0)))}), srow({t:'Free', val:human(st.free)})]))
        + hd('Disks') + grp((st.disks || []).map(d => srow({t:esc(d.model || d.name), s:d.removable ? 'Removable' : d.name, val:human(d.size)})).concat([srow({t:'Open Disks', s:'Format, partition and check drives', chev:1, se:'openx', v:'org.gnome.DiskUtility'})]))
        + (st.live ? '<p class="note">This is the live system: files you save are kept in memory until you restart.</p>' : '');
    }
    case 'power': return grp([srow({t:'Battery', val:FNI.battery == null ? 'No battery' : FNI.battery + '%'}), srow({t:'Up for', val:FNI.uptime ? `${Math.floor(FNI.uptime / 3600)} h ${Math.floor(FNI.uptime % 3600 / 60)} min` : ''})])
        + grp([srow({t:'Lock', se:'pw', v:'lock', chev:1}), srow({t:'Sleep', se:'pw', v:'suspend', chev:1}), srow({t:'Restart', se:'pw', v:'reboot', chev:1}), srow({t:'Shut down', se:'pw', v:'poweroff', chev:1})]);
    case 'time': {
      const t = SS.time; if (!t) return '<p class="note">Loading…</p>'; if (t.err) return err(t);
      return grp([srow({t:'Time', val:new Date().toLocaleString()}), srow({t:'Set automatically', s:t.ntp ? (t.synced ? 'In sync with internet time' : 'Waiting for the network') : 'Off', val:''}),
        `<div class="row"><span class="t">Time zone</span><select class="fsel" data-se-sel="tz">${t.zones.map(z => `<option ${z === t.tz ? 'selected' : ''}>${esc(z)}</option>`).join('')}</select></div>`]);
    }
    case 'users': return grp([srow({sq:`<span class="av" style="background:linear-gradient(135deg,#5ac8fa,#5e5ce6)">${esc(FNI.initials || 'ME')}</span>`, t:esc(FNI.user || 'You'), s:'Administrator'})])
        + hd('Password') + (nopass ? '<p class="note">This account has no password (the live session). Set one to lock the screen for real.</p>' : '')
        + `<form class="fpw col" data-se-form="pass">${nopass ? '' : '<input id="fpold" type="password" placeholder="Current password" autocomplete="off">'}<input id="fpnew" type="password" placeholder="New password" autocomplete="off"><input id="fpnew2" type="password" placeholder="New password again" autocomplete="off"><button class="pbtn">Change password</button></form>`;
    case 'about': return grp([srow({t:'Name', val:esc(FNI.name)}), srow({t:'Model', val:esc(FNI.model)}), srow({t:'Processor', val:esc(FNI.cpu)}), srow({t:'Memory', val:esc(FNI.mem)}), srow({t:'Graphics', val:esc(FNI.gpu)}),
        srow({t:'FluidOS', val:'0.3 preview · ' + esc(FNI.os)}), srow({t:'Kernel', val:esc(FNI.kernel)}), srow({t:'Android apps', val:ST.andr && ST.andr.installed ? 'Waydroid' : 'Not set up (Store > Android)'})]);
    }
    return '';
  };
  const drawSet = () => {
    sRoot.classList.toggle('has-d', !!SS.sel);
    sAcct.innerHTML = `<div class="grp"><button class="row acct" data-se="page" data-v="users"><span class="av" style="background:linear-gradient(135deg,#5ac8fa,#5e5ce6)">${esc(FNI.initials || 'ME')}</span><span class="t"><b>${esc(FNI.user || 'You')}</b><br><span class="v">${esc(FNI.name || '')} · Administrator</span></span><span class="chev">${ic('chev')}</span></button></div>`;
    sList.innerHTML = SETP.map(([h, rows]) => (h ? '' : '') + grp(rows.map(([k, t, g, c]) => srow({sq:sq(g, c), t, val:sideVal(k), se:'page', v:k, chev:1, sel:SS.sel === k})))).join('');
    const k = SS.sel || (setEl.clientWidth >= 700 ? 'wifi' : null);
    if (!k) { sDet.innerHTML = ''; return; }
    const a = document.activeElement, keep = a && sDet.contains(a) && a.matches('input[type=password]') ? {id:a.id, v:a.value} : null;
    sDet.innerHTML = `<button class="backb nar" data-se="back">${ic('back')} Settings</button><h2>${SP[k][1]}</h2>${page(k)}`;
    if (keep) { const el = sDet.querySelector('#' + keep.id); if (el) { el.value = keep.v; el.focus(); } }
  };
  setEl.addEventListener('click', e => {
    const b = e.target.closest('[data-se],[data-sa]'); if (!b) return;
    const se = b.dataset.se || b.dataset.sa, v = b.dataset.v;
    if (se === 'page') { SS.sel = v; SS.wsel = null; loadPage(v); drawSet(); sDet.parentElement.scrollTop = 0; return; }
    if (se === 'back') { SS.sel = null; drawSet(); return; }
    if (se === 'ctl') { const val = v === 'mute' ? !CTL.muted : !S.set[v]; if (v !== 'mute') S.set[v] = val; else CTL.muted = val; drawSet();
      F.call('set_control', v, val).then(() => setTimeout(() => { loadCtl(); if (v === 'wifi') loadPage('wifi'); if (v === 'bt') loadPage('bt'); }, 900)).catch(fail); return; }
    if (se === 'tgs') { S.set[v] = S.set[v] === false ? true : !S.set[v]; render(); drawSet(); return; }
    if (se === 'set') { S.set[b.dataset.k] = v; if (b.dataset.k === 'layout') S.set.form_now = null; render(); drawSet(); return; }
    if (se === 'wjoin') { const n = (SS.wifi || []).find(x => x.ssid === v); if (n && (!n.sec || n.sec === '--')) joinWifi(v); else { SS.wsel = v; drawSet(); const i = sDet.querySelector('#fwpw'); if (i) i.focus(); } return; }
    if (se === 'wforget') { F.call('net_forget', v).then(() => loadPage('wifi')).catch(fail); return; }
    if (se === 'wscan') { SS.wifi = null; drawSet(); F.call('wifi_list', true).then(r => { SS.wifi = r; }).catch(e2 => { SS.wifi = {err:e2.message}; }).finally(drawSet); return; }
    if (se === 'btscan') { SS.scan = true; drawSet(); F.call('bt_list', true).then(r => { SS.bt = r; }).catch(fail).finally(() => { SS.scan = false; drawSet(); }); return; }
    if (se === 'se-bt') { const [act, mac] = v.split('|'); SS.busy[mac] = 1; drawSet(); F.call('bt_do', act, mac).then(m => toast(m)).catch(fail).finally(() => { delete SS.busy[mac]; loadPage('bt'); }); return; }
    if (se === 'adef') { F.call('audio_default', +v).then(() => loadPage('sound')).catch(fail); return; }
    if (se === 'se-rm') { F.call('uninstall', v).then(() => { toast('Removing…'); setTimeout(() => loadPage('apps'), 3000); }).catch(fail); return; }
    if (se === 'open') { realOpen(v); return; }
    if (se === 'openx') { launchX(v); return; }
    if (se === 'pw') { if (v === 'lock') { fluidctlLock(); return; } F.call('power', v).catch(fail); }
  });
  const fluidctlLock = () => { if (MODE === 'panel' || MODE === 'kiosk') { S.locked = true; S.pin = null; render(); } else F.call('ctl_send', 'lock').catch(fail); };
  const joinWifi = (ssid, pw) => { SS.busy.wifi = 1; drawSet(); F.call('wifi_connect', ssid, pw || null).then(m => { toast(`Connected to ${ssid}`); SS.wsel = null; }).catch(fail).finally(() => { delete SS.busy.wifi; loadPage('wifi'); }); };
  setEl.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target.dataset.seForm;
    if (f === 'wpw') joinWifi(SS.wsel, setEl.querySelector('#fwpw').value);
    if (f === 'pass') {
      const o = setEl.querySelector('#fpold'), n1 = setEl.querySelector('#fpnew').value, n2 = setEl.querySelector('#fpnew2').value;
      if (n1 !== n2) { toast('The new passwords don\'t match'); return; } if (n1.length < 4) { toast('Use at least 4 characters'); return; }
      F.call('set_password', o ? o.value : '', n1).then(() => { toast('Password changed'); nopass = false; drawSet(); }).catch(fail);
    }
  });
  setEl.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.seRange) { S.set[t.dataset.seRange] = t.value / 100; F.call('set_control', t.dataset.seRange, t.value / 100).catch(fail); }
    if (t.dataset.seSel === 'mode') F.call('display_set', t.dataset.o, t.value, null).then(() => setTimeout(() => loadPage('display'), 500)).catch(fail);
    if (t.dataset.seSel === 'scale') F.call('display_set', t.dataset.o, null, t.value).then(() => setTimeout(() => loadPage('display'), 500)).catch(fail);
    if (t.dataset.seSel === 'tz') F.call('set_timezone', t.value).then(() => { toast(`Time zone: ${t.value}`); loadPage('time'); }).catch(fail);
  });
  setEl.addEventListener('input', e => { const t = e.target; if (t.dataset.seRange === 'vol') { clearTimeout(volT); volT = setTimeout(() => F.call('set_control', 'vol', t.value / 100).catch(() => {}), 50); } });
  ACT.gost = b => { const k = b.dataset.k; if (MODE === 'app' && APPID === 'settings') { SS.sel = SP[k] ? k : null; loadPage(SS.sel); drawSet(); return; } realOpen('settings', SP[k] ? k : null); };

  /* run after every render (called from the render wrapper in part 1) */
  /* ---------- iOS-style icons for every app ----------
     Linux icons come in every shape. With "Same shape for every icon" on (the default), each one sits in the
     same rounded square: an icon that already fills a square is clipped to the shape, any other icon is
     centred on a tile tinted with its own main colour. */
  const ICONLOOK = new Map();
  const mix = (c, w, t) => c.map((v, i) => Math.round(v * (1 - t) + w[i] * t));
  const rgb = c => `rgb(${c.join(',')})`;
  const lookOf = (src) => new Promise(res => {
    const im = new Image();
    im.onload = () => {
      try {
        const N = 48, cv = document.createElement('canvas'); cv.width = cv.height = N;
        const g = cv.getContext('2d'); g.drawImage(im, 0, 0, N, N);
        const d = g.getImageData(0, 0, N, N).data, at = (x, y) => d[(y * N + x) * 4 + 3];
        // Where the solid part is
        let x0 = N, y0 = N, x1 = -1, y1 = -1;
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (at(x, y) > 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        // Is it its own square (or rounded square)? Solid along the middle of each edge of that part, and in the middle
        let full = false;
        if (x1 >= 0 && Math.abs(bw - bh) <= N * .08 && bw >= N * .5) {
          let edge = 0, edgeN = 0, mid = 0, midN = 0; const e = Math.max(1, Math.round(bw * .07));
          for (let k = Math.round(bw * .25); k < Math.round(bw * .75); k++) {
            [[x0 + k, y0 + e], [x0 + k, y1 - e], [x0 + e, y0 + k], [x1 - e, y0 + k]].forEach(([x, y]) => { edgeN++; if (at(x, y) > 200) edge++; });
          }
          for (let y = y0 + Math.round(bh * .3); y < y0 + Math.round(bh * .7); y++) for (let x = x0 + Math.round(bw * .3); x < x0 + Math.round(bw * .7); x++) { midN++; if (at(x, y) > 200) mid++; }
          // ...and in its corners, a little way in: a circle is empty there, a rounded square is not
          const c = Math.round(bw * .1), corners = [[x0 + c, y0 + c], [x1 - c, y0 + c], [x0 + c, y1 - c], [x1 - c, y1 - c]].filter(([x, y]) => at(x, y) > 200).length;
          full = edge / edgeN > .9 && mid / midN > .9 && corners === 4;
        }
        // Its main colour: the average of its solid, not-too-grey pixels (or of all solid ones)
        let sum = [0, 0, 0], n = 0, all = [0, 0, 0], an = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          const c = [d[i], d[i + 1], d[i + 2]], sat = Math.max(...c) - Math.min(...c);
          all = all.map((v, k) => v + c[k]); an++;
          if (sat > 40) { sum = sum.map((v, k) => v + c[k]); n++; }
        }
        const main = n > 20 ? sum.map(v => v / n) : an ? all.map(v => v / an) : [200, 200, 200];
        // A square icon drawn smaller than its canvas is scaled up to fill the tile
        const fit = full ? {s:N / Math.max(bw, bh) * 1.06, tx:(.5 - (x0 + bw / 2) / N) * 100, ty:(.5 - (y0 + bh / 2) / N) * 100} : null;
        res({full, main, fit});
      } catch (x) { res({full:false, main:[200, 200, 200]}); }
    };
    im.onerror = () => res({full:false, main:[200, 200, 200]});
    im.src = src;
  });
  const applyLook = (box, look) => {
    const dark = S.theme === 'dark';
    const top = dark ? mix(look.main, [28, 28, 30], .72) : mix(look.main, [255, 255, 255], .86);
    const bot = dark ? mix(look.main, [20, 20, 22], .8) : mix(look.main, [255, 255, 255], .74);
    box.style.setProperty('--tile', look.full ? rgb(look.main.map(Math.round)) : `linear-gradient(180deg, ${rgb(top)}, ${rgb(bot)})`);
    box.classList.toggle('full', look.full); box.classList.add('looked');
    const img = box.querySelector('img'); if (img && look.fit) img.style.transform = `scale(${look.fit.s.toFixed(3)}) translate(${look.fit.tx.toFixed(1)}%, ${look.fit.ty.toFixed(1)}%)`;
  };
  const fixIcons = () => {
    if (S.set.iconforce === undefined) S.set.iconforce = true;
    document.documentElement.classList.toggle('iconforce', S.set.iconforce !== false);
    if (S.set.iconforce === false) return;
    dev.querySelectorAll('.ico.img:not(.looked) img').forEach(img => {
      const src = img.getAttribute('src'), box = img.parentElement;
      let p = ICONLOOK.get(src); if (!p) { p = lookOf(src); ICONLOOK.set(src, p); }
      p.then(look => { if (box.isConnected) applyLook(box, look); });
    });
  };
  F.on && F.on('settings', () => setTimeout(fixIcons, 0));

  const afterRender = () => {
    mountViews(); fixPanel(); fixStatus(); syncSliders(); fixIcons();
    if (VIEWS.settings.el.isConnected && !setEl.dataset.drawn) { setEl.dataset.drawn = 1; drawSet(); }
  };
