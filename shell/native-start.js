/* FluidOS native layer, part 5: the start menu on the desktop layout. Like Windows' or Kali's menu, every app
   is sorted into categories down the side (from the categories each app declares in its .desktop file), with
   pinned apps, search, recent files and power at hand, drawn in FluidShell's glass style. Phones and tablets
   keep their full-screen app library. */

  const SCATS = [
    ['fluid', 'Fluid apps', 'stack', '#0a84ff'], ['internet', 'Internet', 'globe', '#30b0c7'], ['office', 'Office', 'doc', '#ff9500'],
    ['graphics', 'Graphics and photos', 'img', '#ff2d55'], ['media', 'Music and video', 'play', '#af52de'], ['games', 'Games', 'pad', '#34c759'],
    ['dev', 'Development', 'code', '#5e5ce6'], ['security', 'Network and security', 'shield', '#ff3b30'], ['edu', 'Education and science', 'book', '#a2845e'],
    ['android', 'Android apps', 'droid', '#3ddc84'], ['system', 'System', 'gear', '#8e8e93'], ['utils', 'Accessories', 'box', '#64d2ff']];
  const OWNCAT = {settings:'system', files:'system', store:'system', terminal:'system', monitor:'system', notes:'office'};
  const catOf = id => {
    const a = A[id]; if (!a) return 'utils';
    if (OWNCAT[id]) return OWNCAT[id];
    if (a.src === 'Android') return 'android';
    if (a.src === 'FluidOS') return 'fluid';
    const r = id.startsWith('x:') ? id : ALIAS[id], info = r && APPS ? APPS.find(x => 'x:' + x.id === r) : null;
    if (info && (/lin8x/i.test(info.id) || /^Fluid[A-Z]/.test(info.name || ''))) return 'fluid';
    const c = ';' + ((info && info.cats) || '') + ';', has = (...k) => k.some(x => c.includes(';' + x + ';'));
    if (has('Game')) return 'games';
    if (has('Security') || (has('Network') && has('Monitor'))) return 'security';
    if (has('Development', 'IDE')) return 'dev';
    if (has('Education', 'Science', 'Math')) return 'edu';
    if (has('AudioVideo', 'Audio', 'Video', 'Player', 'Music')) return 'media';
    if (has('Graphics', 'Photography')) return 'graphics';
    if (has('Network', 'WebBrowser', 'Email', 'Chat', 'InstantMessaging', 'Telephony')) return 'internet';
    if (has('Office', 'WordProcessor', 'Spreadsheet', 'Calendar', 'ContactManagement', 'Finance', 'Viewer')) return 'office';
    if (has('System', 'Settings', 'Monitor', 'TerminalEmulator', 'FileManager', 'PackageManager')) return 'system';
    return 'utils';
  };
  const SM = {cat:'pinned', recent:null};
  const smApps = () => S.installed.filter(instOK).filter(id => !A[id].gone).sort((x, y) => lblOf(x).localeCompare(lblOf(y)));
  const smRow = id => `<button class="smrow" data-act="open" data-app="${id}">${icon(id)}<span><b>${esc(lblOf(id))}</b>${A[id].desc && !A[id].desc.startsWith(A[id].n) ? `<small>${esc(A[id].desc)}</small>` : ''}</span></button>`;
  const smTile = id => `<button class="ic smtile" data-act="open" data-app="${id}">${icon(id)}<span class="lbl">${esc(lblOf(id))}</span></button>`;
  const smBody = q => {
    const all = smApps();
    if (q) { const hit = all.filter(id => (lblOf(id) + ' ' + (A[id].desc || '')).toLowerCase().includes(q));
      return hit.length ? `<div class="smh">Apps</div>${hit.map(smRow).join('')}` : `<p class="note">No apps match “${esc(q)}”. Press Enter to search the Store.</p>`; }
    if (SM.cat === 'pinned') {
      const pins = (S.set.smpins && S.set.smpins.length ? S.set.smpins : DESKDOCK).filter(id => all.includes(id));
      const rec = SM.recent || [];
      return `<div class="smh">Pinned</div><div class="smgrid">${pins.map(smTile).join('')}</div>`
        + `<div class="smh">Recent files</div>${rec.length ? rec.map(f => `<button class="smrow" data-act="smfile" data-v="${esc(f.path)}"><span class="sq" style="background:#8e8e93">${ic('doc')}</span><span><b>${esc(f.name)}</b><small>${esc(f.path.replace(/\/[^/]*$/, '').replace(FNI.home || '~', '~'))}</small></span></button>`).join('') : '<p class="note">Files you open show up here.</p>'}`;
    }
    const list = SM.cat === 'all' ? all : all.filter(id => catOf(id) === SM.cat);
    if (SM.cat === 'all') { let last = ''; return list.map(id => { const L = lblOf(id)[0].toUpperCase(), h = L !== last ? `<div class="smh">${esc(L)}</div>` : ''; last = L; return h + smRow(id); }).join(''); }
    const c = SCATS.find(x => x[0] === SM.cat);
    return `<div class="smh">${esc(c ? c[1] : '')}</div>${list.map(smRow).join('') || '<p class="note">No apps here yet. Get some in the Store.</p>'}`;
  };
  const _launchHTML = launchHTML;
  launchHTML = () => {
    if (form() !== 'desktop') return _launchHTML();
    const q = (S.lq || '').trim().toLowerCase(), all = smApps(), n = k => all.filter(id => catOf(id) === k).length;
    if (!SM.recent && F.bridge) { SM.recent = []; F.call('recent_files', '', 5).then(r => { SM.recent = r || []; if (S.launcher) partial('#lgrid', launchHTML()); }).catch(() => {}); }
    const side = [['pinned', 'Pinned', 'pin', '#ff9f0a'], ['all', 'All apps', 'dots9', '#0a84ff'], ...SCATS.filter(([k]) => n(k))];
    return `<div class="ovl clear" data-act="close"></div><div class="launch smenu" role="dialog" aria-label="Start menu">
      <label class="sfield">${ic('search')}<input id="lq" placeholder="Search apps" value="${esc(S.lq || '')}" autocomplete="off"></label>
      <div class="smwrap"><nav class="smside" aria-label="Categories">${side.map(([k, t, g, col]) => `<button class="smcat ${!q && SM.cat === k ? 'on' : ''}" data-act="smcat" data-v="${k}"><span class="sq" style="background:${col}">${ic(g)}</span><span>${esc(t)}</span>${k !== 'pinned' ? `<small>${k === 'all' ? all.length : n(k)}</small>` : ''}</button>`).join('')}</nav>
      <div class="smmain" id="lgrid">${smBody(q)}</div></div>
      <div class="smfoot"><span class="av">${esc(FNI.initials || 'Me')}</span><b>${esc(FNI.user || 'You')}</b><span style="flex:1"></span>
        <button class="ib" data-act="open" data-app="files" aria-label="Files" title="Files">${ic('folder')}</button><button class="ib" data-act="open" data-app="settings" aria-label="Settings" title="Settings">${ic('gear')}</button><button class="ib" data-act="lockme" aria-label="Lock" title="Lock">${ic('lock')}</button><button class="ib" data-act="power" aria-label="Power" title="Power: sleep, restart, shut down">${ic('pc')}</button></div></div>`;
  };
  ACT.smcat = b => { SM.cat = b.dataset.v; S.lq = ''; const i = dev.querySelector('#lq'); if (i) i.value = ''; dev.querySelectorAll('.smcat').forEach(x => x.classList.toggle('on', x === b)); partial('#lgrid', launchHTML()); };
  ACT.smfile = b => { ACT.close(); F.call('open_path', b.dataset.v).catch(e => toast(String(e.message || e))); };
  // Kali-style: resting the pointer on a category opens it
  let smHover = null;
  dev.addEventListener('pointerover', e => { const b = e.target.closest && e.target.closest('.smcat'); if (!b || b.classList.contains('on')) return; clearTimeout(smHover); smHover = setTimeout(() => ACT.smcat(b), 160); });
  dev.addEventListener('pointerout', e => { if (e.target.closest && e.target.closest('.smcat')) clearTimeout(smHover); });
  const _launcher = ACT.launcher; ACT.launcher = () => { SM.recent = null; SM.cat = 'pinned'; _launcher(); };
