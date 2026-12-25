{
/* FluidShell UI, built from the Draft 3 mockup. native.js swaps in the real system where it can; the rest is sample content. */
const $ = s => document.querySelector(s);
const dev = $('#dev'), frame = $('#frame'), stage = $('#stage');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- glyphs (original line icons, 24px grid) ---------- */
const G = {
  gear:'<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.6v2.8M12 18.6v2.8M2.6 12h2.8M18.6 12h2.8M5.4 5.4l2 2M16.6 16.6l2 2M5.4 18.6l2-2M16.6 7.4l2-2"/>',
  folder:'<path d="M3 7.5a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  bubble:'<path d="M12 4c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-1 0-2-.1-2.9-.4L5 19l1-3.3C4.4 14.5 3.5 12.7 3.5 10.8 3.5 7 7.3 4 12 4z"/>',
  phone:'<path d="M6.6 3.5h2.6l1.4 4-2 1.4a11 11 0 0 0 6.5 6.5l1.4-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
  camera:'<path d="M4 8h3l1.6-2.2h6.8L17 8h3v10.5H4z"/><circle cx="12" cy="13" r="3.4"/>',
  flower:'<circle cx="12" cy="7.6" r="3"/><circle cx="16.4" cy="12" r="3"/><circle cx="12" cy="16.4" r="3"/><circle cx="7.6" cy="12" r="3"/>',
  note:'<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.6 5.4 3.6 8.5s-1.1 5.9-3.6 8.5c-2.5-2.6-3.6-5.4-3.6-8.5S9.5 6.1 12 3.5z"/>',
  mail:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
  pin:'<path d="M12 21s-6.5-6-6.5-11A6.5 6.5 0 0 1 18.5 10c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  notes:'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5"/>',
  term:'<path d="M5 7l5 5-5 5M12 17h7"/>',
  xfer:'<path d="M7 4v14M7 4 3.5 7.5M7 4l3.5 3.5M17 20V6M17 20l-3.5-3.5M17 20l3.5-3.5"/>',
  card:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17M7 14.5h3"/>',
  book:'<path d="M4 5.5c3-1 5.5-1 8 .8 2.5-1.8 5-1.8 8-.8V19c-3-1-5.5-1-8 .8-2.5-1.8-5-1.8-8-.8z"/><path d="M12 6.3v13.5"/>',
  car:'<path d="M5 16v-4l2-5h10l2 5v4z"/><circle cx="8" cy="16.5" r="1.6"/><circle cx="16" cy="16.5" r="1.6"/><path d="M5 12h14"/>',
  pot:'<path d="M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M8 6.5c0-1 1-1 1-2M12 6.5c0-1 1-1 1-2M16 6.5c0-1 1-1 1-2"/>',
  check:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
  brush:'<path d="m14.5 4.5 5 5-8 8H6.5v-5z"/><path d="m12 7 5 5"/>',
  doc:'<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4M9 12h6M9 15.5h6"/>',
  pad:'<rect x="3" y="8" width="18" height="9" rx="4.5"/><path d="M7.5 11v3M6 12.5h3"/><circle cx="15.5" cy="11.5" r=".9"/><circle cx="17.5" cy="13.5" r=".9"/>',
  map2:'<path d="m3.5 6 5-2 7 2 5-2v14l-5 2-7-2-5 2z"/><path d="M8.5 4v14M15.5 6v14"/>',
  mic:'<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
  wifi:'<path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.4a4 4 0 0 1 6 0"/><circle cx="12" cy="19.3" r=".9"/>',
  bt:'<path d="m7 7.5 10 9-5 4.5V3l5 4.5-10 9"/>',
  plane:'<path d="M10.5 4.5c0-1 .7-2 1.5-2s1.5 1 1.5 2v5l7 4v2l-7-2v4l2 1.5V21l-3.5-1-3.5 1v-1.5l2-1.5v-4l-7 2v-2l7-4z"/>',
  bars:'<path d="M5 19v-3M10 19v-6M15 19v-9M20 19V5"/>',
  torch:'<path d="M8 3h8v4l-2 3v11h-4V10L8 7z"/><path d="M12 13v2"/>',
  moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  rot:'<rect x="8.5" y="10" width="7" height="6" rx="1.3"/><path d="M10 10V8.6a2 2 0 0 1 4 0V10"/><path d="M3.8 12a8.2 8.2 0 0 1 13.8-6M20.2 12a8.2 8.2 0 0 1-13.8 6"/>',
  hot:'<circle cx="12" cy="12" r="1.8"/><path d="M8.2 15.8a5.4 5.4 0 0 1 0-7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.3 18.7a9.5 9.5 0 0 1 0-13.4M18.7 5.3a9.5 9.5 0 0 1 0 13.4"/>',
  rec:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4" fill="currentColor"/>',
  leaf:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',
  half:'<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>',
  spk:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
  play:'<path d="M8 5.5v13l10-6.5z" fill="currentColor"/>',
  pause:'<path d="M8 5.5v13M16 5.5v13" stroke-width="3"/>',
  next:'<path d="M5 6v12l7-6zM12 6v12l7-6z" fill="currentColor"/>',
  prev:'<path d="M19 6v12l-7-6zM12 6v12l-7-6z" fill="currentColor"/>',
  search:'<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  back:'<path d="m15 5-7 7 7 7"/>',
  chev:'<path d="m9 5 7 7-7 7"/>',
  share:'<path d="M12 15V4M8 7.5 12 4l4 3.5M6 11v8.5h12V11"/>',
  drop:'<path d="M12 3c3.5 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.8 6-11z"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  lock:'<rect x="5.5" y="10.5" width="13" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  bell:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4"/>',
  shield:'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/>',
  batt:'<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3"/><path d="M6 10.5v3M9 10.5v3M12 10.5v3"/>',
  disp:'<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  img:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/>',
  layers:'<path d="m12 4 8.5 4.5L12 13 3.5 8.5z"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5"/>',
  droid:'<rect x="5" y="9" width="14" height="10" rx="2"/><path d="M8 9a4 4 0 0 1 8 0M8.5 5.5 7.5 4M15.5 5.5l1-1.5"/><circle cx="10" cy="12.5" r=".6" fill="currentColor"/><circle cx="14" cy="12.5" r=".6" fill="currentColor"/>',
  box:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',
  upd:'<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5"/>',
  info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  windows:'<rect x="3.5" y="4.5" width="11" height="9" rx="1.5"/><rect x="9.5" y="10.5" width="11" height="9" rx="1.5"/>',
  full:'<rect x="4" y="5" width="16" height="14" rx="2"/>',
  splt:'<rect x="4" y="5" width="7" height="14" rx="1.5"/><rect x="13" y="5" width="7" height="14" rx="1.5"/>',
  slide:'<rect x="4" y="5" width="16" height="14" rx="2"/><rect x="13.5" y="7" width="4.5" height="10" rx="1"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  hand:'<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.7-2.3L4 15.4a1.5 1.5 0 0 1 2.3-1.9L8 15"/>',
  send:'<path d="M4 12 20 4l-6 16-3-7z"/>'
};
Object.assign(G, {
  fp:'<path d="M8.2 19.5c.9-1.6 1.3-3.4 1.3-5.5a2.5 2.5 0 0 1 5 0c0 1.2-.1 2.4-.4 3.5M12 14c0 2.6-.5 4.8-1.6 6.6M5.6 16.8c.6-1 .9-2 .9-2.8V12a5.5 5.5 0 0 1 9.8-3.4M17.5 12v2c0 1.7-.2 3.3-.7 4.8M4 9.5A8.5 8.5 0 0 1 19.6 8"/>',
  min:'<path d="M6.5 12h11"/>', max:'<rect x="6.5" y="6.5" width="11" height="11" rx="2"/>', restore:'<rect x="8.5" y="8.5" width="9" height="9" rx="1.8"/><path d="M6 14.5V7.5A1.5 1.5 0 0 1 7.5 6h7"/>',
  pulse:'<path d="M3 12h4l2-5 4 10 2-5h6"/>', grid:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  clip:'<rect x="6" y="5" width="12" height="15.5" rx="2"/><path d="M9.5 5V3.8h5V5M9 10h6M9 13.5h6M9 17h3.5"/>',
  shot:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="12" cy="12" r="3"/>',
  night:'<path d="M18.5 14.5A7 7 0 0 1 9.5 5.5a7 7 0 1 0 9 9z"/><path d="M17 3.5v3M15.5 5h3"/>',
  qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM17.5 17.5H20V20h-2.5zM14 19.5V20M20 14v.5"/>',
  pc:'<rect x="3.5" y="5" width="17" height="11" rx="1.5"/><path d="M2.5 19.5h19"/>',
  list:'<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="5" cy="6.5" r="1"/><circle cx="5" cy="12" r="1"/><circle cx="5" cy="17.5" r="1"/>',
  up:'<path d="m6 14 6-6 6 6"/>', fwd:'<path d="m9 5 7 7-7 7"/>', more:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  trash:'<path d="M5 7h14M10 7V5h4v2M6.5 7l1 13h9l1-13"/>', home:'<path d="m4 11 8-7 8 7v9h-5.5v-5.5h-5V20H4z"/>', usb:'<path d="M12 3v15M12 18a2 2 0 1 0 0 .1M8 8l4-4 4 4M7.5 11v2.5l4.5 2.5M16.5 10v3l-4.5 2.5"/>',
  key:'<circle cx="8" cy="15" r="3.5"/><path d="m10.5 12.5 8-8M15.5 7.5l2.5 2.5M18 5l2 2"/>', code:'<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
  access:'<circle cx="12" cy="4.5" r="1.6"/><path d="M5 8.5c2.3.7 4.6 1 7 1s4.7-.3 7-1M12 9.5V14m0 0-3 6.5M12 14l3 6.5"/>', heart:'<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10C19.5 15.4 12 20 12 20z"/>',
  vpn:'<path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"/><path d="M9.5 12.5h5M9.5 12.5V11a2.5 2.5 0 0 1 5 0v1.5"/>', net:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-6 5.5M12 12l6 5.5"/>',
  kbd:'<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><path d="M6 10h.5M9 10h.5M12 10h.5M15 10h.5M18 10h.5M7.5 14h9"/>', mouse:'<rect x="7" y="3.5" width="10" height="17" rx="5"/><path d="M12 3.5v5"/>',
  hour:'<path d="M7 3.5h10M7 20.5h10M8 3.5c0 4 4 5 4 8.5s-4 4.5-4 8.5M16 3.5c0 4-4 5-4 8.5s4 4.5 4 8.5"/>', sos:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5M12 15.8v.2"/>',
  user:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>', apps:'<rect x="4" y="4" width="6.5" height="6.5" rx="3.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="3.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="3.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="3.2"/>',
  disk:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 14h16M16.5 16.5h.5"/>', ovw:'<rect x="3.5" y="5" width="7.5" height="6" rx="1.2"/><rect x="13" y="5" width="7.5" height="6" rx="1.2"/><rect x="3.5" y="13" width="7.5" height="6" rx="1.2"/><rect x="13" y="13" width="7.5" height="6" rx="1.2"/>',
  edge:'<path d="m14 6-6 6 6 6"/>', tri:'<path d="M15 5 7 12l8 7z"/>', sq2:'<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/>', circ:'<circle cx="12" cy="12" r="6"/>',
  dots9:'<circle cx="6" cy="6" r="1.4"/><circle cx="12" cy="6" r="1.4"/><circle cx="18" cy="6" r="1.4"/><circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/><circle cx="6" cy="18" r="1.4"/><circle cx="12" cy="18" r="1.4"/><circle cx="18" cy="18" r="1.4"/>',
  stack:'<rect x="4" y="8" width="13" height="11" rx="2"/><path d="M8 5h10a2 2 0 0 1 2 2v9"/>',
  pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  widg:'<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/>',
  api:'<path d="M8 7 3 12l5 5M16 7l5 5-5 5"/>',
  compat:'<rect x="3" y="5" width="12" height="9" rx="1.5"/><rect x="15" y="9" width="6" height="11" rx="1.5"/><path d="M7 18h5"/>',
  ship:'<path d="M12 3 5 20l7-4 7 4z"/>',
  bmk:'<path d="M7 4h10v16l-5-3.5L7 20z"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  dots:'<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
  net:'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>',
  code:'<path d="M8 7 3 12l5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  sliders:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'
});
const ic = (k, cls='') => `<svg class="g ${cls}" viewBox="0 0 24 24" aria-hidden="true">${G[k]||''}</svg>`;

/* ---------- apps ---------- */
const A = {
  settings:{n:'Settings',g:'gear',c:['#9aa3b2','#5f6776'],src:'FluidOS',cat:'Utilities'},
  files:{n:'Files',g:'folder',c:['#5cb8ff','#1f6fe0'],src:'FluidOS',cat:'Utilities'},
  store:{n:'Store',g:'bag',c:['#33c6ff','#2a62ff'],src:'FluidOS',cat:'Utilities'},
  messages:{n:'Messages',g:'bubble',c:['#67e47f','#1ea94a'],src:'FluidOS',cat:'Social'},
  phone:{n:'Phone',g:'phone',c:['#67e47f','#1ea94a'],src:'FluidOS',cat:'Social'},
  camera:{n:'Camera',g:'camera',c:['#8b8f98','#3d4048'],src:'FluidOS',cat:'Creativity'},
  gallery:{n:'Gallery',g:'flower',c:['#ffb14a','#ff4f7a'],src:'FluidOS',cat:'Creativity'},
  music:{n:'Music',g:'note',c:['#ff6b81','#f2295b'],src:'FluidOS',cat:'Entertainment'},
  browser:{n:'Browser',g:'globe',c:['#4fd1ff','#1e7bf2'],src:'FluidOS',cat:'Utilities'},
  mail:{n:'Mail',g:'mail',c:['#55b6ff','#1b6ff0'],src:'FluidOS',cat:'Productivity'},
  calendar:{n:'Calendar',g:'cal',c:['#fff','#fff'],src:'FluidOS',cat:'Productivity'},
  clock:{n:'Clock',g:'clock',c:['#3a3a3f','#111114'],src:'FluidOS',cat:'Utilities'},
  weather:{n:'Weather',g:'sun',c:['#5ac8fa','#2f7cf6'],src:'FluidOS',cat:'Utilities'},
  maps:{n:'Maps',g:'map2',c:['#7ee08a','#2fb57d'],src:'FluidOS',cat:'Travel'},
  notes:{n:'Notes',g:'notes',c:['#ffd65a','#ffb300'],src:'FluidOS',cat:'Productivity'},
  terminal:{n:'Terminal',g:'term',c:['#3a3a3f','#0f0f12'],src:'FluidOS',cat:'Utilities'},
  admin:{n:'Admin',g:'shield',c:['#8e9aaf','#2c3442'],src:'FluidOS',cat:'Utilities'},
  seccenter:{n:'Security Center',g:'shield',c:['#5fd18b','#0b7a3b'],src:'FluidOS',cat:'Utilities'},
  flows:{n:'Flows',g:'layers',c:['#ff7eb3','#7a5cff'],src:'FluidOS',cat:'Utilities'},
  monitor:{n:'System Monitor',g:'pulse',c:['#5ee0a0','#13976b'],src:'FluidOS',cat:'Utilities'},
  transfer:{n:'Transfer',g:'xfer',c:['#5ee0d0','#169e9e'],src:'FluidOS',cat:'Utilities'},
  budget:{n:'Budget',g:'card',c:['#7be495','#329d6a'],src:'FluidOS',cat:'Productivity'},
  library:{n:'Library',g:'book',c:['#ffa95e','#f26b2a'],src:'FluidOS',cat:'Entertainment'},
  chatter:{n:'Chatter',g:'bubble',c:['#a07bff','#6a3df0'],src:'Android',cat:'Social'},
  rides:{n:'Rides',g:'car',c:['#3a3a3f','#000'],src:'Android',cat:'Travel'},
  recipes:{n:'Recipes',g:'pot',c:['#ff8a65','#e8453c'],src:'Android',cat:'Lifestyle'},
  tasks:{n:'Tasks',g:'check',c:['#4cd4a8','#0e9f8a'],src:'Web',cat:'Productivity'},
  sketch:{n:'Sketch Pad',g:'brush',c:['#ff9ad5','#c2459b'],src:'Flatpak',cat:'Creativity'},
  writer:{n:'Writer',g:'doc',c:['#6aa8ff','#2b59d9'],src:'Flatpak',cat:'Productivity'},
  arcade:{n:'Retro Arcade',g:'pad',c:['#ffcc4d','#f07b1d'],src:'x86',cat:'Games',game:1},
  trailmap:{n:'Trailmap',g:'pin',c:['#8be07a','#2e9c4f'],src:'Android',cat:'Travel'},
  voicememo:{n:'Voice Notes',g:'mic',c:['#ff6b6b','#c0283c'],src:'Flatpak',cat:'Productivity'},
  radar:{n:'Rain Radar',g:'sun',c:['#7ad7ff','#3577e0'],src:'Web',cat:'Utilities'},
  podplay:{n:'Podplay',g:'spk',c:['#c18bff','#7a3fe0'],src:'Android',cat:'Entertainment'},
  oldgame:{n:'Space Raiders',g:'ship',c:['#5d6bff','#2b2f99'],src:'Windows',cat:'Games',game:1}
};
const SRC = {FluidOS:'Built in', Android:'Android app', Flatpak:'Flatpak', Web:'Web app', x86:'x86 app (FEX)', Windows:'Windows app (Wine)'};
const SRCRUN = {FluidOS:'a native FluidOS app', Android:'an Android app in the Android container, shown as a normal window', Flatpak:'a Flatpak app from Flathub', Web:'an installed web app', x86:'an x86-64 Linux app translated by FEX on this ARM phone', Windows:'a Windows app through Wine'};

const now = new Date();
const icon = (id, extra='') => {
  const a = {...A[id], ...((typeof S!=='undefined' && S.icn[id]) || {})};
  if (a.img) return `<span class="ico img" ${extra}><img src="file://${encodeURI(a.img)}" alt=""></span>`;
  if (a.g === 'cal') return `<span class="ico cal" ${extra}><small>${now.toLocaleDateString(undefined,{weekday:'short'}).toUpperCase()}</small><b>${now.getDate()}</b></span>`;
  return `<span class="ico" style="background:linear-gradient(165deg,${a.c[0]},${a.c[1]});--c1:${a.c[0]};--c2:${a.c[1]}" ${extra}>${ic(a.g)}</span>`;
};

/* ---------- sizes ---------- */
const SIZES = {
  small:{w:320,h:640,r:34,in:'touch'},
  pixel7:{w:412,h:915,r:46,in:'touch',punch:1},
  fold:{w:690,h:840,r:28,in:'touch',hinge:1},
  tablet:{w:1180,h:820,r:26,in:'touch'},
  laptop:{w:1440,h:900,r:10,in:'desk'},
  wide:{w:2560,h:1080,r:6,in:'desk'}
};
const RES = {native:null,'720':[1280,720],'1080':[1920,1080],'1440':[2560,1440]};

/* ---------- state ---------- */
const S = {
  size:'pixel7', orient:'portrait', input:'touch', theme:'light', text:1,
  locked:true, pin:null, pw:false, pwv:'', fpok:false,
  panel:false, swt:false, search:false, q:'', share:null, menu:null, ctx:null, mtm:false, picker:false, banner:null, toast:'',
  launcher:false, lq:'', ovw:false, clip:false, alttab:null, snap:null,
  wins:[], z:10, nid:1, cur:null, split:null, ratio:.5, slide:null, tmode:'full', ws:1, wsn:3,
  installed:['settings','files','store','messages','phone','camera','gallery','music','browser','mail','calendar','clock','weather','maps','notes','terminal','monitor','transfer','budget','library','chatter','rides','recipes','tasks','sketch','writer','arcade','oldgame','admin','seccenter','flows'],
  set:{wifi:true,bt:true,plane:false,data:true,dnd:false,rot:false,dark:false,torch:false,hot:false,rec:false,saver:false,night:false,bright:.8,vol:.5,playing:true,
       gms:'play',freeze:true,alaunch:true,anotif:true,ashare:true,aclip:true,aloc:true,
       sdeb:true,sflat:true,sand:true,sweb:true,sfex:true,swine:false,sbox:true,auto:'notify',chan:'stable',hz:true,deskauto:true,tabwin:true,wipe:false,
       layout:'auto',res:'native',scale:'100',pcmode:false,nav:'gestures',backsens:'med',wsnum:'3',snapon:true,wbside:'right',
       accent:'#0a84ff',shape:'squircle',nightsched:'sunset',nightwarm:'med',autobright:true,
       wifimac:'random',wifimet:'auto',dns:'auto',ipv6:true,band:'auto',proxy:'none',autojoin:true,wscan:true,wifiqr:false,
       vpnhome:false,vpnalways:false,vpnblock:false,fw:true,ssh:false,adb:false,sudo:true,rw:false,root:false,fps:false,animspd:'1',
       chlimit:true,perf:'balanced',adaptive:true,suspend:'5',snapshots:true,
       fpunlock:true,fpsudo:true,fpapps:true,guest:false,autologin:false,
       camsw:true,micsw:true,locsw:true,locksens:true,theft:true,findmy:true,sim2g:false,
       cb:true,cbextreme:true,cbamber:true,callscreen:true,spam:true,
       screen:false,parental:false,winddown:false,
       reader:false,magnify:false,captions:false,colorfilter:false,bold:false,reducemotion:false,monoaudio:false,
       natscroll:true,tapclick:true,palm:true,lockwid:true,aod:true,lockshortcuts:true,livebar:true,
       hcols:'auto',hsize:'m',hlabels:true,ipack:'default',hlock:false,swdown:'search',dtap:'lock',ishadow:true,badges:'count',lblsize:'m',lblcol:'white',lblshadow:true,lbl1:false,hrows:'auto',hgap:'normal',fauto:true,irad:23,tint:'#0a84ff',tintdark:true,ish:'soft',ifx:'none',wall:'tide',encrest:true,duress:true,duressact:'wipe',decoy:true,decoyhide:true,lockdown:true,usbblock:true,autoreboot:true,tkm:'matched',hmalloc:true,klock:true,ptrace:true,macrand:true,exif:true,ids:false,usbguard:true,fl0:true,fl1:true,fl2:true,p2pupd:true,dockbg:'glass',pgind:'dots',pgfx:'slide',pginf:false,fprev:'grid',fbg:'glass',swup:'lib',pinch:'pages',spread:'none',tfup:'none',tfdn:'panel',homebtn:'p1',dockn:'4',
       compat:true,cmode:'fit',cresize:true,cminsize:true,cxscale:'fractional',chints:true,cvcursor:true,clong:true,cosk:true,
       kmwin:true,htoday:true,dglance:true,dwids:true,dreader:true,dlocal:true,dseen:false,d_rss:true,d_masto:true,d_lemmy:true,d_yt:true,d_pod:false,d_api:true,hallapps:false,fswipe:true,fsort:'az',gcauto:true,autow:true,gchap:true,gcop:'0.6',gchide:true,gmode:true},
  st:{sel:null,sub:null,q:''}, fs:{loc:'Home',f:null,view:'list',hist:[],clip:null,ren:null,edit:false,admin:false,hidden:false,txt:{}}, store:{f:'All'},
  notes:'Groceries\n- oat milk\n- limes\n\nIdeas for the weekend: hike the ridge trail, call Leo about Saturday.',
  chat:[{me:0,t:'Hey! Are we still on for 7 tonight?'},{me:1,t:'Yes, see you at the usual place'},{me:0,t:'Perfect. I’ll book a table'}],
  procs:[['Browser','browser',6.1,812],['Android container','chatter',3.4,1240],['FluidShell','settings',1.8,186],['Music','music',0.9,142],['Notes','notes',0.2,64],['Transfer (background)','transfer',0.1,38],['Retro Arcade (FEX)','arcade',0,0]],
  clipItems:['Ideas for the weekend: hike the ridge trail','192.168.1.42','https://example.com/trail-map'],
  notifs:[
    {id:'live',app:'rides',t:'Driver arriving in 4 min',b:'Grey hatchback · plate 7KQ 204',time:'now',acts:['Share trip'],live:.65},
    {id:'n1',app:'chatter',t:'Maya',b:'Can you bring the board game?',time:'now',acts:['Reply','Mark as read']},
    {id:'n2',app:'messages',t:'Leo',b:'Sent you 2 photos from Saturday',time:'4m',acts:['Reply']},
    {id:'n3',app:'calendar',t:'Design review',b:'10:30 to 11:00 · Room 2',time:'12m',acts:['Snooze']},
    {id:'n4',app:'transfer',t:'3 files received',b:'From Alex’s Laptop · saved to Downloads',time:'1h',acts:['Open folder']}
  ],
  reply:null, keep:{},
  fold:null, libq:'', libtab:'All', libview:'list', cfold:[{n:'Daily',apps:['mail','calendar','notes','weather','tasks']}],
  edit:false, qm:null, info:null, icsheet:null, wpick:false, wb:null, wstack:false,
  packs:null, pkedit:null, cz:null, adm:null, sec:null, flw:null, flowsel:null, decoy:false, disc:{tab:'For you',hide:[],saved:[],liked:[],layout:'cards',menu:null,sheet:false,topics:['Linux','Outdoors','Local','Science','Design']}, hp:{free:false,pos:{},items:null,z:1,cells:null,hide:{},bl:[],bn:0,order:null,gone:{},wsz:{'wid:news':'page'}}, icn:{}, cw:{}, wst:{}, wsel:null, wq:'', wtab:'all', wfor:null, ab:null, wcz:null, dw:[{k:'wid:weather',x:null,y:24},{k:'wid:podplay',x:null,y:214}], aps:{}, gc:{}, gedit:null, gsel:null, glast:'', gx:.5
};

/* ---------- geometry: physical screen, logical resolution, layout ---------- */
const phys = () => {
  const z = SIZES[S.size]; let w = z.w, h = z.h;
  const nat = w < h ? 'portrait' : 'landscape';
  if (S.orient !== nat) [w, h] = [h, w];
  return {w, h, r:z.r, punch:z.punch && S.orient==='portrait', hinge:z.hinge && S.orient==='portrait'};
};
const dims = () => {
  const p = phys(), R = RES[S.set.res], sc = (+S.set.scale || 100) / 100;
  let w = p.w, h = p.h;
  if (R) [w, h] = p.w >= p.h ? R : [R[1], R[0]];
  w = Math.round(w / sc); h = Math.round(h / sc);
  const s2 = Math.min(p.w / w, p.h / h);
  const virt = !!R || sc !== 1;
  return {...p, w, h, pw:p.w, ph:p.h, s2, ox:(p.w - w*s2)/2, oy:(p.h - h*s2)/2, virt, punch:p.punch && !virt, hinge:p.hinge && !virt};
};
let form = () => {
  if (S.set.layout !== 'auto') return S.set.layout;
  const d = dims();
  if (S.input === 'desk' && Math.min(d.w, d.h) >= 600) return 'desktop';
  return Math.min(d.w, d.h) < 600 ? 'phone' : 'tablet';
};

/* ---------- small builders ---------- */
const sw = (k) => `<button class="sw ${S.set[k]?'on':''}" data-act="tg" data-k="${k}" role="switch" aria-checked="${!!S.set[k]}" aria-label="${k}"></button>`;
const row = (o) => { const tg = o.act ? 'button' : 'div'; return `<${tg} class="row ${o.sel?'sel':''}" ${o.act?`data-act="${o.act}"`:''} ${o.data||''}>${o.sq?`<span class="sq" style="background:${o.sq[1]}">${ic(o.sq[0])}</span>`:''}<span class="t">${o.t}${o.s?`<small class="sub">${o.s}</small>`:''}</span>${o.v?`<span class="v">${o.v}</span>`:''}${o.chev?`<span class="chev">${ic('chev')}</span>`:''}${o.sw?sw(o.sw):''}</${tg}>`; };
const timeStr = () => new Date().toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/i,'');
const statusIcons = () => `${S.set.plane?ic('plane'):`<span class="sig">${[.35,.55,.75,1].map((h,i)=>`<i style="height:${h*100}%;opacity:${S.set.data||i<3?1:.35}"></i>`).join('')}</span>`}${S.set.wifi?ic('wifi'):''}${S.set.vpnhome?'<b class="vpnb">VPN</b>':''}<span class="batt"><i></i></span>`;
const liveN = () => S.set.livebar && S.notifs.find(n=>n.live);
const segc = (k, opts) => `<div class="segc">${opts.map(([v,l])=>`<button class="${String(S.set[k])===String(v)?'on':''}" data-act="setv" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const G2 = (rows, note) => `<div class="grp">${rows.join('')}</div>${note?`<p class="note">${note}</p>`:''}`;
const H = t => `<div class="hdr">${t}</div>`;
const SG = (k, opts) => `<div class="grp">${segc(k, opts)}</div>`;

/* ---------- settings ---------- */
const STS = [
  [['wifi','Wi-Fi','wifi','#0a84ff',()=>S.set.wifi?'Home-5G':'Off'],['bt','Bluetooth','bt','#0a84ff',()=>S.set.bt?'On':'Off'],['data','Mobile network','bars','#34c759',()=>S.set.data?'Carrier One':'Off'],['hotspot','Hotspot and tethering','hot','#34c759'],['vpn','VPN','vpn','#5856d6',()=>S.set.vpnhome?'Connected':'Off'],['net','Network and firewall','net','#8e8e93']],
  [['notif','Notifications','bell','#ff3b30'],['focus','Focus and Do not disturb','moon','#5e5ce6'],['sound','Sound and vibration','spk','#ff2d55']],
  [['display','Display and brightness','disp','#0a84ff'],['style','Wallpaper and style','img','#30b0c7'],['multi','Layout, windows and navigation','windows','#5856d6'],['home','Home Screen','widg','#0a84ff'],['lock','Lock screen','lock','#5856d6']],
  [['keyboard','Keyboard and shortcuts','kbd','#8e8e93'],['mouse','Mouse, touchpad and pen','mouse','#8e8e93'],['access','Accessibility','access','#0a84ff']],
  [['android','Android apps','droid','#34c759'],['compat','App compatibility','compat','#ff9500',()=>S.set.compat?'Force fit':'Off'],['bridges','Bridges','compat','#30b0c7',()=>'10'],['appstyle','App styles and toolkits','img','#ff2d55'],['games','Games and touch controls','pad','#ff2d55'],['sources','App sources','box','#ff9500'],['defaults','Default apps','apps','#ff9500'],['perms','App permissions','hand','#0a84ff']],
  [['battery','Battery and power','batt','#34c759'],['storage','Storage, disks and snapshots','disk','#8e8e93'],['devices','Connected devices and USB','usb','#0a84ff']],
  [['privacy','Privacy','hand','#0a84ff'],['security','Security and theft protection','shield','#34c759'],['pass','Fingerprint, PIN and password','fp','#ff3b30'],['users','Users and accounts','user','#8e8e93'],['safety','Safety and emergency','sos','#ff3b30'],['wellbeing','Screen time and parental controls','hour','#5e5ce6']],
  [['dev','Developer and root options','code','#3a3a3f'],['update','System update','upd','#8e8e93'],['about','About this device','info','#8e8e93']]
];
const stFind = k => STS.flat().find(r=>r[0]===k);
const SUBS = {wifinet:['wifi','Home-5G'], btdev:['bt','Buds Pro'], cell:['data','Cell details'], wg:['vpn','Home (WireGuard)'], fwrules:['net','Firewall rules'], sockets:['net','Listening ports'], hs_style:['home','Style and presets'], hs_icons:['home','App icons'], hs_labels:['home','App names'], hs_grid:['home','Layout and grid'], hs_dock:['home','Dock'], hs_pages:['home','Pages'], hs_folders:['home','Folders'], hs_gestures:['home','Gestures'], hs_apps:['home','Hidden and private apps'], hs_backup:['home','Back up and restore']};
const detail = (k) => {
  const s = S.set;
  switch (k) {
    case 'wifi': return G2([row({t:'Wi-Fi',sw:'wifi'})]) + (s.wifi ? H('Connected')+G2([row({t:'Home-5G',s:'WPA3 · 5 GHz · −52 dBm · 866 Mbps',v:'Details',chev:1,act:'stsub',data:'data-k="wifinet"'})])
      +H('Other networks')+`<div class="grp">${[['Riverside Café','Open · 2.4 GHz · ch 6','−71'],['Neighbor-2G','WPA2 · 2.4 GHz · ch 11','−80'],['Studio-6E','WPA3 · 6 GHz · ch 37','−66'],['(hidden network)','WPA2 · 5 GHz · ch 149','−77']].map(n=>row({t:n[0],s:n[1],v:n[2]+' dBm'})).join('')}${row({t:'Add network, or join a hidden one',chev:1})}${row({t:'Scan a Wi-Fi QR code',chev:1})}</div>`
      +H('Adapter')+KV([['Interface','wlan0',1],['Chip','Broadcom BCM4389 · Wi-Fi 6E'],['Driver','bcmdhd (vendor)',1],['Country','US'],['MAC address','Random per network'],['Power saving','On (off while charging)']])
      +H('Advanced')+G2([row({t:'Saved networks',v:'8',chev:1}),row({t:'Wi-Fi scanning, even when Wi-Fi is off',sw:'wscan'}),row({t:'Install network certificates',chev:1}),row({t:'Wi-Fi Direct',chev:1}),row({t:'Network editor (nmtui)',chev:1}),row({t:'Monitor mode',s:'For the Security Center, with a supported USB adapter',sw:'monmode'})]) : '');
    case 'wifinet': return H('Link')+KV([['SSID','Home-5G'],['BSSID','A4:2B:00:00:00:01 (example)',1],['Security','WPA3-SAE · PMF required'],['Standard','Wi-Fi 6 (802.11ax)'],['Channel','149 · 5745 MHz · 80 MHz wide'],['Signal','−52 dBm (78%)'],['Speed','866 Mbps send · 780 Mbps receive'],['Lease','23 h left'],['MTU','1500']])+G2([row({t:'Connect automatically',sw:'autojoin'}),row({t:'Share with a QR code',chev:1})])
      +H('IP')+G2([row({t:'IPv4 address',v:'192.168.1.42'}),row({t:'Router',v:'192.168.1.1'}),row({t:'Subnet',v:'255.255.255.0'}),row({t:'IPv6',sw:'ipv6'}),row({t:'IP settings',v:'DHCP',chev:1})])
      +H('DNS')+SG('dns',[['auto','Automatic'],['private','Private DNS (TLS)'],['custom','Custom']])
      +H('Hardware address')+SG('wifimac',[['random','Random per network'],['device','Device address']])+`<p class="note">Device address: 3C:28:6D:00:00:00 (example)</p>`
      +H('Metered connection')+SG('wifimet',[['auto','Detect'],['yes','Metered'],['no','Unmetered']])
      +H('Band')+SG('band',[['auto','Auto'],['2','2.4 GHz'],['5','5 GHz'],['6','6 GHz']])
      +H('Proxy')+SG('proxy',[['none','None'],['manual','Manual'],['pac','Auto config']])
      +G2([row({t:'Forget this network',act:'toast',data:'data-msg="Home-5G forgotten (not really, this is a mockup)"'})]);
    case 'bt': return G2([row({t:'Bluetooth',sw:'bt'})]) + (s.bt ? H('My devices')+`<div class="grp">${[['Buds Pro','LE Audio · LC3 · battery 70% · −48 dBm','Connected'],['Watch','BLE · GATT','Connected'],['Car audio','A2DP, HFP · last used Sun','Not connected'],['Keyboard K3','HID over BLE','Not connected']].map(x=>row({t:x[0],s:x[1],v:x[2],chev:1,act:'stsub',data:'data-k="btdev"'})).join('')}</div>`+G2([row({t:'Pair new device',chev:1}),row({t:'Visible to nearby devices',sw:'btvis'}),row({t:'Broadcast audio (Auracast)',chev:1})])
      +H('Adapter')+KV([['Name','Alex’s Pixel 7'],['Address','Random (resolvable private)'],['Version','Bluetooth 5.3 · LE Audio'],['Controller','hci0 · BlueZ 5.79',1],['Codecs','LC3, AAC, SBC, aptX'],['Profiles','A2DP, AVRCP, HFP, HID, PAN, GATT']])
      +H('Advanced')+G2([row({t:'Audio codec',v:'LC3',chev:1}),row({t:'Absolute volume',sw:'btabsvol'}),row({t:'Turn off after 30 min unused',sw:'btauto'}),row({t:'Bluetooth log (btmon)',chev:1})]) : '');
    case 'data': return G2([row({t:'Mobile data',sw:'data'}),row({t:'Roaming',v:'Off',chev:1}),row({t:'Preferred network',v:'5G (recommended)',chev:1}),row({t:'Allow 2G',sw:'sim2g'}),row({t:'SIMs and eSIMs',v:'2',chev:1}),row({t:'Data warning and limit',v:'20 GB',chev:1})],'Turning off 2G protects against fake cell towers.')
      +H('Current connection')+G2([row({t:'Carrier One',s:'5G NSA · n77 + LTE B66 · −94 dBm',v:'Details',chev:1,act:'stsub',data:'data-k="cell"'})])
      +H('Access point (APN)')+KV([['Name','Carrier One Internet'],['APN','internet.example',1],['Type','default, supl, ims'],['Protocol','IPv4 and IPv6'],['MTU','1428']])
      +H('Calling')+G2([row({t:'VoLTE',sw:'volte'}),row({t:'Wi-Fi calling',sw:'vowifi'}),row({t:'5G standalone when available',sw:'sa5g'})])
      +H('Data used this month')+`<div class="grp">${[['Browser','4.2 GB',62],['Android container','1.9 GB',28],['System updates','0.4 GB',6],['Other','0.3 GB',4]].map(x=>`<div class="row"><span class="t">${x[0]}<span class="ubar"><i style="width:${x[2]}%"></i></span></span><span class="v">${x[1]}</span></div>`).join('')}</div>`
      +H('Advanced')+G2([row({t:'Lock to a band',chev:1}),row({t:'Field test mode',chev:1}),row({t:'Modem log (ModemManager)',chev:1})]);
    case 'hotspot': return G2([row({t:'Wi-Fi hotspot',sw:'hot'}),row({t:'Name',v:'Alex’s Pixel 7'}),row({t:'Band',v:'5 GHz'}),row({t:'USB tethering',v:'Off',chev:1}),row({t:'Bluetooth tethering',v:'Off',chev:1}),row({t:'Ethernet tethering',v:'Off',chev:1})])+H('Connected clients')+KV([['Laptop','192.168.44.12 · 3 MB/s'],['Tablet','192.168.44.37 · idle']])+G2([row({t:'Security',v:'WPA3',chev:1}),row({t:'Turn off when no one is connected',sw:'hotauto'}),row({t:'Send clients through the VPN',sw:'hotvpn'})]);
    case 'vpn': return G2([row({t:'Home',s:'WireGuard · '+(s.vpnhome?'connected · handshake 12 s ago':'off'),sw:'vpnhome'}),row({t:'Home details',chev:1,act:'stsub',data:'data-k="wg"'}),row({t:'Work',s:'OpenVPN · not connected',chev:1}),row({t:'Tor',s:'Send chosen apps through Tor',sw:'tor'}),row({t:'Add a VPN, or import a .conf, .ovpn or QR code',chev:1})])+G2([row({t:'Always-on VPN',sw:'vpnalways'}),row({t:'Kill switch: block connections without the VPN',sw:'vpnblock'}),row({t:'Split tunnelling',v:'2 apps skip the VPN',chev:1}),row({t:'DNS only through the VPN',sw:'vpndns'}),row({t:'Supported',v:'WireGuard, OpenVPN, IPsec, Tailscale, Tor'})]);
    case 'net': return G2([row({t:'Firewall',s:'nftables · blocks incoming, allows outgoing',sw:'fw'}),row({t:'Firewall rules',v:'7',chev:1,act:'stsub',data:'data-k="fwrules"'}),row({t:'Listening ports',v:s.ssh?'4':'3',chev:1,act:'stsub',data:'data-k="sockets"'}),row({t:'Internet access per app',s:'Block any app from Wi-Fi, mobile data or VPN',chev:1}),row({t:'Local network access for apps',chev:1})])
      +H('Interfaces')+`<div class="grp">${[['wlan0','Wi-Fi · 192.168.1.42','Up'],['rmnet_data0','Mobile · 10.64.12.9','Up'],['wg0','VPN · 10.8.0.2',s.vpnhome?'Up':'Down'],['usb0','USB tethering','Down'],['lo','Loopback · 127.0.0.1','Up']].map(x=>row({t:x[0],s:x[1],v:x[2]})).join('')}</div>`
      +H('Names and DNS')+KV([['Hostname','alex-pixel7',1],['DNS',s.dns==='private'?'Private DNS (TLS)':'From the network · DNSSEC checked'],['Local names','mDNS on (.local)'],['Hosts file','/etc/hosts · 3 entries',1]])
      +H('Advanced')+G2([row({t:'Bridges, bonds and VLANs',chev:1}),row({t:'Routing table',chev:1}),row({t:'IPv6 privacy addresses',sw:'ip6priv'}),row({t:'Connection log',chev:1}),row({t:'Open the Admin console',chev:1,act:'open',data:'data-app="admin"'})]);
    case 'notif': return G2([row({t:'App notifications',chev:1}),row({t:'Notification history',chev:1}),row({t:'Live updates in the status bar',sw:'livebar'}),row({t:'Hide sensitive content on the lock screen',sw:'locksens'}),row({t:'Bubbles for chats',v:'On',chev:1}),row({t:'Flash the screen for notifications',v:'Off',chev:1})]);
    case 'focus': return G2([row({t:'Do not disturb',sw:'dnd'}),row({t:'Schedules',v:'Sleep, Work',chev:1}),row({t:'Bedtime mode (grey screen, quiet)',sw:'winddown'}),row({t:'People and apps that can break through',chev:1}),row({t:'Repeat callers',v:'Allowed'})]);
    case 'sound': return G2([row({t:'Ringtone',v:'Ripple',chev:1}),row({t:'Per-app volume',chev:1}),row({t:'Output device',v:'Buds Pro',chev:1}),row({t:'Mono audio',sw:'monoaudio'}),row({t:'Keyboard vibration',v:'Light',chev:1}),row({t:'Equalizer',chev:1})]);
    case 'display': return H('Resolution')+SG('res',[['native','Native'],['720','1280 × 720'],['1080','1920 × 1080'],['1440','2560 × 1440']])+H('Scale')+SG('scale',[['75','75%'],['100','100%'],['125','125%'],['150','150%'],['200','200%']])
      +H('Appearance')+`<div class="grp"><div class="segc"><button class="${S.theme==='light'?'on':''}" data-act="theme" data-v="light">Light</button><button class="${S.theme==='dark'?'on':''}" data-act="theme" data-v="dark">Dark</button></div></div>`
      +H('Night light')+G2([row({t:'Night light',sw:'night'})])+SG('nightsched',[['off','Manual'],['sunset','Sunset to sunrise'],['custom','Custom hours']])+SG('nightwarm',[['low','Slightly warm'],['med','Warm'],['high','Very warm']])
      +H('Text size')+`<div class="grp"><div class="segc"><button class="${S.text===1?'on':''}" data-act="text" data-v="1">Default</button><button class="${S.text===2?'on':''}" data-act="text" data-v="2">200%</button></div></div>`
      +G2([row({t:'Smooth display (90 Hz)',sw:'hz'}),row({t:'Adaptive brightness',sw:'autobright'}),row({t:'Screen timeout',v:'1 minute',chev:1}),row({t:'External and wireless displays',v:'None connected',chev:1})]);
    case 'style': return H('Accent colour')+`<div class="grp swatches">${['#0a84ff','#14b8a6','#22c55e','#f59e0b','#ef4444','#ec4899','#8b5cf6','#64748b'].map(c=>`<button class="swt-c ${s.accent===c?'on':''}" style="background:${c}" data-act="setv" data-k="accent" data-v="${c}" aria-label="Accent ${c}"></button>`).join('')}</div>`
      +H('Icon shape')+SG('shape',[['squircle','Rounded'],['round','Soft square'],['circle','Circle'],['drop','Drop']])+G2([row({t:'Themed icons (follow the accent)',v:'Off',chev:1}),row({t:'Wallpaper',v:'Tide',chev:1}),row({t:'Dark mode dims the wallpaper',v:'On'})]);
    case 'multi': return H('Layout')+SG('layout',[['auto','Automatic'],['phone','Phone'],['tablet','Tablet'],['desktop','Desktop']])+`<p class="note">Automatic picks phone, tablet or desktop from the screen size and whether a keyboard and mouse are connected. Choose one to make any device look like any other.</p>`
      
      +G2([row({t:'PC mode',s:'A full desktop at 1920 × 1080 for a keyboard and mouse. Also in the controls panel.',sw:'pcmode'}),row({t:'Desktop layout when a keyboard and mouse are connected',sw:'deskauto'}),row({t:'Switch to windows when a keyboard and mouse connect',sw:'kmwin'}),`<div class="row"><span class="t">Windows on this phone or tablet<small class="sub">Apps open as windows over the Home Screen. Also in the controls panel.</small></span><button class="sw ${S.tmode==='stage'&&form()!=='desktop'?'on':''}" data-act="pwin" role="switch" aria-checked="${S.tmode==='stage'}" aria-label="Windows on this phone or tablet"></button></div>`,row({t:'Window snapping',s:'Drag a window to an edge. On phones and tablets windows stay on screen.',sw:'snapon'})])
      +H('Window buttons')+SG('wbside',[['right','Right'],['left','Left']])+H('Virtual desktops')+SG('wsnum',[['1','1'],['2','2'],['3','3'],['4','4']])
      +H('Phone navigation')+SG('nav',[['gestures','Gestures'],['buttons','Three buttons']])+H('Back gesture sensitivity')+SG('backsens',[['low','Low'],['med','Medium'],['high','High']])+`<p class="note">Swipe in from the left or right edge to go back. Swipe up from the bottom to go home; swipe up and hold for recent apps.</p>`;
    case 'lock': return H('Lock screen')+G2([row({t:'Lock screen widgets',sw:'lockwid'}),row({t:'Always-on display',sw:'aod'}),row({t:'Lock screen shortcuts (torch, camera)',sw:'lockshortcuts'})])+H('Look')+G2([row({t:'Clock style',v:'Bold',chev:1}),row({t:'Wallpaper',v:'Same as Home Screen',chev:1}),row({t:'Notifications',v:'Count',chev:1})])+H('Unlocking')+G2([row({t:'Fingerprint, PIN and password',chev:1,act:'stsel',data:'data-k="pass"'}),row({t:'Unlock with a trusted watch or earbuds',chev:1})]);
    case 'home': return czMain('set');
    case 'compat': return G2([row({t:'Force every app to fit',s:'Resize or scale apps that were not made for this screen',sw:'compat'})])
      +H('Default for apps that do not fit')+SG('cmode',[['fit','Force fit'],['window','Phone window'],['canvas','Desktop canvas'],['stretch','Stretch']])
      +`<p class="note">${{fit:'Force fit tells the app the screen is its size and reflows it. Apps that refuse are scaled down instead.',window:'Phone window runs the app at the size it was made for, in a window you can move and zoom.',canvas:'Desktop canvas runs the app on a virtual 1280 × 800 screen, scaled to fit. Pinch to zoom and drag to pan.',stretch:'Stretch fills the screen, even when that distorts the app.'}[s.cmode]}</p>`
      +H('Android apps')+G2([row({t:'Make all Android apps resizable',sw:'cresize'}),row({t:'Ignore minimum window sizes',sw:'cminsize'}),row({t:'Apps that only work in portrait',v:'Letterbox',chev:1})])
      +H('Linux and Windows desktop apps')+SG('cxscale',[['fractional','Fractional scaling'],['integer','Sharp (integer) scaling']])
      +G2([row({t:'Ask GTK and Qt apps for their mobile layout',sw:'chints'}),row({t:'Mouse cursor for desktop apps on touch',sw:'cvcursor'}),row({t:'Press and hold to right-click',sw:'clong'}),row({t:'Show the keyboard for any text field',sw:'cosk'})])
      +H('Per-app overrides')+G2(['writer','arcade','oldgame','chatter'].map(id=>row({t:A[id].n,sq:[A[id].g,A[id].c[1]],v:MODEN[(S.aps[id]||{}).mode||'auto'],chev:1,act:'ainfo',data:`data-app="${id}"`})),'Press and hold any app, then App info, to override it.');
    case 'games': return G2([row({t:'Game mode',s:'Performance profile and no banners while a game is open',sw:'gmode'}),row({t:'Touch controls when no controller is connected',sw:'gcauto'}),row({t:'Hide touch controls when a controller connects',sw:'gchide'}),row({t:'Vibrate on press',sw:'gchap'})])
      +H('Default opacity')+SG('gcop',[['0.3','30%'],['0.6','60%'],['0.9','90%']])
      +H('Your games')+G2(Object.keys(A).filter(id=>A[id].game).map(id=>row({t:A[id].n,sq:[A[id].g,A[id].c[1]],s:SRC[A[id].src],v:(PRESETS[gcOf(id).preset]||{n:'Custom'}).n,chev:1,act:'gedit',data:`data-app="${id}"`})))
      +G2([row({t:'Import a layout (.fcontrols)',chev:1}),row({t:'Controllers',v:'None connected',chev:1}),row({t:'Show frame rate',sw:'fps'})],'Layouts are saved per game. A control can send a key, a mouse click, a gamepad button or a joystick.');
    case 'keyboard': return H('Shortcuts')+G2([['Open launcher','Super'],['Search','Ctrl Space'],['Switch windows','Alt Tab'],['Overview and desktops','Super Tab'],['Snap left or right','Super ← →'],['Next desktop','Ctrl Super →'],['Clipboard history','Super V'],['Screenshot','Print Screen'],['Terminal','Ctrl Alt T'],['Lock','Super L']].map(([a,b])=>row({t:a,v:b})),'Every shortcut can be changed.')+G2([row({t:'Layouts',v:'English (US)',chev:1}),row({t:'Key repeat',v:'Fast',chev:1}),row({t:'On-screen keyboard',v:'When no keyboard is connected',chev:1}),row({t:'Emoji picker',v:'Super .'})]);
    case 'mouse': return G2([row({t:'Natural scrolling',sw:'natscroll'}),row({t:'Tap to click',sw:'tapclick'}),row({t:'Pointer speed',v:'Medium',chev:1}),row({t:'Hot corners',v:'Top left: Overview',chev:1}),row({t:'Three-finger gestures',v:'Switch desktops',chev:1}),row({t:'Pen palm rejection',sw:'palm'}),row({t:'Game controllers',v:'None connected',chev:1})]);
    case 'access': return G2([row({t:'Screen reader',sw:'reader'}),row({t:'Magnifier',sw:'magnify'}),row({t:'Live captions',sw:'captions'}),row({t:'Colour filters',sw:'colorfilter'}),row({t:'Bold text',sw:'bold'}),row({t:'Reduce motion',sw:'reducemotion'}),row({t:'Switch access and eye tracking',chev:1}),row({t:'Sound notifications (doorbell, alarms)',chev:1}),row({t:'Hearing aids',chev:1})]);
    case 'android': return `<p class="note" style="margin:0 0 1em;padding:0">Android apps run in a container beside FluidOS apps. They get normal icons, windows, notifications and sharing.</p>`+
      H('Google services')+SG('gms',[['play','Google Play'],['microg','microG'],['none','None']])+
      `<p class="note">${s.gms==='play'?'Google Play is included. You can switch to microG or remove Google at any time; your apps and data stay.':s.gms==='microg'?'microG gives push notifications and maps to most apps without Google’s own services.':'No Google services. Apps from F-Droid and the Store still work; some apps that need Google will not.'}</p>`+
      H('Container')+G2([row({t:'Status',v:'Running · Android 13'}),row({t:'Pause when no Android app is open',sw:'freeze'}),row({t:'Memory limit',v:'3 GB',chev:1}),row({t:'Android version',v:'13 (LineageOS 20)',chev:1}),row({t:'Reset the Android container',chev:1})],'Pausing saves battery; an Android app starts again in about a second.')+
      H('Feels like FluidOS')+G2([row({t:'Show Android apps on the Home Screen',sw:'alaunch'}),row({t:'Android notifications in FluidOS',sw:'anotif'}),row({t:'Share Documents, Downloads, Pictures and Music',sw:'ashare'}),row({t:'Shared clipboard',sw:'aclip'}),row({t:'Location from FluidOS',sw:'aloc'})],
      'Some banking and tap-to-pay apps check for a certified Android phone and may not run here.');
    case 'sources': return G2([row({t:'Native apps (Debian)',sw:'sdeb'}),row({t:'Flatpak (Flathub)',sw:'sflat'}),row({t:'Android apps',sw:'sand'}),row({t:'Web apps',sw:'sweb'}),row({t:'x86 apps on ARM (FEX)',sw:'sfex'}),row({t:'Windows apps (Wine)',sw:'swine'}),row({t:'Other Linux distros (Distrobox)',sw:'sbox'}),row({t:'Add a repository or remote',chev:1})],'The Store searches every source you turn on and prefers native, then Flatpak, then Android, then web.');
    case 'defaults': return G2([['Browser','Browser'],['Email','Mail'],['Messages','Messages'],['Photos','Gallery'],['Music','Music'],['Maps','Maps'],['Text editor','Writer'],['Terminal','Terminal']].map(([a,b])=>row({t:a,v:b,chev:1})))+G2([row({t:'Open links in Android apps when available',v:'Ask',chev:1}),row({t:'File types',chev:1})]);
    case 'perms': return G2([['Camera','6 apps'],['Microphone','4 apps'],['Location','5 apps'],['Files and media','9 apps'],['Contacts','3 apps'],['Background running','7 apps'],['Install other apps','Store only']].map(([a,b])=>row({t:a,v:b,chev:1})),'Linux, Flatpak and Android apps are listed together.');
    case 'battery': return G2([row({t:'Battery saver',sw:'saver'}),row({t:'Adaptive power',sw:'adaptive'}),row({t:'Battery level',v:'82% · about 19 h left'}),row({t:'Battery health',v:'94%'})])+H('Performance')+SG('perf',[['saver','Power saver'],['balanced','Balanced'],['performance','Performance']])
      +G2([row({t:'Protect battery (stop at 80%)',sw:'chlimit'}),row({t:'CPU governor',v:s.perf==='performance'?'performance':s.perf==='saver'?'powersave':'schedutil'}),row({t:'Usage by app',chev:1})])+H('Suspend after')+SG('suspend',[['1','1 min'],['5','5 min'],['15','15 min'],['never','Never']]);
    case 'storage': return `<div class="grp" style="padding:.9em"><b>41 GB of 128 GB used</b><div class="bar"><i style="width:14%;background:#0a84ff"></i><i style="width:5%;background:#34c759"></i><i style="width:3%;background:#ff9500"></i><i style="width:10%;background:#8e8e93"></i></div><small class="sub">Apps 18 GB · Android container 6.2 GB · Flatpak 3.1 GB · System 13 GB</small></div>`
      +G2([row({t:'System snapshots before updates',sw:'snapshots'}),row({t:'Snapshots',v:'3',chev:1}),row({t:'Disks and partitions',chev:1}),row({t:'USB drives',v:'None'}),row({t:'Network shares (SMB, NFS, WebDAV)',chev:1}),row({t:'Free up space',chev:1})]);
    case 'devices': return G2([row({t:'USB mode',v:'File transfer',chev:1}),row({t:'Use as a webcam',chev:1}),row({t:'Printers',v:'1',chev:1}),row({t:'Nearby sharing',v:'Contacts only',chev:1}),row({t:'Continue on your other devices',v:'On',chev:1}),row({t:'Phone link with your PC',chev:1})]);
    case 'privacy': return G2([row({t:'Camera access',sw:'camsw'}),row({t:'Microphone access',sw:'micsw'}),row({t:'Location',sw:'locsw'}),row({t:'Privacy dashboard (last 24 hours)',chev:1}),row({t:'Clipboard access alerts',v:'On'}),row({t:'Usage and diagnostics',v:'Off'})],'An indicator shows in the status bar whenever an app uses the camera, microphone or location.');
    case 'security': return H('Encryption at rest')+G2([row({t:'Encrypt everything at rest',s:s.encrest?'On · hybrid post-quantum':'Off · anyone who takes the phone apart can read it',sw:'encrest'})])+(s.encrest?KV([['Disk','LUKS2 · AES-256-XTS'],['Per-file keys','XChaCha20-Poly1305 (fscrypt v2)'],['Key wrapping','ML-KEM-1024 + X25519 hybrid'],['Updates signed with','ML-DSA-87 + Ed25519'],['Keys stored in','Titan M2 security chip'],['Locked again','When the screen locks']],'On by default. Post-quantum key wrapping means data copied today can’t be decrypted later by a quantum computer. Turning it off decrypts everything, takes about 20 minutes and needs your password.'):'<p class="warnb">Encryption is off. Turn it back on to protect your data if the phone is lost.</p>')
      +H('Protection')+G2([row({t:'Theft protection',sw:'theft'}),row({t:'Find my device',sw:'findmy'}),row({t:'Lockdown mode',s:'Turns off fingerprint and lock screen notifications until you enter your PIN',sw:'lockdown'}),row({t:'Block USB data when locked',sw:'usbblock'}),row({t:'Auto-reboot after 18 h locked',s:'Puts the keys back in the security chip',sw:'autoreboot'}),row({t:'Verified boot',v:'FluidOS key · locked'}),row({t:'App sandboxing',v:'Flatpak, bubblewrap, AppArmor'})])
      +H('Tools')+G2([row({t:'Security Center',s:'Checkup, network scanner, packet capture, pentest toolkit',chev:1,act:'open',data:'data-app="seccenter"'}),row({t:'Security log',chev:1})]);
    case 'pass': return H('Unlock with')+`<div class="grp"><div class="segc"><button class="on">PIN</button><button>Password</button></div></div>`+H('Fingerprints')+G2([row({t:'Right thumb',chev:1}),row({t:'Left index',chev:1}),row({t:'Add fingerprint',chev:1})])+H('Use fingerprint for')+G2([row({t:'Unlocking',sw:'fpunlock'}),row({t:'Administrator prompts (sudo)',sw:'fpsudo'}),row({t:'Signing in to apps',sw:'fpapps'})])
      +G2([row({t:'Change PIN or password',chev:1}),row({t:'Erase data after 10 wrong tries',sw:'wipe'})],'PIN: 4 to 12 digits. Password: 12 to 64 characters. Wrong tries add a growing delay.')
      +H('Duress PIN')+G2([row({t:'Duress PIN',s:'A second PIN to use if someone forces you to unlock',sw:'duress'}),row({t:'When it is entered',v:{wipe:'Erase the encryption keys',decoy:'Open the decoy Home Screen',sos:'Unlock and silently send SOS',lock:'Lock down'}[s.duressact],chev:1,act:'cyc2',data:'data-k="duressact"'}),row({t:'Change duress PIN',chev:1})],'To whoever is watching it looks like a normal unlock or a wrong PIN. In this mockup the duress PIN is 9999.')
      +H('Decoy Home Screen')+G2([row({t:'Decoy Home Screen',s:'A different PIN opens a separate profile with its own harmless apps, photos and messages',sw:'decoy'}),row({t:'Choose what the decoy shows',v:'8 apps',chev:1}),row({t:'Decoy PIN',chev:1}),row({t:'Hide that a decoy exists',s:'Nothing in the decoy reveals it',sw:'decoyhide'})],'Your real data uses a different key, so the decoy can’t reach it. In this mockup, 1111 opens the decoy.');
    case 'users': return G2([row({t:'Alex Rivera',s:'Administrator · this device',chev:1}),row({t:'Add user',chev:1}),row({t:'Guest mode',sw:'guest'}),row({t:'Sign in automatically',sw:'autologin'}),row({t:'Online accounts',v:'2',chev:1})]);
    case 'safety': return G2([row({t:'Emergency alerts',sw:'cb'}),row({t:'Extreme threats',sw:'cbextreme'}),row({t:'Missing-person alerts',sw:'cbamber'}),row({t:'Emergency SOS (press power 5 times)',v:'On',chev:1}),row({t:'Medical information',chev:1}),row({t:'Call screening for unknown numbers',sw:'callscreen'}),row({t:'Spam and scam call protection',sw:'spam'})]);
    case 'wellbeing': return G2([row({t:'Screen time today',v:'2 h 14 min'}),row({t:'App limits',chev:1}),row({t:'Bedtime mode',sw:'winddown'}),row({t:'Parental controls',sw:'parental'})]);
    case 'dev': return `<p class="note" style="margin:0 0 1em;padding:0">FluidOS is Linux, so you already own the whole system. These switches decide how much of it is open.</p>`+G2([row({t:'Admin console',s:'Processes, services, logs, users, disks, packages',chev:1,act:'open',data:'data-app="admin"'}),row({t:'Security Center',chev:1,act:'open',data:'data-app="seccenter"'}),row({t:'Flows and modules',s:'Automate anything and add pieces to the OS',chev:1,act:'open',data:'data-app="flows"'}),row({t:'Bridges',chev:1,act:'stsel',data:'data-k="bridges"'})])
      +H('System')+G2([row({t:'CPU governor',v:'schedutil',chev:1}),row({t:'zram swap',v:'4 GB · zstd',chev:1}),row({t:'Kernel command line',chev:1}),row({t:'sysctl editor',chev:1}),row({t:'Boot slot',v:'A (B is the fallback)',chev:1}),row({t:'Package managers',v:'apt, Flatpak, Nix (optional)',chev:1}),row({t:'Mount /usr read-write until reboot',chev:1})])
      +H('Root and system')+G2([row({t:'Administrator access (sudo)',sw:'sudo'}),row({t:'Writable system (turn off read-only /usr)',sw:'rw'}),row({t:'Root for Android apps',sw:'root'})],
      'Root for Android apps adds su inside the Android container. Some banking, DRM and game apps refuse to run while it is on. A writable system stops automatic rollback from protecting you.')
      +H('Access')+G2([row({t:'SSH server',s:s.ssh?'ssh alex@192.168.1.42':'',sw:'ssh'}),row({t:'Android debugging over the network (ADB)',sw:'adb'}),row({t:'Open a shell in the Android container',chev:1}),row({t:'Kernel and system logs',chev:1})])
      +H('Graphics')+G2([row({t:'Show frame rate and GPU load',sw:'fps'})])+H('Animation speed')+SG('animspd',[['0','Off'],['0.5','0.5×'],['1','1×'],['1.5','1.5×']])
      +G2([row({t:'Boot slot',v:'A (B is the fallback)'}),row({t:'Bootloader',v:'Unlocked'})]);
    case 'update': return G2([row({t:'FluidOS 0.1.0',v:'Up to date'}),row({t:'Last checked',v:'Today, 9:41'})])+`<div style="display:flex;gap:.6em;margin:-.4em 0 1.2em"><button class="pbtn" data-act="toast" data-msg="No update available. You are on the latest Stable release.">Check for updates</button></div>`+
      H('Automatic updates')+SG('auto',[['notify','Notify me'],['download','Download, then ask'],['off','Manual']])+H('Channel')+SG('chan',[['stable','Stable'],['beta','Beta']])+
      G2([row({t:'Verification',v:'Matches the official FluidOS key'}),row({t:'Roll back to the previous version',chev:1})],'Updates install to the other system slot. If the device does not start after an update, it goes back to the previous version by itself.');
    case 'about': return G2([row({t:'Name',v:esc(FNI.name)}),row({t:'Model',v:esc(FNI.model)}),row({t:'Processor',v:esc(FNI.cpu)}),row({t:'Memory',v:esc(FNI.mem)}),row({t:'Graphics',v:esc(FNI.gpu)}),row({t:'FluidOS',v:'0.3 preview'+(FNI.build?' · build '+esc(FNI.build):'')+' · '+esc(FNI.os)}),row({t:'Kernel',v:esc(FNI.kernel)}),row({t:'Android container',v:esc(FNI.android)}),row({t:'Copy diagnostics (no personal data)',chev:1})]);
    case 'bridges': return bridgesBody();
    case 'appstyle': return appStyleBody();
    default: { if (NETSUB[k]) return NETSUB[k](); if (k.startsWith('hs_') && CZ[k.slice(3)]) return czPrev(k.slice(3)) + CZ[k.slice(3)](); const r = stFind(k); return G2([row({t:(r?r[1]:'')+' options',v:'In a later mockup'})]); }
  }
};
const stList = () => { const q = S.st.q.trim().toLowerCase(), sel = S.st.sel;
  return STS.map(gr=>gr.filter(r=>!q||r[1].toLowerCase().includes(q))).filter(gr=>gr.length).map(gr=>`<div class="grp">${gr.map(r=>row({t:r[1],v:r[4]?r[4]():'',sq:[r[2],r[3]],chev:1,act:'stsel',data:`data-k="${r[0]}"`,sel:sel===r[0]})).join('')}</div>`).join('') || '<p class="note">No settings match.</p>'; };
const appSettings = () => {
  const sel = S.st.sel, sub = S.st.sub, show = sub || sel || 'display';
  const title = sub ? SUBS[sub][1] : (stFind(show)||[0,''])[1];
  const back = sub ? `<button class="backb" data-act="stsub" data-k="">${ic('back')} ${stFind(SUBS[sub][0])[1]}</button>` : `<button class="backb nar" data-act="stsel" data-k="">${ic('back')} Settings</button>`;
  return `<div class="app settings ${sel?'has-d':''}"><nav class="side" data-keep="st-side"><h1 class="lt">Settings</h1>
    <label class="sfield">${ic('search')}<input id="stq" placeholder="Search settings" value="${esc(S.st.q)}" autocomplete="off"></label>
    <div class="grp"><button class="row acct" data-act="stsel" data-k="users"><span class="av" style="background:linear-gradient(135deg,#5ac8fa,#5e5ce6)">AR</span><span class="t"><b>Alex Rivera</b><br><span class="v">Administrator · FluidOS account optional</span></span><span class="chev">${ic('chev')}</span></button></div>
    <div id="stlist">${stList()}</div></nav>
    <section class="det" data-keep="st-det"><div>${back}<h2>${title}</h2>${detail(show)}</div></section></div>`;
};

/* ---------- files: list first ---------- */
const FILES = {
  Home:[['Documents','folder','#5cb8ff','#1f6fe0','12 items','Folder','Yesterday'],['Downloads','folder','#5cb8ff','#1f6fe0','3 items','Folder','Today'],['Pictures','folder','#5cb8ff','#1f6fe0','6 items','Folder','Today'],['Music','folder','#5cb8ff','#1f6fe0','1 item','Folder','Mon'],['Android shared','folder','#34c759','#1ea94a','2 items','Folder','Today'],['todo.txt','doc','#8e8e93','#5f6776','1 KB','Text','Today']],
  Recents:[['Trip photo.jpg','img','#ff9a6b','#ff5e7a','2.4 MB','JPEG image','Today 9:12'],['Budget 2027.ods','card','#5fd18b','#259a5c','48 KB','Spreadsheet','Yesterday'],['Chapter 3.odt','doc','#6aa8ff','#2b59d9','212 KB','Document','Mon']],
  Documents:[['Budget 2027.ods','card','#5fd18b','#259a5c','48 KB','Spreadsheet','Yesterday'],['Chapter 3.odt','doc','#6aa8ff','#2b59d9','212 KB','Document','Mon'],['Lease.pdf','doc','#ff7a6b','#d63a3a','1.1 MB','PDF','Dec 2'],['Notes export.md','notes','#ffd65a','#e8a300','8 KB','Markdown','Nov 28']],
  Downloads:[['Boarding pass.pdf','doc','#ff7a6b','#d63a3a','320 KB','PDF','Today 8:03'],['Mix tape.mp3','note','#ff6b81','#f2295b','7.9 MB','Audio','Today 8:01'],['Wallpaper.png','img','#5ac8fa','#5e5ce6','3.2 MB','PNG image','Today 7:55']],
  Pictures:[['Trip photo.jpg','img','#ff9a6b','#ff5e7a','2.4 MB','JPEG image','Today 9:12'],['Ridge sunset.jpg','img','#ffb14a','#e8453c','3.1 MB','JPEG image','Sat'],['Lake.jpg','img','#4fd1ff','#1e7bf2','2.8 MB','JPEG image','Sat'],['Forest.jpg','img','#7be495','#2e9c4f','2.2 MB','JPEG image','Sat'],['Market.jpg','img','#c18bff','#ff5e9c','1.9 MB','JPEG image','Fri'],['Snow day.jpg','img','#cfe7ff','#7aa7e6','2.0 MB','JPEG image','Dec 1']],
  Music:[['Mix tape.mp3','note','#ff6b81','#f2295b','7.9 MB','Audio','Today']],
  'Android shared':[['Screenshot_Chatter.png','img','#a07bff','#6a3df0','640 KB','PNG image','Today'],['Recipe card.pdf','pot','#ff8a65','#e8453c','180 KB','PDF','Sun']],
  Trash:[]
};
const PLACES = [['Home','home','#0a84ff'],['Recents','clock','#8e8e93'],['Documents','doc','#0a84ff'],['Downloads','xfer','#0a84ff'],['Pictures','img','#0a84ff'],['Music','note','#0a84ff'],['Android shared','droid','#34c759'],['Trash','trash','#8e8e93']];
const SYSD = (n, items, kind='Folder') => [n,'folder','#a1a1aa','#6b7280',items,kind,'Nov 3'];
const SYSF = (n, size, kind='Text', g='doc') => [n,g,'#8e8e93','#5f6776',size,kind,'Nov 3'];
Object.assign(FILES, {
  '/':[SYSD('bin','→ usr/bin'),SYSD('boot','6 items'),SYSD('etc','214 items'),SYSD('home','1 item'),SYSD('opt','3 items'),SYSD('usr','9 items'),SYSD('var','12 items'),SYSD('tmp','4 items'),['android','droid','#34c759','#1ea94a','Android container','Folder','Today']],
  '/etc':[SYSD('NetworkManager','5 items'),SYSD('systemd','31 items'),SYSF('fstab','1 KB'),SYSF('hostname','1 KB'),SYSF('hosts','1 KB'),SYSF('os-release','1 KB'),SYSF('sudoers','2 KB')],
  '/home':[['alex','home','#5cb8ff','#1f6fe0','7 items','Folder','Today']],
  '/usr':[SYSD('bin','1,912 items'),SYSD('lib','3,407 items'),SYSD('share','288 items'),SYSD('local','4 items')],
  '/var':[SYSD('log','46 items'),SYSD('lib','38 items'),SYSD('cache','12 items')],
  '/opt':[SYSD('fluid-webapps','4 items'),SYSD('fex','12 items'),SYSD('wine-games','3 items')],
  '/boot':[SYSF('vmlinuz-6.1-halium','14 MB','Kernel','code'),SYSF('initrd.img','38 MB','Archive','box')],
  '/tmp':[SYSF('.X11-unix','0 KB','Socket','code')],
  '/android':[SYSD('data','Android app data'),SYSD('system','read only'),SYSD('sdcard','→ Android shared')]
});
FILES.Downloads.push(['Photos backup.zip','box','#c7a26b','#8b6b3a','48 MB','ZIP archive','Today 7:40']);
const HID = {Home:[['.config','folder','#a1a1aa','#6b7280','34 items','Folder','Today'],['.local','folder','#a1a1aa','#6b7280','6 items','Folder','Today'],['.bashrc','doc','#8e8e93','#5f6776','4 KB','Text','Nov 3']]};
const LOCPATH = {Home:'/home/alex',Documents:'/home/alex/Documents',Downloads:'/home/alex/Downloads',Pictures:'/home/alex/Pictures',Music:'/home/alex/Music','Android shared':'/home/alex/Android shared'};
const PATHLOC = Object.fromEntries(Object.entries(LOCPATH).map(([k,v])=>[v,k]));
const pathOf = L => LOCPATH[L] || (L.startsWith('/') ? L : L);
const locOfPath = p => PATHLOC[p] || (FILES[p] ? p : p==='/home/alex' ? 'Home' : p);
const childLoc = (L, name) => { const p = pathOf(L); if (!p.startsWith('/')) return name; const c = (p==='/'?'':p) + '/' + name; return locOfPath(c==='/android/sdcard'?'/home/alex/Android shared':c); };
const isSys = L => L.startsWith('/') && !L.startsWith('/home');
const TEXTS = {'todo.txt':'- renew bike lock\n- call Leo about Saturday\n- back up photos', hostname:'alex-pixel7', hosts:'127.0.0.1 localhost\n127.0.1.1 alex-pixel7', fstab:'# <file system> <mount point> <type> <options>\n/dev/mapper/root / ext4 defaults 0 1', 'os-release':'NAME="FluidOS"\nVERSION="0.1.0"\nID=fluidos\nID_LIKE=debian', '.bashrc':'export EDITOR=nano\nalias ll="ls -la"', 'Notes export.md':'# Notes\nIdeas for the weekend', sudoers:'%sudo ALL=(ALL:ALL) ALL'};
const isText = x => /Text|Markdown/.test(x[5]) || TEXTS[x[0]] !== undefined;
const isArc = x => /archive|ZIP/i.test(x[5]) || /\.(zip|tar\.gz|7z)$/.test(x[0]);
const appFiles = () => {
  const L = S.fs.loc, base = FILES[L] || [], list = base.concat(S.fs.hidden && HID[L] ? HID[L] : []), f = S.fs.f && list.find(x=>x[0]===S.fs.f);
  const th = (x, cls='fi') => `<span class="${cls}" style="background:linear-gradient(150deg,${x[2]},${x[3]})">${ic(x[1])}</span>`;
  const isDir = x => x[5]==='Folder';
  const ro = isSys(L) && !S.fs.admin;
  const nm = x => S.fs.ren===x[0] ? `<input id="fren" class="tin" value="${esc(x[0])}" autocomplete="off">` : esc(x[0]);
  const act = x => isDir(x) ? `data-act="loc" data-v="${esc(childLoc(L, x[0]))}"` : `data-act="file" data-v="${esc(x[0])}"`;
  const items = S.fs.edit && f
    ? `<div class="fedit"><div class="fet"><b>${esc(f[0])}</b><small>${esc(pathOf(L))}${ro?' · read only':''}</small><span style="flex:1"></span><button class="pbtn ghost" data-act="fop" data-v="close">Close</button><button class="pbtn" data-act="fop" data-v="save" ${ro?'disabled':''}>Save</button></div><textarea id="fedit" spellcheck="false" ${ro?'readonly':''}>${esc(S.fs.txt[f[0]] ?? TEXTS[f[0]] ?? '')}</textarea></div>`
    : S.fs.view==='list'
    ? `<div class="flist"><div class="fhead"><span>Name</span><span class="c2">Size</span><span class="c3">Kind</span><span class="c4">Modified</span></div>${list.map(x=>`<${S.fs.ren===x[0]?'div':'button'} class="frow ${f&&f[0]===x[0]?'on':''}" ${S.fs.ren===x[0]?'':act(x)}>${th(x)}<span class="fn">${nm(x)}<small>${x[4]} · ${x[6]}</small></span><span class="c2">${x[4]}</span><span class="c3">${x[5]}</span><span class="c4">${x[6]}</span></${S.fs.ren===x[0]?'div':'button'}>`).join('')||'<p class="note" style="padding:1em;margin:0">Empty</p>'}</div>`
    : `<div class="fgrid">${list.map(x=>`<button class="fl ${f&&f[0]===x[0]?'on':''}" ${act(x)}>${th(x,'thumb')}<span>${esc(x[0])}</span></button>`).join('')}</div>`;
  const p = pathOf(L), segs = p.startsWith('/') ? p.split('/').filter(Boolean) : [p];
  const crumb = p.startsWith('/') ? `<button data-act="loc" data-v="/">/</button>${segs.map((sg,i)=>{ const pp = '/' + segs.slice(0,i+1).join('/'); return `<span class="cs">›</span><button data-act="loc" data-v="${esc(locOfPath(pp))}">${esc(sg)}</button>`; }).join('')}` : `<b>${esc(p)}</b>`;
  const ops = f ? [['copy','Copy','clip'],['cut','Move','xfer'],['rename','Rename','pen'],isArc(f)?['extract','Extract','box']:['zip','Compress','box'],...(isText(f)?[['edit','Edit','notes']]:[]),['props','Info','info'],['del','Delete','trash']] : [];
  const opbar = f && !S.fs.edit ? `<div class="fops">${ops.map(([v,l,g])=>`<button data-act="fop" data-v="${v}" ${ro&&['cut','rename','del','zip','extract'].includes(v)?'disabled':''}>${ic(g)}<span>${l}</span></button>`).join('')}<button data-act="share" data-v="${esc(f[0])}">${ic('share')}<span>Share</span></button></div>` : '';
  return `<div class="app files ${f&&!S.fs.edit?'has-f':''}">
    <nav class="locs"><div class="hdr">Places</div>${PLACES.map(([k,g,c])=>row({t:k,sel:k===L,act:'loc',data:`data-v="${k}"`,sq:[g,c]})).join('')}<div class="hdr" style="margin-top:.8em">This device</div>${row({t:'Computer (/)',sel:isSys(L)||L==='/'||L==='/home',sq:['disk','#8e8e93'],act:'loc',data:'data-v="/"'})}${row({t:'Android container',sq:['droid','#34c759'],act:'loc',data:'data-v="/android"'})}</nav>
    <div class="main"><div class="ftool"><button data-act="fback" aria-label="Back" ${S.fs.hist.length?'':'disabled'}>${ic('back')}</button><span class="crumb">${crumb}</span><span class="sp"></span>${S.fs.clip?`<button class="paste" data-act="fop" data-v="paste" ${ro?'disabled':''} title="Paste ${esc(S.fs.clip.item[0])}">${ic('clip')}<span>Paste</span></button>`:''}<button data-act="fop" data-v="hidden" class="${S.fs.hidden?'on':''}" aria-label="Show hidden files" title="Show hidden files">${ic('half')}</button><button data-act="fview" aria-label="Switch view">${ic(S.fs.view==='list'?'grid':'list')}</button><button data-act="fop" data-v="term" aria-label="Open terminal here" title="Open terminal here">${ic('term')}</button><button data-act="fop" data-v="newdir" aria-label="New folder" ${ro?'disabled':''}>${ic('plus')}</button></div>
      ${isSys(L)?`<div class="fro ${S.fs.admin?'on':''}">${ic(S.fs.admin?'shield':'lock')}<span>${S.fs.admin?'Administrator: changes here affect the whole system.':'System folder: read only.'}</span>${S.fs.admin?`<button data-act="fop" data-v="unadmin">Done</button>`:`<button data-act="fop" data-v="admin">${ic('fp')} Unlock</button>`}</div>`:''}
      <div class="scr" data-keep="fs-main">${items}</div>
      ${opbar}
    </div>
    ${f&&!S.fs.edit?`<aside class="prev">${th(f,'thumb')}<b>${esc(f[0])}</b><span class="v">${f[5]} · ${f[4]} · ${f[6]}</span><span class="v mono">${esc((pathOf(L)==='/'?'':pathOf(L))+'/'+f[0])}</span><span class="v">${isSys(L)?'rw-r--r-- · root:root':'rw-r--r-- · alex:alex'}</span><button class="pbtn" data-act="share" data-v="${esc(f[0])}">Share</button><button class="pbtn ghost" data-act="toast" data-msg="Open with: Gallery, Sketch Pad or Chatter">Open with…</button></aside>`:''}
  </div>`;
};

/* ---------- other apps ---------- */
const appStore = () => {
  const f = S.store.f, q = (S.storeq||'').toLowerCase();
  const items = Object.keys(A).filter(id=>A[id].src!=='FluidOS' || ['notes','music','maps'].includes(id))
    .filter(id=>f==='All' || A[id].src===f).filter(id=>!q || A[id].n.toLowerCase().includes(q));
  return `<div class="app store"><div class="scr" data-keep="store"><h1 class="lt">Store</h1>
    <label class="sfield">${ic('search')}<input id="storeq" placeholder="Search every kind of app" value="${esc(S.storeq||'')}" autocomplete="off"></label>
    <div class="locpills">${['All','Android','Flatpak','Web','x86','Windows'].map(k=>`<button class="${k===f?'on':''}" data-act="sf" data-v="${k}">${k==='x86'?'x86 (FEX)':k}</button>`).join('')}</div>
    ${!q&&f==='All'?`<div class="hero"><b>Every kind of app, one place</b><p>Native, Flatpak, Android and web apps install the same way and live together on your Home Screen.</p></div>`:''}
    <div class="sgrid" id="sgrid">${items.map(id=>{const a=A[id],has=S.installed.includes(id);return `<div class="sitem">${icon(id)}<span class="t"><b>${a.n}</b><small>${a.cat}</small><span class="chip">${SRC[a.src]}</span></span><button class="pbtn ${has?'ghost':''}" data-act="${has?'open':'get'}" data-app="${id}">${has?'Open':'Get'}</button></div>`;}).join('')||'<p class="v">No apps match.</p>'}</div>
  </div></div>`;
};
const appChat = () => `<div class="app chat"><div class="top"><span class="av" style="background:linear-gradient(135deg,#ff9a8b,#ff5e9c)">M</span><b style="flex:1">Maya</b>${ic('phone')}</div>
  <div class="msgs" data-keep="chat">${S.chat.map(m=>`<div class="bub ${m.me?'me':''}">${esc(m.t)}</div>`).join('')}</div>
  <form data-form="chat"><input id="chatin" placeholder="Message" autocomplete="off"><button class="pbtn" aria-label="Send">${ic('send')}</button></form></div>`;
const appNotes = () => `<div class="app notes"><h1 class="lt">Notes</h1><textarea id="notes" aria-label="Note">${esc(S.notes)}</textarea></div>`;
const appMonitor = () => { const cpu = S.procs.reduce((a,p)=>a+p[2],0), mem = S.procs.reduce((a,p)=>a+p[3],0);
  return `<div class="app mon"><div class="scr"><h1 class="lt">System Monitor</h1>
  <div class="mstats"><div><small>CPU</small><b>${cpu.toFixed(1)}%</b><div class="bar"><i style="width:${Math.min(100,cpu)}%;background:var(--acc)"></i></div></div><div><small>Memory</small><b>${fnMemU(mem).toFixed(1)} of ${FNI.memT} GB</b><div class="bar"><i style="width:${(fnMemU(mem)/FNI.memT*100).toFixed(0)}%;background:#34c759"></i></div></div><div><small>Temperature</small><b>38 °C</b><div class="bar"><i style="width:38%;background:#ff9500"></i></div></div></div>
  <div class="flist"><div class="fhead"><span>Process</span><span class="c2">CPU</span><span class="c3">Memory</span><span class="c4"></span></div>${S.procs.map((p,i)=>`<div class="frow">${icon(p[1])}<span class="fn">${esc(p[0])}<small>${p[2]}% · ${p[3]} MB</small></span><span class="c2">${p[2]}%</span><span class="c3">${p[3]} MB</span><span class="c4"><button class="pbtn ghost" data-act="endp" data-v="${i}">End</button></span></div>`).join('')}</div></div></div>`; };
const appGeneric = (id) => { const a = A[id]; return `<div class="app gen">${icon(id)}<h2 style="margin:.2em 0 0">${a.n}</h2><p>Placeholder in this mockup. ${a.n} is ${SRCRUN[a.src]}.</p></div>`; };
let appHTML = (id) => ({settings:appSettings,files:appFiles,store:appStore,chatter:appChat,notes:appNotes,monitor:appMonitor,admin:appAdmin,seccenter:appSec,flows:appFlows,writer:appWriter,arcade:()=>appGame('arcade'),oldgame:()=>appGame('oldgame')}[id]||(()=>appGeneric(id)))();
const host = (id) => `<div class="host" data-app="${id}">${appHTML(id)}</div>`;

/* ---------- window manager ---------- */
const winOf = id => S.wins.find(w=>w.app===id);
const topWin = () => S.wins.filter(w=>!w.min && (form()!=='desktop' || w.ws===S.ws)).sort((a,b)=>b.z-a.z)[0];
let openApp = (id) => {
  S.locked = false; S.panel = S.swt = S.search = S.mtm = S.picker = S.launcher = S.ovw = S.clip = S.wstack = S.wpick = S.edit = false; S.menu = S.ctx = S.qm = S.info = S.icsheet = S.wb = S.ab = S.wcz = S.fold = null;
  let w = winOf(id);
  if (!w) { const n = S.wins.length; w = {app:id, x:60+n*36, y:40+n*30, w:780, h:540, z:0, min:false, max:false, ws:S.ws}; S.wins.push(w); }
  w.min = false; w.z = ++S.z; S.anim = true;
  if (form()==='desktop') S.ws = w.ws;
  S.cur = id;
  if (id==='chatter') S.notifs = S.notifs.filter(n=>n.app!=='chatter');
  render();
};
const closeApp = (id) => { S.wins = S.wins.filter(w=>w.app!==id); if (S.cur===id) S.cur = topWin()?.app||null; if (S.split===id) S.split=null; if (S.slide===id) S.slide=null; render(); };
const ensure = (id) => { if (!winOf(id)) S.wins.push({app:id,x:80,y:60,w:700,h:520,z:++S.z,min:false,max:false,ws:S.ws}); };

/* ---------- shell pieces ---------- */
const statusBar = (light) => { const l = liveN(); return `<div class="sb ${light?'light':''}" data-act="panel" role="button" aria-label="Open controls and notifications"><span class="l">${timeStr()}${l?`<span class="chipl">${ic(A[l.app].g)} 4 min</span>`:''}</span><span class="r">${S.set.night?ic('night'):''}${statusIcons()}</span></div>`; };
const homebar = (light) => S.set.nav==='buttons'
  ? `<div class="navbar ${light?'light':''}"><button data-act="back" aria-label="Back">${ic('tri')}</button><button data-hb="1" aria-label="Home">${ic('circ')}</button><button data-act="recents" aria-label="Recent apps">${ic('sq2')}</button></div>`
  : `<div class="homebar ${light?'light':''}" data-hb="1" role="button" tabindex="0" aria-label="Home. Press and hold for recent apps"><i></i></div>`;

const DOCK_M = ['phone','browser','messages','music'];
const PAGE1 = ['calendar','gallery','camera','mail','clock','weather','maps','notes','settings','store','files','transfer','budget','library','terminal'];
const instOK = id => S.installed.includes(id) && (S.set.alaunch || A[id].src!=='Android');
const WIDS = {
  weather:{n:'Weather',h:(sz)=>`<b>Riverside</b><span class="big">8°</span><small>Partly cloudy · H 11° L 4°</small>${sz==='m'||sz==='l'?`<span class="wfc">${[['Now','8°'],['13','10°'],['14','11°'],['15','10°'],['16','8°'],['17','6°']].map(([h,t])=>`<span><small>${h}</small>${ic('sun')}<b>${t}</b></span>`).join('')}</span>`:''}${sz==='l'?`<span class="wdays">${[['Thu','9°','3°'],['Fri','7°','2°'],['Sat','11°','5°'],['Sun','12°','6°']].map(([d,h,l])=>`<span><b>${d}</b>${ic('sun')}<small>${l}</small><i></i><b>${h}</b></span>`).join('')}</span>`:''}`},
  cal:{n:'Calendar',cls:'calw',h:()=>`<span class="d">${now.toLocaleDateString(undefined,{weekday:'long'}).toUpperCase()}</span><b style="font-size:1.8em;font-weight:400;line-height:1">${now.getDate()}</b><span class="ev">Design review<br><small>10:30</small></span><span class="ev" style="border-color:#34c759">Climbing with Leo<br><small>18:00</small></span>`},
  music:{n:'Now playing',cls:'musw',h:()=>`<b>Now playing</b><span style="display:flex;gap:.6em;align-items:center;margin-top:auto"><span style="width:2.6em;height:2.6em;border-radius:.5em;background:linear-gradient(135deg,#ff9a8b,#ff5e9c);flex:none"></span><small><b>Low Tide</b><br>The Harbour Lights</small></span>`},
  batt:{n:'Batteries',cls:'batw',h:()=>`<b>Batteries</b><span class="brow">${ic('phone')} Phone<b>82%</b></span><span class="brow">${ic('spk')} Buds Pro<b>70%</b></span><span class="brow">${ic('pc')} Laptop<b>54%</b></span>`},
  news:{n:'Discover',cls:'neww',h:(sz)=>newsWid(sz)},
  chat:{n:'Recent chats',app:'chatter',cls:'chw',h:(sz)=>`<b>${ic('bubble')} Chatter</b><small><b>Maya</b> Can you bring the board game?</small><small><b>Sam</b> See you at 7</small>${sz==='m'||sz==='l'?`<button class="wbtn" data-act="wtap" data-msg="Chatter: reply box opened in the widget">${ic('send')} Reply</button>`:''}`},
  podplay:{n:'Up next',app:'podplay',cls:'podw',h:(sz)=>`<b>${ic('spk')} Podplay</b><span class="pdart"></span><small><b>Night Shift Radio</b><br>Ep. 112 · 38 min left</small><span class="wctl"><button data-act="wtap" data-msg="Podplay: back 15 seconds" aria-label="Back 15 seconds">${ic('prev')}</button><button data-act="wtap" data-msg="Podplay: playing" aria-label="Play">${ic('play')}</button><button data-act="wtap" data-msg="Podplay: skip 30 seconds" aria-label="Skip 30 seconds">${ic('next')}</button></span>`},
  rides:{n:'Ride home',app:'rides',cls:'ridw',h:(sz)=>`<b>${ic('car')} Rides</b><span class="big" style="font-size:1.7em">4 min</span><small>Nearest car to Home</small>${sz!=='s'?`<small>Work → Home · about €14</small>`:''}<button class="wbtn" data-act="wtap" data-msg="Rides: booking a ride home">Book</button>`},
  recipes:{n:'Tonight’s recipe',app:'recipes',cls:'recw',h:(sz)=>`<b>${ic('pot')} Recipes</b><span class="rcimg"></span><small><b>Lemon pasta</b><br>25 min · 4 people</small>${sz!=='s'?`<button class="wbtn" data-act="wtap" data-msg="Recipes: added 6 items to your shopping list">${ic('plus')} Shopping list</button>`:''}`},
  trailmap:{n:'Saturday hike',app:'trailmap',cls:'trlw',h:(sz)=>`<b>${ic('pin')} Trailmap</b><span class="trl"><svg viewBox="0 0 100 40" aria-hidden="true"><path d="M2 34 L18 22 L30 28 L46 10 L60 18 L74 6 L98 20" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg></span><small><b>Ridge loop</b> · 6.2 km · 410 m up</small>`}
};
/* widgets each app ships; Android ones are real AppWidgets drawn from RemoteViews, shown like any other widget */
/* auto-made widgets for apps that ship none: key au-<app>-<template> */
const COUNTW = ['mail','messages','chatter','tasks','store'];
let autoTpls = id => ['acts', ...(MEDIA.includes(id)?['media']:[]), ...(NFAKE[id]?['notif']:[]), ...(COUNTW.includes(id)?['count']:[]), ...(['writer','sketch','files','notes','voicememo','gallery'].includes(id)?['files']:[]), 'tile'].slice(0, 3);
const autoW = k => { const m = /^au-([a-z0-9]+)-([a-z]+)$/.exec(k||''); if (!m || !A[m[1]]) return null; const id = m[1], tpl = m[2];
  return {kind:'app', auto:true, app:id, tpl, acts:actsOf(id).slice(0, 4), n: tpl==='acts' || tpl==='tile' ? A[id].n : A[id].n + ' · ' + ATPL[tpl].n.toLowerCase(), color:'app', sz: tpl==='acts' ? 'm' : 's', sub:A[id].n}; };
const cwOf = k => S.cw[k] || autoW(k);
/* every widget is one of four kinds, shown as a badge in the picker, menus and edit mode */
const WKIND = {native:['Native','Made for FluidOS or a Linux app'], android:['Android','An Android app’s own widget'], generated:['Generated','Made automatically by FluidOS from what the app shares'], custom:['Custom','Built by you']};
const kindOf = k => { if (WIDS[k]) return isAndW(k) ? 'android' : 'native'; const c = cwOf(k); return c && (c.auto || c.made==='auto') ? 'generated' : 'custom'; };
const kbadge = k => `<i class="wkb wk-${kindOf(k)}" title="${WKIND[kindOf(k)][1]}">${WKIND[kindOf(k)][0]}</i>`;
const widApp = k => (WIDS[k] && WIDS[k].app) || (cwOf(k) && cwOf(k).app) || null;
const isAndW = k => { const a = widApp(k); return !!(a && A[a] && A[a].src==='Android' && WIDS[k]); };
const APPWIDS = id => Object.keys(WIDS).filter(k=>WIDS[k].app===id);
/* what any app already shares with FluidOS, used to build widgets for apps that ship none */
const ACTS = {rides:['Ride home','Ride to work','Schedule a ride'],recipes:['Shopping list','Random recipe','Kitchen timer'],trailmap:['Record a hike','Offline maps','Nearby trails'],tasks:['New task','Today','Upcoming'],writer:['New document','Open recent','Templates'],sketch:['New sketch','Open recent'],voicememo:['Record','Play the last note'],radar:['Rain next hour','Radar map'],podplay:['Resume','Downloads','Queue'],terminal:['New tab','New tab as root','SSH: homelab'],files:['Downloads','Recents','Search files'],chatter:['New chat','Maya','Sam'],gallery:['Favourites','Screenshots'],budget:['Add expense','This month'],library:['Continue reading','Audiobooks'],arcade:['Resume last game','Load state'],oldgame:['Continue','New game'],flows:['Run “Leaving home”','Run “Focus”'],monitor:['Top processes','Free memory'],transfer:['Send a file','Receive']};
let actsOf = id => ACTS[id] || QSH[id] || [`New in ${A[id].n}`, `Search ${A[id].n}`, 'Last screen'];
const MEDIA = ['music','podplay','voicememo','library','radar'];
const ATPL = {
  acts:{n:'Shortcuts',d:'Buttons for things the app can do',g:'grid'},
  notif:{n:'Latest notification',d:'Its newest message, with Reply',g:'bell'},
  count:{n:'Unread count',d:'A big number from its badge',g:'info'},
  media:{n:'Media controls',d:'Play, pause and skip',g:'play'},
  files:{n:'Recent files',d:'What it opened last',g:'doc'},
  tile:{n:'Big icon',d:'One large button that opens it',g:'full'}
};
const ASRC = {Android:'its Android shortcuts, notifications and media session', Flatpak:'its .desktop actions, notifications, MPRIS player and recent files', Web:'its web app manifest shortcuts, badge and notifications', x86:'its .desktop actions and notifications', Windows:'its Start-menu jump list and notifications', FluidOS:'its D-Bus actions, notifications and recent files'};
const NFAKE = {chatter:['Maya','Can you bring the board game?'],mail:['Jordan','Trip photos are up'],messages:['Leo','Climbing at 6?'],rides:['Rides','Your driver is 2 min away'],recipes:['Recipes','New: 15-minute dinners'],tasks:['Tasks','3 due today'],trailmap:['Trailmap','Ridge loop is clear this weekend'],podplay:['Podplay','New episode of Night Shift Radio'],store:['Store','4 updates ready']};
let appWidBody = (c, sz) => { const a = A[c.app] || A.files, n = c.n || a.n, big = sz!=='s';
  const head = c.ttl===false ? '' : `<b class="awh">${icon(c.app)}<span>${esc(n)}</span></b>`;
  switch (c.tpl) {
    case 'notif': { const nf = (S.notifs.find(x=>x.app===c.app) || {}), t = nf.t || (NFAKE[c.app]||[a.n])[0], m = nf.b || (NFAKE[c.app]||[,'Nothing new'])[1];
      return head + `<small class="awn"><b>${esc(t)}</b><br>${esc(m)}</small>${big?`<button class="wbtn" data-act="wtap" data-msg="${esc(a.n)}: reply sent from the widget">${ic('send')} Reply</button>`:''}`; }
    case 'count': return head + `<span class="big">${({mail:12,chatter:3,messages:5,tasks:3,store:4})[c.app]||2}</span><small>unread in ${esc(a.n)}</small>`;
    case 'media': return head + `<small><b>${c.app==='podplay'?'Night Shift Radio':c.app==='voicememo'?'Note 14 · 0:42':'Low Tide'}</b><br>${esc(a.n)}</small><span class="wctl"><button data-act="wtap" data-msg="${esc(a.n)}: previous" aria-label="Previous">${ic('prev')}</button><button data-act="wtap" data-msg="${esc(a.n)}: playing" aria-label="Play">${ic('play')}</button><button data-act="wtap" data-msg="${esc(a.n)}: next" aria-label="Next">${ic('next')}</button></span>`;
    case 'files': return head + ['Trip plan.odt','Budget 2027.ods','todo.txt'].slice(0, big?3:2).map(f=>`<button class="awf" data-act="wtap" data-msg="Opens ${f} in ${esc(a.n)}">${ic('doc')}<span>${f}</span></button>`).join('');
    case 'tile': return `<button class="awt" data-act="open" data-app="${c.app}">${icon(c.app)}<b>${esc(n)}</b></button>`;
    default: { const acts = (c.acts && c.acts.length ? c.acts : actsOf(c.app).slice(0,2)).slice(0, big?4:2);
      return head + `<span class="awa">${acts.map(t=>`<button data-act="wtap" data-msg="${esc(a.n)}: ${esc(t)}">${esc(t)}</button>`).join('')}</span>`; }
  }
};
/* look settings any widget can have, Android ones included */
const WBG = [['app','App’s own'],['glass','Glass'],['solid','Solid'],['accent','Accent'],['clear','Clear']];
const wstOf = k => ({bg:'app', rad:16, ts:'m', ttl:true, theme:true, ...(S.wst[k]||{})});
const wLook = k => { const st = S.wst[k]; if (!st) return {cls:'', css:''};
  const o = wstOf(k); return {cls:`wbg-${o.bg} wts-${o.ts}${o.ttl?'':' wnottl'}`, css:`--wr:${o.rad}px;`}; };
const MODEN = {auto:'Automatic',fit:'Force fit',window:'Phone window',canvas:'Desktop canvas',stretch:'Stretch',none:'Off'};
const lblOf = id => (S.icn[id] && S.icn[id].n) || A[id].n;
const fakeVal = w => ({json:'64,210',shell:'42%',rss:'3 new',ha:'21.5 °C'})[w.src] || '—';
const hostOf = u => { try { return new URL(u).host; } catch (e) { return String(u).slice(0, 28); } };
const widHTML = (key, pos='', extra='') => {
  const id = key.slice(4), c = cwOf(id), w = WIDS[id];
  const sz = wszOf(key), szc = sz==='l' ? 'w4 wl' : sz==='m' ? 'w4' : sz==='page' ? 'wpage' : '';
  const lk = wLook(key);
  if (c && c.kind==='app') { const ac = {...A[c.app], ...(S.icn[c.app]||{})}.c, bgc = c.color==='app' ? `background:linear-gradient(165deg,${ac[0]},${ac[1]})` : `background:${c.color}`;
    return `<div class="wid it cw aw aw-${c.tpl} ${szc} ${lk.cls}" data-hi="${key}" style="${bgc};${lk.css}${pos}">${appWidBody({...c, ttl:c.ttl!==false && !lk.cls.includes('wnottl')}, sz)}${extra}</div>`; }
  if (c) return `<div class="wid it cw ${szc} ${lk.cls}" data-hi="${key}" style="background:${c.color};${lk.css}${pos}"><span class="wsrc">${ic('api')} ${esc(c.n)}</span><span class="big">${esc(c.x)}${esc(c.val)}</span><small>${esc(c.sub)}${c.when?' · '+esc(c.when):''}</small>${extra}</div>`;
  if (!w) return '';
  return `<div class="wid it ${(w.cls||'').replace('w4','')} ${szc} ${lk.cls}" data-hi="${key}" style="${lk.css}${pos}">${w.h(sz)}${extra}</div>`;
};
const cellSig = () => { const d = dims(); return `${d.w}x${d.h}|${S.set.hcols}|${S.set.hsize}|${S.set.hlabels?1:0}`; };
const cellsOn = () => !!(S.hp.cells && S.hp.cells.sig === cellSig() && !dims().hinge);
const hItem = (key, cm) => {
  let pos = '';
  const c = cm && cm.map[key]; if (c) pos = `grid-column:${c.c} / span ${c.sw};grid-row:${c.r} / span ${c.sh}`;
  const rm = S.edit ? `<button class="rm" data-act="hrm" data-v="${key}" aria-label="Remove from Home Screen">${ic('min')}</button>` : '';
  if (key.startsWith('wid:')) return widHTML(key, pos, rm + (S.edit ? kbadge(key.slice(4)) : ''));
  return `<div class="ic it" role="button" tabindex="0" data-hi="${key}" ${S.edit?'':`data-act="open" data-app="${key}"`} ${pos?`style="${pos}"`:''} aria-label="${esc(lblOf(key))}">${icon(key)}${S.edit?'':bdg(key)}<span class="lbl">${esc(lblOf(key))}</span>${rm}</div>`;
};
const wszOf = key => S.hp.wsz[key] || ((WIDS[key.slice(4)]||{}).cls==='w4' || (S.cw[key.slice(4)]||{}).size==='wide' ? 'm' : 's');
const NART = ['linear-gradient(135deg,#7bd389,#1c8c6e 60%,#0d4d4a)','linear-gradient(135deg,#6aa8ff,#3a3ad6 55%,#1b1464)','linear-gradient(160deg,#ffd27a,#ff8a4c 50%,#b8452f)','linear-gradient(135deg,#c79bff,#6d4ee8 55%,#2b1d6b)'];
const FEED = [
  {id:1,s:'Riverside Gazette',src:'rss',tm:'12 min',tp:'Local',t:'City opens the new riverside bike path this weekend',k:'art',a:0},
  {id:2,s:'Open Source Weekly',src:'rss',tm:'1 h',tp:'Linux',t:'A new Linux phone kernel lands with better battery life',k:'art',a:1,why:'Because you follow Linux'},
  {id:3,s:'Trail Notes',src:'yt',tm:'3 h',tp:'Outdoors',t:'Five winter hikes within an hour of town',k:'vid',dur:'12:40',a:2},
  {id:4,s:'@maya@social.example',src:'masto',tm:'2 h',tp:'Design',t:'Finally finished the poster series for the spring market. Which one is your favourite?',k:'post',a:3},
  {id:5,s:'Science Desk',src:'rss',tm:'4 h',tp:'Science',t:'Why the northern lights may be visible further south this winter',k:'art',a:1},
  {id:6,s:'Riverside FC',src:'api',tm:'Live',tp:'Local',t:'Riverside FC 2 : 1 Harbour Town',k:'score',a:0},
  {id:7,s:'c/linux · Lemmy',src:'lemmy',tm:'5 h',tp:'Linux',t:'Show us your convergent desktop setups (phone docked to a monitor)',k:'art',a:3,why:'Popular in c/linux'},
  {id:8,s:'Tech Desk',src:'rss',tm:'5 h',tp:'Design',t:'Why desktop apps on phones are finally getting usable',k:'art',a:2},
  {id:9,s:'Riverside Gazette',src:'rss',tm:'6 h',tp:'Local',t:'Library extends weekend opening hours through spring',k:'art',a:0},
  {id:10,s:'Climb Weekly',src:'yt',tm:'1 d',tp:'Outdoors',t:'Footwork drills you can do at any indoor wall',k:'vid',dur:'8:05',a:2}];
const DSRC = {rss:['RSS and Atom feeds','d_rss'], masto:['Mastodon','d_masto'], lemmy:['Lemmy','d_lemmy'], yt:['Video channels','d_yt'], pod:['Podcasts','d_pod'], api:['Your own APIs','d_api']};
const DTOPICS = ['Linux','Outdoors','Local','Science','Design','Gaming','Cooking','Music','Climbing','Space','Cycling','Photography'];
const feedList = () => { const D = S.disc; return FEED.filter(x=>!D.hide.includes(x.id) && S.set[DSRC[x.src][1]] && (S.set.dlocal || x.tp!=='Local'))
  .filter(x=>D.tab==='Saved' ? D.saved.includes(x.id) : D.tab==='For you' ? D.topics.includes(x.tp) : x.tp===D.tab); };
const dCard = (x) => { const D = S.disc, sv = D.saved.includes(x.id), lk = D.liked.includes(x.id), art = `<span class="dimg" style="background:${NART[x.a]}">${x.k==='vid'?`<i class="dplay">${ic('play')}</i><small class="ddur">${x.dur}</small>`:''}</span>`;
  const body = x.k==='score' ? `<span class="dscore"><span><i style="background:#0a84ff"></i>Riverside FC<b>2</b></span><span><i style="background:#ff9500"></i>Harbour Town<b>1</b></span><small>78′ · League · tap for live updates</small></span>`
    : x.k==='post' ? `<span class="dpost"><span class="dav" style="background:${NART[x.a]}">M</span><span><b>Maya</b><small>${x.s}</small></span></span><p>${x.t}</p>${art}`
    : `${art}<b class="dt">${x.t}</b>`;
  const menu = D.menu===x.id ? `<div class="dmenu">${[['dhide','Not interested in this'],['dless','Show less from '+x.s],['dmore','More about '+x.tp],['dsrc','Manage '+DSRC[x.src][0]]].map(([a,l])=>`<button data-act="${a}" data-v="${x.id}">${esc(l)}</button>`).join('')}</div>` : '';
  return `<article class="dcard k-${x.k}">${x.why?`<small class="dwhy">${x.why}</small>`:''}<button class="dopen" data-act="dopen" data-v="${x.id}">${body}</button>
    <div class="dft"><span class="dsrc"><i style="background:${NART[x.a]}"></i>${esc(x.k==='post'?'Mastodon':x.s)} · ${x.tm}</span><span style="flex:1"></span>
    <button class="${lk?'on':''}" data-act="dlike" data-v="${x.id}" aria-label="More like this">${ic('heart')}</button><button class="${sv?'on':''}" data-act="dsave" data-v="${x.id}" aria-label="Save">${ic('bmk')}</button><button data-act="share" data-v="${esc(x.t.slice(0,30))}" aria-label="Share">${ic('share')}</button><button data-act="dmenu" data-v="${x.id}" aria-label="More">${ic('dots')}</button></div>${menu}</article>`; };
const discSheet = () => { const D = S.disc;
  return `<div class="ovl" data-act="dclose"></div><div class="dsheet" role="dialog" aria-label="Customize Discover"><div class="fh"><b>Customize Discover</b><button class="ib" data-act="dclose" aria-label="Close">${ic('x')}</button></div>
    <div class="hdr">Topics you follow</div><div class="dtop">${DTOPICS.map(t=>`<button class="${D.topics.includes(t)?'on':''}" data-act="dtopic" data-v="${t}">${D.topics.includes(t)?'✓ ':'+ '}${t}</button>`).join('')}</div>
    <div class="hdr">Sources</div><div class="grp">${Object.values(DSRC).map(([l,k])=>row({t:l,sw:k})).join('')}${row({t:'Add a feed, account or API',chev:1,act:'toast',data:'data-msg="Paste a feed URL, a Mastodon or Lemmy account, or an API endpoint"'})}</div>
    <div class="hdr">Layout</div><div class="segc">${[['cards','Cards'],['compact','Compact'],['mag','Magazine']].map(([v,l])=>`<button class="${D.layout===v?'on':''}" data-act="dlayout" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="hdr">At the top</div><div class="grp">${row({t:'At a glance',s:'Date, weather, next event',sw:'dglance'})}${row({t:'Widgets',s:'Weather, batteries, music and your own widgets',sw:'dwids'})}${row({t:'Local news and scores',sw:'dlocal'})}</div>
    <div class="hdr">Behaviour</div><div class="grp">${row({t:'Open stories in reader view',sw:'dreader'})}${row({t:'Hide stories I have already read',sw:'dseen'})}${row({t:'Learn what I like',s:'Stays on this phone. No account, nothing sent anywhere.',v:'On device',chev:1})}${row({t:'Clear Discover history',chev:1,act:'toast',data:'data-msg="Discover history cleared"'})}</div></div>`; };
const newsWid = (sz) => { const n = FEED, th = (i, cl='nth') => `<span class="${cl}" style="background:${NART[i%4]}"></span>`;
  if (sz==='page') { const D = S.disc, L = feedList(), tabs = ['For you', ...D.topics, 'Saved'];
    const glance = S.set.dglance ? `<div class="dgl"><span>${ic('sun')}<b>8°</b> Riverside</span><span>${ic('cal')} Design review · 10:30</span></div>` : '';
    const wrow = S.set.dwids ? `<div class="dsec"><b>Widgets</b><button data-act="wpick">${ic('plus')} Add</button></div><div class="dwg">${['wid:weather','wid:batt','wid:music',...Object.keys(S.cw).map(k=>'wid:'+k)].map(k=>widHTML(k).replace(' it ',' ').replace(/data-hi="[^"]*"/,'').replace(/\b(wpage|wl|w4)\b/g,'')).join('')}</div><div class="dsec"><b>For you</b></div>` : '';
    return `<div class="npg disc"><div class="nph"><span><small>${now.toLocaleDateString(undefined,{weekday:'long', day:'numeric', month:'long'})}</small><b>Discover</b></span><button class="ib" data-act="dsheet" aria-label="Customize Discover" title="Customize">${ic('sliders')}</button></div>
    ${glance}${wrow}
    <div class="nchips">${tabs.map(t=>`<button class="${D.tab===t?'on':''}" data-act="dtab" data-v="${esc(t)}">${t==='Saved'?ic('bmk')+' ':''}${esc(t)}</button>`).join('')}<button data-act="dsheet" aria-label="Add topics">${ic('plus')}</button></div>
    <div class="dfeed l-${D.layout}">${L.map(dCard).join('') || `<p class="dempty">${D.tab==='Saved'?'Stories you save show up here.':'Nothing here yet. Follow more topics or turn on more sources.'}</p>`}</div>
    ${L.length?`<button class="dmorebtn" data-act="dsheet">${ic('sliders')} Tune your feed</button>`:''}</div>`; }
  const k = sz==='l' ? 4 : sz==='m' ? 2 : 1;
  return `<span class="nwh">${ic('globe')} Discover</span>${n.slice(0,k).map((x,i)=>`<span class="nwr">${k>1?th(x.a):''}<span><small>${x.s}</small><b>${x.t}</b></span></span>`).join('')}`; };
const NEWS2 = [['Riverside Gazette','Library extends weekend opening hours through spring','6 h'],['Open Source Weekly','Flatpak 2.0 preview: faster installs and smaller updates','8 h']];
const NEWS = [['Riverside Gazette','City opens the new riverside bike path this weekend','12 min','#34c759'],['Open Source Weekly','A new Linux phone kernel lands with better battery life','1 h','#0a84ff'],['Trail Notes','Five winter hikes within an hour of town','3 h','#ff9500'],['Tech Desk','Why desktop apps on phones are finally getting usable','5 h','#5856d6']];
const todayPage = () => `<div class="today"><div class="tdh"><span><small>${now.toLocaleDateString(undefined,{weekday:'long'})}</small><b>Widgets</b></span><button class="eb" data-act="wpick">${ic('plus')} Add</button></div>
  <div class="tdw">${['wid:weather','wid:cal','wid:batt','wid:music',...Object.keys(S.cw).map(k=>'wid:'+k)].map(k=>widHTML(k).replace(' it ',' ').replace(/data-hi="[^"]*"/,'').replace(/\b(wpage|wl|w4)\b/g,'')).join('')}</div></div>`;
const LIBTABS = {All:()=>true, Android:id=>A[id].src==='Android', Linux:id=>['FluidOS','Flatpak','x86','Linux'].includes(A[id].src), Web:id=>A[id].src==='Web', Games:id=>A[id].cat==='Games'};
const libFolders = () => { const ok = S.installed.filter(instOK).filter(LIBTABS[S.libtab]||LIBTABS.All), cats = {};
  S.cfold.forEach(f=>{ const l = f.apps.filter(id=>ok.includes(id)); if (l.length) cats[f.n] = {l, custom:1}; });
  ok.forEach(id=>{ const c = A[id].src==='Android'?'Android apps':A[id].cat; (cats[c]=cats[c]||{l:[]}).l.push(id); });
  Object.values(cats).forEach(c=>{ if (S.set.fsort==='az') c.l.sort((a,b)=>A[a].n.localeCompare(A[b].n)); });
  return cats; };
const libBody = () => { const q = S.libq.trim().toLowerCase();
  if (q || S.libview==='list') { const ids = S.installed.filter(instOK).filter(LIBTABS[S.libtab]||LIBTABS.All).filter(id=>!q || A[id].n.toLowerCase().includes(q)).sort((a,b)=>A[a].n.localeCompare(A[b].n)); let last = '';
    return `<div class="liblist">${ids.map(id=>{ const L = A[id].n[0].toUpperCase(), h = L!==last ? `<div class="lh">${L}</div>` : ''; last = L; return `${h}<button class="lrow" data-act="open" data-app="${id}">${icon(id)}<span>${esc(lblOf(id))}</span><small>${SRC[A[id].src]}</small></button>`; }).join('') || '<p class="empty">No apps match</p>'}</div>`; }
  const cats = libFolders(), names = Object.keys(cats).sort((a,b)=>(cats[b].custom?1:0)-(cats[a].custom?1:0) || a.localeCompare(b));
  return `<div class="libgrid">${names.map(c=>{ const l = cats[c].l, big = l.length > 4, show = l.slice(0, big?3:4);
    const slots = show.map(id=>`<button class="ic" data-act="open" data-app="${id}" aria-label="${A[id].n}">${icon(id)}</button>`).concat(big?[`<button class="more" data-act="fopen" data-v="${esc(c)}" aria-label="Open ${esc(c)}">${l.slice(3,7).map(id=>icon(id)).join('')}</button>`]:[]);
    while (slots.length < 4) slots.push('<span class="slot"></span>');
    return `<div class="lib ${cats[c].custom?'cust':''}"><div class="lbox">${slots.join('')}</div><button class="fl2" data-act="fopen" data-v="${esc(c)}">${esc(c)} <small>${l.length}</small></button></div>`; }).join('')}<div class="lib"><button class="lbox add" data-act="fnew" aria-label="New folder">${ic('plus')}</button><span class="fl2">New folder</span></div></div>`; };
const libPage = () => `<div class="libp"><label class="sfield libs">${ic('search')}<input id="libq" placeholder="Search apps" value="${esc(S.libq)}" autocomplete="off"></label>
  <div class="libtabs">${Object.keys(LIBTABS).map(t=>`<button class="${S.libtab===t?'on':''}" data-act="libtab" data-v="${t}">${t}</button>`).join('')}<span style="flex:1"></span><button class="lv" data-act="libview" aria-label="${S.libview==='list'?'Folders':'A to Z list'}" title="${S.libview==='list'?'Folders':'A to Z list'}">${ic(S.libview==='list'?'grid':'list')}</button></div>
  <div class="libbody" id="libbody">${libBody()}</div></div>`;
const foldHTML = () => { const c = libFolders()[S.fold]; if (!c) return ''; const l = c.l;
  return `<div class="ovl" data-act="close"></div><div class="fold" role="dialog" aria-label="${esc(S.fold)}"><div class="fh"><b>${esc(S.fold)}</b><small>${l.length} apps${c.custom?' · your folder':' · sorted automatically'}</small><button class="ib" data-act="close" aria-label="Close">${ic('x')}</button></div>
    <div class="fgr">${l.map(id=>`<button class="ic" data-act="open" data-app="${id}">${icon(id)}<span class="lbl">${esc(lblOf(id))}</span></button>`).join('')}${c.custom?`<button class="ic" data-act="toast" data-msg="Pick apps to add"><span class="ico addi">${ic('plus')}</span><span class="lbl">Add</span></button>`:''}</div>
    <div class="hdr">Sort</div><div class="segc">${[['az','A to Z'],['used','Most used'],['new','Newest']].map(([v,l2])=>`<button class="${S.set.fsort===v?'on':''}" data-act="setv" data-k="fsort" data-v="${v}">${l2}</button>`).join('')}</div>
    <div class="grp">${row({t:'On the Home Screen, tap opens the first app and swipe up opens the folder',sw:'fswipe'})}${row({t:'Put this folder on the Home Screen',act:'toast',data:`data-msg="${esc(S.fold)} added to the Home Screen"`,chev:1})}${row({t:'Cover icon',v:'First app',chev:1})}${row({t:'Hide apps in this folder from search',act:'toast',data:'data-msg="Hidden from search"',chev:1})}</div></div>`; };
const homeItems = () => { if (S.decoy) return ['wid:weather','calendar','clock','camera','maps','notes','weather','browser']; if (!S.hp.items) S.hp.items = ['wid:weather','wid:cal', ...PAGE1]; return S.hp.items.filter(k=>k.startsWith('wid:') ? ((WIDS[k.slice(4)] || S.cw[k.slice(4)]) && (!widApp(k.slice(4)) || !A[widApp(k.slice(4))] || instOK(widApp(k.slice(4))))) : instOK(k)); };
const homePages = (f, d) => {
  const all = homeItems(), items = all.filter(k=>wszOf(k)!=='page'), full = all.filter(k=>wszOf(k)==='page'), cm = cellsOn() ? S.hp.cells : null;
  const rest = S.decoy ? [] : S.installed.filter(id=>!PAGE1.includes(id) && !DOCK_M.includes(id)).filter(instOK);
  const cols = S.set.hcols==='auto' ? '' : `cols" style="--cols:${S.set.hcols}`;
  const ics = list => list.map(id=>`<button class="ic" data-act="open" data-app="${id}">${icon(id)}<span class="lbl">${esc(lblOf(id))}</span></button>`).join('');
  let p1;
  const allb = S.set.hallapps && !S.edit ? `<button class="ic" data-act="launcher" aria-label="All apps"><span class="ico lico">${ic('dots9')}</span><span class="lbl">All apps</span></button>` : '';
  if (!d.hinge) p1 = `<div class="half p1 ${cm?'cells':''} ${S.set.hcols==='auto'?'':'cols'}" style="${S.set.hcols==='auto'?'':`--cols:${S.set.hcols};`}${cm?`--rh:${cm.rh}px;`:''}">${items.map(k=>hItem(k, cm)).join('')}${allb}</div>`;
  else { const m = Math.ceil(items.length/2); p1 = `<div class="half p1 ${cols}">${items.slice(0,m).map(k=>hItem(k)).join('')}</div><div style="width:calc(var(--u)*1.4);flex:none"></div><div class="half p1 ${cols}">${items.slice(m).map(k=>hItem(k)).join('')}</div>`; }
  const p2 = `<div class="half ${cols}">${ics(rest)}</div>`;
  const cats = {};
  S.installed.filter(instOK).forEach(id=>{ const c = A[id].src==='Android'?'Android apps':A[id].cat; (cats[c]=cats[c]||[]).push(id); });
  const lib = libPage();
  const rm = k => S.edit ? `<button class="rm" data-act="hrm" data-v="${k}" aria-label="Remove from Home Screen">${ic('min')}</button>` : '';
  const ent = {disc:[`<div class="wid wpage neww">${newsWid('page')}</div>`,'Discover','td']};
  full.forEach(k=>{ ent[k] = [widHTML(k, '', rm(k)), (WIDS[k.slice(4)]||S.cw[k.slice(4)]||{n:'Widget'}).n, 'td']; });
  ent.p1 = [p1,'Page 1','']; ent.p2 = [p2,'Page 2',''];
  S.hp.bl.forEach(id=>{ ent['b'+id] = [`<div class="half bl"><div class="blank">${ic('plus')}<b>Empty page</b><small>Drop apps or widgets here</small><span><button class="eb" data-act="wpick">${ic('widg')} Add widget</button>${S.edit?`<button class="eb" data-act="pgdel" data-v="b${id}">${ic('trash')} Delete page</button>`:''}</span></div></div>`,'Empty page','']; });
  ent.lib = [lib,'Folders','fd'];
  const def = ['disc', ...full, 'p1', 'p2', ...S.hp.bl.map(id=>'b'+id), 'lib'], ord = (S.hp.order||[]).filter(k=>ent[k]);
  def.forEach((k,i)=>{ if (ord.includes(k)) return; const prev = def.slice(0,i).reverse().find(x=>ord.includes(x)); ord.splice(prev ? ord.indexOf(prev)+1 : 0, 0, k); });
  S.hp.order = ord;
  S.allPages = ord.map(k=>({k, html:ent[k][0], n:ent[k][1], c:ent[k][2], hid: k==='disc' ? !S.set.htoday : k!=='p1' && !!S.hp.hide[k], del: k.startsWith('b') || k.startsWith('wid:')})).filter(x=>!S.hp.gone[x.k]);
  const vis = S.allPages.filter(x=>!x.hid);
  S.p1i = vis.findIndex(x=>x.k==='p1'); S.pgmeta = vis.map(x=>[x.n, x.c]);
  return vis.map(x=>x.html);
};
const pgmanHTML = () => { const full = homeItems().filter(k=>wszOf(k)==='page');
  const card = (k, n, g, on, del, note) => `<div class="pgc ${on?'':'off'}"><span class="pgt">${ic(g)}</span><b>${esc(n)}</b><small>${note}</small><span class="pga">${k==='p1'?'<em>Home</em>':`<button class="sw ${on?'on':''}" data-act="pghide" data-v="${k}" role="switch" aria-checked="${on}" aria-label="Show ${esc(n)}"></button>`}${del?`<button class="ib" data-act="pgdel" data-v="${k}" aria-label="Delete ${esc(n)}">${ic('trash')}</button>`:''}</span></div>`;
  return `<div class="ovl" data-act="pgclose"></div><div class="dsheet pgman" role="dialog" aria-label="Pages"><div class="fh"><b>Pages</b><button class="ib" data-act="pgclose" aria-label="Close">${ic('x')}</button></div>
    <p class="note">Turn a page off to hide it, or delete it. Page 1 is always the Home Screen.</p><div class="pgl">
    ${card('disc','Discover','globe',S.set.htoday,false,'Widgets and your feed')}
    ${full.map(k=>card(k,(WIDS[k.slice(4)]||S.cw[k.slice(4)]||{n:'Widget'}).n,'widg',true,true,'Full-page widget')).join('')}
    ${card('p1','Page 1','grid',true,false,'Home Screen')}
    ${card('p2','Page 2','grid',!S.hp.hide.p2,false,'More apps')}
    ${Array.from({length:S.hp.blank},(x,i)=>card('b'+i,'Page '+(i+3),'grid',true,true,'Empty')).join('')}
    ${card('lib','Folders','layers',!S.hp.hide.lib,false,'All apps in smart folders')}</div>
    <div class="hdr">Add a page</div><div class="pgadd"><button data-act="pgadd" data-v="blank">${ic('grid')}<b>Empty page</b></button><button data-act="pgadd" data-v="disc" ${S.set.htoday?'disabled':''}>${ic('globe')}<b>Discover</b></button><button data-act="pgadd" data-v="widget">${ic('widg')}<b>Full-page widget</b></button><button data-act="pgadd" data-v="lib" ${S.hp.hide.lib?'':'disabled'}>${ic('layers')}<b>Folders</b></button></div></div>`; };
const homeCls = () => { const s = S.set; return `lbls-${s.lblsize} lblc-${s.lblcol} ${s.lblshadow?'':'nolsh'} ${s.lbl1?'lbl1':''} ${s.ishadow?'':'nosh'} gap-${s.hgap} dock-${s.dockbg} pgi-${s.pgind} bdg-${s.badges}`; };
const BADGE = {mail:3, messages:2, store:1};
const bdg = id => BADGE[id] ? `<i class="bdg">${BADGE[id]}</i>` : '';
const HPRESETS = [
  ['FluidOS', {shape:'squircle',ipack:'default',hsize:'m',hlabels:true,dockbg:'glass',pgind:'dots',lblsize:'m',lblcol:'white',ishadow:true}],
  ['Circles', {shape:'circle',ipack:'default',hsize:'m',hlabels:true,dockbg:'solid',pgind:'dots',lblsize:'m',lblcol:'white',ishadow:true}],
  ['Minimal', {shape:'circle',ipack:'mono',hsize:'s',hlabels:false,dockbg:'none',pgind:'line',ishadow:false}],
  ['Outline', {shape:'squircle',ipack:'outline',hsize:'m',hlabels:true,dockbg:'none',pgind:'dots',lblcol:'white',ishadow:false}],
  ['Glass', {shape:'round',ipack:'glass',hsize:'m',hlabels:true,dockbg:'glass',pgind:'line',ishadow:false}],
  ['Accent', {shape:'drop',ipack:'themed',hsize:'m',hlabels:true,dockbg:'glass',pgind:'dots'}],
  ['Dark', {shape:'square',ipack:'dark',hsize:'m',hlabels:true,dockbg:'solid',pgind:'dots',lblcol:'white'}],
  ['Big and clear', {shape:'round',ipack:'default',hsize:'xl',hlabels:true,lblsize:'l',hcols:'4',dockbg:'glass',ishadow:true}]];
const VP = (k, opts, draw, cls='') => `<div class="vpk ${cls}">${opts.map(([v,l])=>`<button class="${String(S.set[k])===String(v)?'on':''}" data-act="setv" data-k="${k}" data-v="${v}" aria-pressed="${String(S.set[k])===String(v)}"><span class="vpv">${draw(v)}</span><small>${l}</small></button>`).join('')}</div>`;
const mgrid = (c, r, gap='normal') => `<span class="mg g-${gap}" style="--c:${c};--r:${r}">${'<i></i>'.repeat(c*r)}</span>`;
const GEST = {act:[['none','Nothing'],['search','Search'],['panel','Controls'],['notif','Notifications'],['lib','All apps'],['edit','Edit Home Screen'],['pages','Page overview'],['lock','Lock screen'],['p1','Go to Page 1'],['disc','Open Discover'],['torch','Torch'],['shot','Screenshot'],['app','Open an app…'],['cmd','Run a shell command…']]};
const gRow = (t, k) => row({t, v:(GEST.act.find(x=>x[0]===S.set[k])||['','Nothing'])[1], chev:1, act:'cyc', data:`data-k="${k}"`});
const HS = {
  style: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + `<div class="hpre">${HPRESETS.map(([n,o],i)=>`<button data-act="hpreset" data-v="${i}"><span class="hprev" style="--pg:${o.dockbg==='none'?'transparent':'#ffffff40'}">${pvIcons(['browser','messages','camera','music'], o)}</span><small>${n}</small></button>`).join('')}</div>`; },
  icons: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + H2('Icon shape') + VP('shape', [['squircle','Rounded'],['round','Soft'],['circle','Circle'],['square','Square'],['drop','Drop'],['hex','Hexagon']], v=>pvIcons(['browser'], {shape:v}))
    + H2('Icon style') + VP('ipack', [['default','Colour'],['mono','Mono'],['outline','Outline'],['glass','Glass'],['dark','Dark'],['themed','Accent']], v=>pvIcons(['browser','music'], {ipack:v}), 'two')
    + H2('Icon size') + VP('hsize', [['s','Small'],['m','Medium'],['l','Large'],['xl','Extra large']], v=>`<span class="szv sz-${v}">${pvIcons(['messages'])}</span>`)
    + G2([row({t:'Icon shadow',sw:'ishadow'}),row({t:'Change one app’s icon',s:'Press and hold the app, then Edit icon. Use any image, symbol or colour.',chev:1,act:'toast',data:'data-msg="Press and hold an app on the Home Screen"'}),row({t:'Icon packs',s:'Install packs made for Nova, Lawnchair or KDE',v:'2 installed',chev:1})])
    + H2('Notification badges') + VP('badges', [['count','Number'],['dot','Dot'],['off','Off']], v=>`<span class="pv bdg-${v}"><span class="ic">${icon('mail')}<i class="bdg">3</i></span></span>`); },
  labels: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + G2([row({t:'Show app names',sw:'hlabels'}),row({t:'Text shadow',sw:'lblshadow'}),row({t:'Keep names on one line',sw:'lbl1'})])
    + `<div class="sub">Text size</div>` + VP('lblsize', [['s','Small'],['m','Medium'],['l','Large']], v=>`<span class="aav lbls-${v}">Aa</span>`, 'three')
    + `<div class="sub">Text colour</div>` + VP('lblcol', [['white','White'],['dark','Dark'],['accent','Accent']], v=>`<span class="aav lblc-${v}"><span class="lbl">Aa</span></span>`, 'three'); },
  grid: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + `<div class="sub">Columns</div>` + VP('hcols', [['auto','Auto'],['4','4'],['5','5'],['6','6']], v=>mgrid(v==='auto'?4:+v, 3), '')
    + `<div class="sub">Rows</div>` + VP('hrows', [['auto','Auto'],['5','5'],['6','6'],['7','7']], v=>mgrid(4, v==='auto'?5:+v, 'rows'))
    + `<div class="sub">Spacing</div>` + VP('hgap', [['compact','Compact'],['normal','Normal'],['wide','Roomy']], v=>mgrid(3, 3, v), 'three')
    + G2([row({t:'Tidy up the Home Screen',s:'Fill the gaps and move everything to the top',chev:1,act:'hreset'}),row({t:'Lock the layout',s:'Stops icons moving by accident',sw:'hlock'})]); },
  dock: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + `<div class="sub">Background</div>` + VP('dockbg', [['glass','Glass'],['solid','Solid'],['none','None']], v=>`<span class="dkw"><span class="dkv dk-${v}"><i></i><i></i><i></i><i></i></span></span>`, 'three')
    + `<div class="sub">Apps in the dock</div>` + VP('dockn', [['3','3 apps'],['4','4 apps'],['5','5 apps']], v=>`<span class="dkw"><span class="dkv dk-glass">${'<i></i>'.repeat(+v)}</span></span>`, 'three'); },
  pages: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + `<div class="sub">Page indicator</div>` + VP('pgind', [['dots','Dots'],['line','Line'],['none','None']], v=>`<span class="piv pi-${v}">${v==='none'?'':'<i class="on"></i><i></i><i></i><i></i>'}</span>`, 'three')
    + `<div class="sub">Swipe animation</div>` + VP('pgfx', [['slide','Slide'],['fade','Fade'],['zoom','Zoom'],['cube','Cube']], v=>`<span class="pfx fx-${v}"><i></i><i></i></span>`)
    + G2([row({t:'Manage pages',s:'Add, hide, delete or reorder pages',chev:1,act:'pgman2'}),row({t:'Discover page',s:'Your widgets and a feed, left of Page 1',sw:'htoday'}),row({t:'Wrap around after the last page',sw:'pginf'}),row({t:'All apps icon on Page 1',sw:'hallapps'})]); },
  folders: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + `<div class="sub">Folder icon</div>` + VP('fprev', [['grid','Grid'],['stack','Stack'],['circle','Circle']], v=>`<span class="fpv fp-${v}">${pvIcons(['browser','music','camera','mail'])}</span>`, 'three')
    + `<div class="sub">Open folder background</div>` + VP('fbg', [['glass','Glass'],['dark','Dark'],['accent','Accent']], v=>`<span class="fbv fb-${v}"></span>`, 'three')
    + G2([row({t:'Folders sort automatically',s:'Off keeps the order you choose',sw:'fauto'})]); },
  gestures: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + G2([gRow('Swipe up','swup'),gRow('Swipe down','swdown'),gRow('Pinch in','pinch'),gRow('Pinch out','spread'),gRow('Two-finger swipe up','tfup'),gRow('Two-finger swipe down','tfdn'),gRow('Double tap','dtap'),gRow('Home gesture while on Home Screen','homebtn')],'Tap a gesture to cycle through actions: open an app, run a command, toggle the torch and more.'); },
  apps: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + G2([row({t:'Hidden apps',v:'0',chev:1}),row({t:'Private space',s:'A locked area with its own apps',chev:1}),row({t:'Auto-make widgets for apps without any',sw:'autow'}),row({t:'Make a widget for any app',chev:1,act:'abuild'}),row({t:'Make a widget from a web API',chev:1,act:'wbuild'})]); },
  backup: () => { const s = S.set, H2 = t => `<div class="hdr">${t}</div>`; return ''
    + G2([row({t:'Back up the layout (.json)',chev:1,act:'toast',data:'data-msg="Saved FluidOS-home.json to Documents"'}),row({t:'Restore a backup',chev:1}),row({t:'Import from Nova, Lawnchair or Niagara',chev:1}),row({t:'Reset the Home Screen',chev:1})],'The whole layout, icons and widgets included, is one JSON file you can edit or share.'); }
};
HS.style0 = HS.style; HS.style = () => HS.style0() + G2([row({t:'Wallpaper',v:'Tide',chev:1,act:'stsel',data:'data-k="style"'}),row({t:'Accent colour',v:'Blue',chev:1,act:'stsel',data:'data-k="style"'})]);
HS.grid0 = HS.grid; HS.grid = () => G2([row({t:'Edit Home Screen',s:'Or press and hold an empty spot on the Home Screen',chev:1,act:'hedit'})]) + HS.grid0();
const HSC = [['style','Style and presets','Style','img','#30b0c7','Ready-made looks, wallpaper'],['icons','App icons','Icons','dots9','#0a84ff','Shape, style, size, badges'],['labels','App names','Names','pen','#ff9500','Size, colour, shadow'],['grid','Layout and grid','Grid','grid','#34c759','Columns, rows, spacing'],['dock','Dock','Dock','stack','#5856d6','Background, number of apps'],['pages','Pages','Pages','layers','#ff2d55','Indicator, animation, Discover'],['folders','Folders','Folders','box','#ff9f0a','Folder icon and background'],['gestures','Gestures','Gestures','hand','#5e5ce6','Swipes, pinches, double tap'],['apps','Hidden and private apps','Apps','lock','#8e8e93','Hidden apps, private space'],['backup','Back up and restore','Backup','disk','#8e8e93','Save, restore, import from Nova']];
const hsTop = () => hPreview() + HSC.slice(0,8).reduce((a,c,i)=>a, '') + `<div class="grp">${HSC.slice(0,4).map(c=>row({t:c[1],s:c[5],sq:[c[3],c[4]],chev:1,act:'stsub',data:`data-k="hs_${c[0]}"`})).join('')}</div><div class="grp">${HSC.slice(4,8).map(c=>row({t:c[1],s:c[5],sq:[c[3],c[4]],chev:1,act:'stsub',data:`data-k="hs_${c[0]}"`})).join('')}</div><div class="grp">${HSC.slice(8).map(c=>row({t:c[1],s:c[5],sq:[c[3],c[4]],chev:1,act:'stsub',data:`data-k="hs_${c[0]}"`})).join('')}</div>`;
const hsheetHTML = () => `<div class="hsheet" role="dialog" aria-label="Home Screen settings"><div class="fh"><b>Customize</b><button class="eb done" data-act="hsclose">Done</button></div><div class="hstabs">${HSC.slice(0,8).map(c=>`<button class="${S.hstab===c[0]?'on':''}" data-act="hstab" data-v="${c[0]}">${ic(c[3])}<span>${c[2]}</span></button>`).join('')}</div><div class="hsbody" data-keep="hsbody">${HS[S.hstab||'style']()}</div></div>`;
const hPreview = () => { const W = 412, Hh = 915, sc = .36, sv = [S.p1i, S.pgmeta, S.edit, S.allPages]; S.edit = false;
  const pages = homePages('phone', {hinge:false}), p1 = pages[S.p1i], dk = dockHTML('phone'), dots = pages.map((p,i)=>`<i class="${i===S.p1i?'on':''}"></i>`).join('');
  [S.p1i, S.pgmeta, S.edit, S.allPages] = sv;
  return `<div class="hpv-wrap"><div class="hpv2" style="width:${Math.round(W*sc)}px;height:${Math.round(Hh*sc)}px"><div class="hpv2in" style="width:${W}px;height:${Hh}px;transform:scale(${sc})"><div class="hpsb"><b>9:41</b></div><div class="home isz-${S.set.hsize} ${S.set.hlabels?'':'nolbl'} ${homeCls()}"><div class="pages"><div class="page">${p1}</div></div><div class="dots">${dots}</div>${dk}</div></div></div><small>Live preview</small></div>`; };
const pgovHTML = () => { const d = dims(), tw = Math.round(Math.min(d.w < 600 ? 150 : 190, (d.w - 70) / 2)), ph = Math.round(d.h * .8), sc = tw / d.w, th = Math.round(ph * sc);
  return `<div class="pgov" role="dialog" aria-label="Edit pages"><div class="pgovh"><span>Untick to hide a page, tap the minus to delete it, drag to reorder.</span><button class="eb done" data-act="pgovclose">Done</button></div>
    <div class="pgovg">${S.allPages.map(x=>`<div class="pgth ${x.hid?'hid':''}" data-pk="${x.k}"><div class="pgbox" style="width:${tw}px;height:${th}px">${x.k!=='p1'?`<button class="pgdel" data-act="pgdel" data-v="${x.k}" aria-label="Delete ${esc(x.n)}">${ic('min')}</button>`:''}<div class="pgsc home isz-${S.set.hsize} ${S.set.hlabels?'':'nolbl'} ${homeCls()}" style="width:${d.w}px;height:${ph}px;transform:scale(${sc})"><div class="page ${/wpage/.test(x.html.slice(0,200))?'fullw':''}">${x.html}</div></div></div>
      <button class="pgchk ${x.hid?'':'on'}" data-act="pghide" data-v="${x.k}" ${x.k==='p1'?'disabled title="Page 1 is always shown"':''} aria-label="${x.hid?'Show':'Hide'} ${esc(x.n)}">${x.hid?'':ic('check')}</button><small>${esc(x.n)}</small></div>`).join('')}
      <div class="pgth"><button class="pgbox pgplus" data-act="pgadd" data-v="blank" style="width:${tw}px;height:${th}px" aria-label="Add a page">${ic('plus')}</button><button class="pgchk ghost" data-act="pgadd" data-v="widget">${ic('widg')}</button><small>New page</small></div></div>${Object.keys(S.hp.gone).length?`<div class="pgrest"><span>Add back</span>${Object.keys(S.hp.gone).map(k=>`<button class="eb" data-act="pgrest" data-v="${k}">${ic('plus')} ${({disc:'Discover',p2:'Page 2',lib:'Folders'})[k]||k}</button>`).join('')}</div>`:''}</div>`; };
/* ===== OK25: customize, packs, security, network detail, admin, security center, flows, bridges, toolkits ===== */
const SHR = {squircle:23, round:15, circle:50, square:6, drop:23, hex:0};
const KV = (rows, note) => `<div class="grp kv">${rows.map(([k,v,m])=>`<div class="row"><span class="t">${k}</span><span class="v ${m?'mono':''}">${v}</span></div>`).join('')}</div>${note?`<p class="note">${note}</p>`:''}`;
const PRE = t => `<pre class="cli">${esc(t)}</pre>`;
const TBL = (head, rows, acts) => `<div class="atbl" style="--n:${head.length + (acts?1:0)}"><div class="atr ath">${head.map(h=>`<span>${h}</span>`).join('')}${acts?'<span></span>':''}</div>${rows.map((r,i)=>`<div class="atr">${r.map((c,j)=>`<span class="${j===0?'a0':''}">${c}</span>`).join('')}${acts?`<span class="aac">${acts(r,i)}</span>`:''}</div>`).join('')}</div>`;
const MB = (t, msg) => `<button class="mini" data-act="toast" data-msg="${esc(msg)}">${t}</button>`;
const OK = t => `<span class="okp">${ic('check')} ${t}</span>`, WARN = t => `<span class="wnp">${ic('info')} ${t}</span>`;
const pvIcons = (ids, s={}) => { const o = {...S.set, ...s}, r = s.shape ? (SHR[s.shape] ?? o.irad) : o.irad; return `<span class="pv shape-${o.shape} ipack-${o.ipack} ish-${o.ish} ifx-${o.ifx}" style="--irad:${r}%">${ids.map(id=>icon(id)).join('')}</span>`; };

/* ---- customize ---- */
const SAMPLE = ['phone','browser','messages','camera','mail','music','notes','files'];
const czSample = (ids=SAMPLE, ip) => `<div class="czs"><div class="czsin ${ip?'pv ipack-'+ip:''} ${homeCls()} isz-${S.set.hsize} ${S.set.hlabels?'':'nolbl'}">${ids.map(id=>`<span class="ic">${icon(id)}${bdg(id)}<span class="lbl">${esc(lblOf(id))}</span></span>`).join('')}</div><small>Preview with your apps</small></div>`;
const czDock = () => `<div class="czs"><div class="czdk home ${homeCls()}"><div class="dots"><i></i><i class="on"></i><i></i><i></i></div>${dockHTML('phone')}</div><small>Preview of your dock</small></div>`;
const czFolder = () => `<div class="czs"><div class="czfr"><span class="ic"><span class="czf fp-${S.set.fprev}">${pvIcons(['browser','music','camera','mail'])}</span><span class="lbl">Daily</span></span><div class="czfo fb-${S.set.fbg}"><b>Daily</b><span>${pvIcons(['browser','music','camera','mail','notes','files'])}</span></div></div><small>Folder on the Home Screen, and opened</small></div>`;
const CZG = [
  ['Look',[['presets','Presets','img','#30b0c7','Ready-made looks in one tap'],['wall','Wallpaper','img','#ff9500','Colours, photos, per page']]],
  ['Icons',[['shape','Shape and corners','dots9','#0a84ff','Any corner radius'],['colour','Colour and tint','drop','#ff2d55','Any tint colour, even on icons that don’t support it'],['size','Size','full','#34c759','Small to extra large'],['effects','Shadow and effects','layers','#5856d6','Shadows, gloss, borders'],['badges','Notification badges','bell','#ff3b30','Number, dot or off'],['packs','Icon packs','box','#ff9f0a','Import any pack, edit its icons'],['apps','Individual app icons','pen','#8e8e93','Change any one app’s icon']]],
  ['Layout',[['names','App names','pen','#ff9500','Size, colour, shadow'],['grid','Grid','grid','#34c759','Columns, rows, spacing'],['dock','Dock','stack','#5856d6','Background, number of apps'],['pages','Pages','layers','#ff2d55','Add, remove, reorder, indicator'],['folders','Folders','box','#ff9f0a','Folder icon and background']]],
  ['Behaviour',[['gestures','Gestures','hand','#5e5ce6','Swipes, pinches, double tap'],['hidden','Hidden and private apps','lock','#8e8e93','Hide apps, private space'],['backup','Back up and restore','disk','#8e8e93','Save, restore, import from Nova']]]];
const CZN = Object.fromEntries(CZG.flatMap(g=>g[1]).map(c=>[c[0],c[1]])); CZN.packedit = 'Edit icon pack';
CZG.forEach(g=>g[1].forEach(c=>{ SUBS['hs_'+c[0]] = ['home', c[1]]; })); SUBS.hs_packedit = ['home','Edit icon pack'];
const czMain = (mode) => hPreview() + CZG.map(([g,L])=>`<div class="hdr">${g}</div><div class="grp">${L.map(c=>row({t:c[1],s:c[4],sq:[c[2],c[3]],chev:1,act:mode==='set'?'stsub':'czgo',data:mode==='set'?`data-k="hs_${c[0]}"`:`data-v="${c[0]}"`})).join('')}</div>`).join('');
const czPrev = k => k==='packedit' ? czSample(SAMPLE, (packsL().find(x=>x.id===S.pkedit)||{}).ip) : ['shape','colour','size','effects','badges','packs','apps','names','packedit'].includes(k) ? czSample() : k==='dock' ? czDock() : k==='folders' ? czFolder() : hPreview();
const packsL = () => S.packs || (S.packs = [{id:'builtin',n:'FluidOS',by:'Built in',ip:'default',cnt:'All apps'},{id:'pastel',n:'Pastel Soft',by:'Built in',ip:'pastel',cnt:'All apps'},{id:'line',n:'Linework',by:'Built in',ip:'line',cnt:'All apps'}]);
const TINTS = ['#0a84ff','#ff2d55','#ff9500','#34c759','#5e5ce6','#30b0c7','#a2845e','#8e8e93','#1c1c1e'];
const CZ = {
  presets: () => HS.style0(),
  wall: () => VP('wall', [['tide','Tide'],['dusk','Dusk'],['forest','Forest'],['graphite','Graphite'],['sunrise','Sunrise'],['photo','Photo']], v=>`<span class="wlv wall-${v}"></span>`, 'two')
    + G2([row({t:'Choose a photo',chev:1,act:'toast',data:'data-msg="Pick any image from Files or Gallery"'}),row({t:'Different wallpaper on each page',sw:'wallper'}),row({t:'Dim the wallpaper in dark mode',sw:'walldim'}),row({t:'Blur the wallpaper behind folders',sw:'wallblur'})]),
  shape: () => `<div class="sub">Shape</div>` + VP('shape', [['squircle','Rounded'],['round','Soft'],['circle','Circle'],['square','Square'],['drop','Drop'],['hex','Hexagon']], v=>pvIcons(['browser'], {shape:v}))
    + `<div class="sub">Corner radius</div><div class="grp czrad"><span class="czr0"></span><input type="range" id="irad" min="0" max="50" step="1" value="${S.set.irad}" aria-label="Corner radius"><span class="czr1"></span><b id="iradv">${S.set.irad}%</b></div><p class="note">Drag to any amount: 0% is square, 50% is a circle. Dragging switches the shape to Custom.</p>`,
  colour: () => `<div class="sub">Style</div>` + VP('ipack', [['default','Original'],['mono','Mono'],['outline','Outline'],['glass','Glass'],['dark','Dark'],['tint','Tinted']], v=>pvIcons(['browser','music','camera'], {ipack:v}), 'two')
    + `<div class="sub">Tint colour</div><div class="grp czt">${TINTS.map(c=>`<button class="tsw ${S.set.tint===c&&S.set.ipack==='tint'?'on':''}" style="background:${c}" data-act="setv" data-k="tint" data-v="${c}" aria-label="Tint ${c}"></button>`).join('')}<label class="cpick" title="Any colour"><input type="color" id="tintc" value="${S.set.tint}" aria-label="Pick any tint colour"><span>Any</span></label></div>`
    + G2([row({t:'Flip in dark mode',s:'Dark background with a coloured symbol',sw:'tintdark'})],'Tint works on every icon, even ones that weren’t made for it: FluidOS turns the icon monochrome first, then colours it.'),
  size: () => VP('hsize', [['s','Small'],['m','Medium'],['l','Large'],['xl','Extra large']], v=>`<span class="szv sz-${v}">${pvIcons(['messages'])}</span>`) + G2([row({t:'Same size in the dock',sw:'dsame'})]),
  effects: () => `<div class="sub">Shadow</div>` + VP('ish', [['none','None'],['soft','Soft'],['deep','Deep'],['long','Long'],['glow','Glow']], v=>pvIcons(['camera'], {ish:v}))
    + `<div class="sub">Effect</div>` + VP('ifx', [['none','None'],['gloss','Gloss'],['border','Border'],['inner','Inner light'],['emboss','Emboss'],['frost','Frosted']], v=>pvIcons(['music'], {ifx:v})),
  badges: () => VP('badges', [['count','Number'],['dot','Dot'],['off','Off']], v=>`<span class="pv bdg-${v}"><span class="ic">${icon('mail')}<i class="bdg">3</i></span></span>`, 'three') + G2([row({t:'Badges on folders add up',sw:'bdgsum'}),row({t:'Choose apps that show badges',chev:1})]),
  packs: () => `<div class="sub">Installed</div><div class="pkl">${packsL().map(p=>{ const on = S.set.ipack===p.ip; return `<div class="pk ${on?'on':''}"><span class="pkp">${pvIcons(['phone','browser','camera','music','mail'],{ipack:p.ip})}</span><span class="pkt"><b>${esc(p.n)}</b><small>${esc(p.by)} · ${esc(p.cnt)}</small></span><span class="pka"><button class="mini ${on?'on':''}" data-act="pkapply" data-v="${p.id}">${on?'In use':'Use'}</button><button class="mini" data-act="pkedit" data-v="${p.id}">Edit icons</button></span></div>`; }).join('')}</div>
    <button class="pkimp" data-act="pkimport">${ic('plus')}<span><b>Import an icon pack</b><small>A .zip from DeviantArt or anywhere, a folder, or a launcher pack app</small></span></button>
    <div class="sub">FluidOS recognises these automatically</div>${KV([['.zip of PNG or SVG files','Matched to apps by file name'],['Nova, ADW, Lawnchair packs (.apk)','Uses the pack’s appfilter.xml'],['Linux icon themes','freedesktop index.theme (GNOME, KDE)'],['macOS .icns, Windows .ico','Takes the largest size'],['Single images (PNG, SVG, WebP, JPG)','Cropped and fitted to your shape']],'Anything it can’t match is listed so you can match it by hand. Import works offline and nothing is uploaded.')}`,
  packedit: () => { const p = packsL().find(x=>x.id===S.pkedit) || packsL()[0], need = p.id==='neon' ? ['sketch','rides','recipes','oldgame'] : [];
    return `<div class="pkhd">${pvIcons(['phone','browser','camera','music','mail'],{ipack:p.ip})}<b>${esc(p.n)}</b><small>${esc(p.by)}</small></div>`
    + (need.length ? `<div class="sub">Needs matching (${need.length})</div><div class="grp czl">${need.map(id=>`<button class="row" data-act="aicon" data-app="${id}">${icon(id)}<span class="t">${esc(lblOf(id))}<small class="sub2">No icon in this pack. Pick one, or keep the original.</small></span><span class="v">Choose</span><span class="chev">${ic('chev')}</span></button>`).join('')}</div>` : '')
    + `<div class="sub">Every icon in this pack · tap one to change it</div><div class="pkg">${S.installed.filter(instOK).map(id=>`<button class="ic" data-act="aicon" data-app="${id}">${pvIcons([id],{ipack:p.ip})}<span class="lbl">${esc(lblOf(id))}</span></button>`).join('')}</div>`
    + G2([row({t:'Use this pack',chev:1,act:'pkapply',data:`data-v="${p.id}"`}),row({t:'Export as .zip',chev:1,act:'toast',data:`data-msg="Saved ${esc(p.n)}.zip to Documents"`}),row({t:'Rename',chev:1})],'Your changes are saved on top of the pack, so updating the pack keeps them.'); },
  apps: () => `<p class="note" style="margin-top:0">Tap any app to change its icon and name. No need to go back to the Home Screen.</p><div class="grp czl">${S.installed.filter(instOK).map(id=>`<button class="row" data-act="aicon" data-app="${id}">${icon(id)}<span class="t">${esc(lblOf(id))}${S.icn[id]?'<small class="sub2">Custom icon</small>':''}</span><span class="v">Edit</span><span class="chev">${ic('chev')}</span></button>`).join('')}</div>`,
  names: () => HS.labels(), grid: () => HS.grid(), dock: () => HS.dock(), pages: () => G2([row({t:'Edit pages',s:'Hide, delete, reorder and add pages',chev:1,act:'pgman2'})]) + HS.pages(), folders: () => HS.folders(), gestures: () => HS.gestures(), hidden: () => HS.apps(), backup: () => HS.backup()
};
const czHTML = () => { const k = S.cz, main = k==='main';
  return `<div class="czfull" role="dialog" aria-label="Customize"><div class="czh">${main?'<span></span>':`<button class="backb" data-act="czback">${ic('back')} ${k==='packedit'?'Icon packs':'Customize'}</button>`}<b>${main?'Customize':esc(CZN[k]||'')}</b><button class="eb done" data-act="czclose">Done</button></div><div class="czb" data-keep="czb">${main?czMain('ov'):czPrev(k)+(CZ[k]?CZ[k]():'')}</div></div>`; };
const czNav = (b, k) => { if (b.closest('.czfull')) { S.cz = k; S.keep.czb = 0; } else S.st.sub = 'hs_'+k; render(); const x = dev.querySelector('.czb,.det'); if (x) x.scrollTop = 0; };

/* ---- launcher ---- */
const launchBody = q => { const L = S.installed.filter(instOK).filter(id=>!q||A[id].n.toLowerCase().includes(q)), tile = id=>`<button class="ic" data-act="open" data-app="${id}">${icon(id)}<span class="lbl">${esc(lblOf(id))}</span></button>`;
  if (q) return `<div class="lgr">${L.map(tile).join('')}</div>${L.length?'':'<p class="note">No apps match</p>'}`;
  const cats = {}; L.forEach(id=>{ const c = A[id].cat||'Other'; (cats[c]=cats[c]||[]).push(id); });
  return `<div class="lsh">Suggested</div><div class="lgr">${['browser','messages','files','settings'].map(tile).join('')}</div>` + Object.keys(cats).sort().map(c=>`<div class="lsh">${esc(c)}</div><div class="lgr">${cats[c].sort((a,b)=>A[a].n.localeCompare(A[b].n)).map(tile).join('')}</div>`).join(''); };

/* ---- bridges and toolkits ---- */
const BRIDGES = [['android','Android apps','Runs Android apps in a container',['Waydroid · LineageOS 20','Waydroid · microG','Waydroid · Android 14 image','Off']],
  ['windows','Windows apps','Translates Windows calls to Linux',['Wine 10','Proton 10','Wine staging','Hangover (ARM native)','Off']],
  ['x86','x86 Linux apps','Runs PC software on this ARM chip',['FEX','Box64','Off']],
  ['x11','Old X11 apps','Shows X11 apps on Wayland',['XWayland','XWayland rootful (one window)','Full X11 session (PC only)']],
  ['portal','Desktop portals','Files, screen sharing, notifications for sandboxed apps',['xdg-desktop-portal-fluid','GTK portal','KDE portal']],
  ['theme','Theme bridge','Makes GTK, Qt, Wine and Java apps match',['Matched to FluidOS','Each toolkit’s own look']],
  ['notif','Notifications','Android and Linux notifications in one place',['Merged','Separate']],
  ['clip','Clipboard and files','Copy, paste and drag between Android, Linux and Windows apps',['Shared','Ask each time','Separate']],
  ['audio','Audio','PipeWire with PulseAudio, JACK and ALSA support',['PipeWire','PipeWire + low latency']],
  ['input','Controllers and touch','Game controllers and touch controls for every kind of app',['SDL + evdev + Android','evdev only']]];
const brv = k => { const b = BRIDGES.find(x=>x[0]===k); return S.set['br_'+k] || b[3][0]; };
const TK = [['gtk4','GNOME apps','GTK 4 and libadwaita','Text Editor','Draws its own title bar and uses a fixed style','FluidOS gives it your accent and dark mode through the portal, and swaps its window buttons to the right'],
  ['gtk3','Older GTK apps','GTK 3','Image Editor','Old grey Adwaita look, square buttons','adw-gtk3 theme plus your accent and corner radius'],
  ['qt6','KDE and Qt apps','Qt 6, Breeze style','Video Editor','Breeze blue, different spacing and fonts','FluidOS Qt style plugin: same fonts, radius, accent and window buttons'],
  ['win','Windows apps','Wine 10','Paint Shop','Classic grey Windows controls and its own title bar','Wine colour scheme generated from your theme, FluidOS title bar, your fonts'],
  ['electron','Electron apps','Chromium based','Team Chat','Custom title bar with its own buttons on the right','Forced server-side title bar, dark mode and accent passed in'],
  ['java','Java apps','Swing, Metal look','Java IDE','Metal look from the 90s','GTK look and feel plus your font and scaling'],
  ['x11','Old X11 apps','Tk or Motif','Calculator','Grey bevelled widgets, tiny fonts','Xresources from your theme and scaling, FluidOS title bar'],
  ['android','Android apps','Material You','Chatter','Material colours, Android back button','Material You colours set from your accent, back by edge swipe'],
  ['flutter','Flutter apps','Own renderer','Budget','Draws everything itself','Accent and dark mode passed in; layout stays as the app made it']];
const tkMatched = id => (S.set['tk_'+id] ?? (S.set.tkm!=='native'));
const tkWin = (t, m) => `<div class="tkw tk-${t[0]} ${m?'tkm':''}"><div class="tkt"><span class="tkb"></span><b>${t[3]}</b><span class="tkctl"><i></i><i></i><i></i></span></div><div class="tkc"><div class="tktabs"><span class="on">General</span><span>View</span></div><span class="tkf">Name <span class="tki">Riverside</span></span><span class="tkchk"><i></i> Save automatically</span><span class="tkbtns"><span class="tkbtn">Cancel</span><span class="tkbtn pri">Save</span></span></div></div>`;
const appStyleBody = () => `<div class="grp"><div class="segc"><button class="${S.set.tkm!=='native'?'on':''}" data-act="tkall" data-v="matched">Match all to FluidOS</button><button class="${S.set.tkm==='native'?'on':''}" data-act="tkall" data-v="native">Each app’s own look</button></div></div>
  <p class="note">Every kind of app FluidOS can run, side by side. Switch one to see where its style clashes and how it gets fixed.</p>
  <div class="tkg">${TK.map(t=>{ const m = tkMatched(t[0]); return `<div class="tkcard">${tkWin(t, m)}<div class="tkinfo"><b>${t[1]}</b><small>${t[2]}</small><span class="tkl"><i class="x">Clash</i>${t[4]}</span><span class="tkl"><i class="f">Fix</i>${t[5]}</span><button class="mini ${m?'on':''}" data-act="tktog" data-v="${t[0]}">${m?'Matched':'Own look'}</button></div></div>`; }).join('')}</div>`
  + G2([row({t:'Fonts for all toolkits',v:'Inter 10.5',chev:1}),row({t:'Cursor theme',v:'FluidOS',chev:1}),row({t:'Override one app',s:'Force a theme, scale or title bar for any app',chev:1})]);
const bridgesBody = () => `<p class="note" style="margin-top:0">Bridges are what let apps made for other systems run here. Each one is a swappable piece: pick a different engine, turn it off, or add new ones.</p><div class="grp">${BRIDGES.map(b=>row({t:b[1],s:b[2],v:brv(b[0]),chev:1,act:'brcyc',data:`data-k="${b[0]}"`})).join('')}</div>
  <div class="hdr">Add more bridges</div><div class="grp">${[['Darling','Run macOS command-line tools'],['Box86','32-bit x86 Linux apps'],['DOSBox Staging','DOS programs and games'],['RetroArch cores','Old consoles, as a bridge for game files']].map(x=>row({t:x[0],s:x[1],v:'Add',chev:1,act:'toast',data:`data-msg="${x[0]} added as a bridge"`})).join('')}</div>
  ${G2([row({t:'Per-app bridge settings',s:'For example Proton for one game, Wine for everything else',chev:1}),row({t:'Diagnose an app',s:'Shows which bridge it uses and what is failing',chev:1,act:'toast',data:'data-msg="Pick an app to diagnose"'}),row({t:'Make your own bridge',s:'A bridge is a small config file plus a container. Share it like an app.',chev:1})])}`;

/* ---- network sub pages ---- */
const NETSUB = {
  btdev: () => KV([['Device','Buds Pro · LE Audio earbuds'],['Address','Random (resolvable private)'],['Battery','Left 70% · Right 72% · Case 40%'],['Signal','−48 dBm'],['Codec','LC3 · 48 kHz · 96 kbps'],['Profiles','LE Audio (BAP, VCP, CSIP), A2DP, HFP, AVRCP'],['Paired','Nov 3, 2026']]) + G2([row({t:'Trusted (connect without asking)',sw:'bttrust'}),row({t:'Use for calls',sw:'btcall'}),row({t:'Use for media',sw:'btmedia'}),row({t:'Disconnect',chev:1}),row({t:'Forget this device',chev:1})]),
  cell: () => KV([['Technology','5G NSA (EN-DC)'],['Bands','n77 (3.7 GHz) + LTE B66'],['NR-ARFCN','650000',1],['PCI','312',1],['Cell ID','0x01A2B3C',1],['TAC','4021',1],['RSRP','−94 dBm'],['RSRQ','−11 dB'],['SINR','14 dB'],['MCC / MNC','310 / 001 (example)'],['IMS','Registered · VoLTE'],['IMEI','Hidden · tap to show'],['Modem firmware','g5300 (example)',1]],'FluidOS warns you if a tower forces you down to 2G or asks for your SIM identity, which is how fake cell towers work.'),
  wg: () => KV([['Interface','wg0',1],['Address','10.8.0.2/32',1],['Endpoint','vpn.example.net:51820',1],['Allowed IPs','0.0.0.0/0, ::/0',1],['DNS','10.8.0.1',1],['Last handshake','12 seconds ago'],['Transfer','Received 1.2 GB · Sent 240 MB'],['Keepalive','25 s'],['MTU','1420']]) + PRE('[Interface]\nAddress = 10.8.0.2/32\nPrivateKey = (kept in the Titan M2 security chip)\nDNS = 10.8.0.1\n\n[Peer]\nEndpoint = vpn.example.net:51820\nAllowedIPs = 0.0.0.0/0, ::/0\nPersistentKeepalive = 25') + G2([row({t:'Edit as text',chev:1}),row({t:'Export as QR code',chev:1})]),
  fwrules: () => `<div class="grp"><div class="segc"><button class="on">Home</button><button>Public</button><button>Work</button></div></div>` + TBL(['Rule','Way','Ports','Action'], [['Established connections','In','any','Allow'],['Local discovery (mDNS)','In','5353/udp','Allow'],['SSH from home network','In','22/tcp',S.set.ssh?'Allow':'Off'],['KDE Connect','In','1714–1764','Allow'],['Everything else','In','any','Block'],['Telemetry hosts (blocklist)','Out','any','Block'],['Everything else','Out','any','Allow']], (r,i)=>MB('Edit','Edit rule: '+r[0])) + G2([row({t:'Add a rule',chev:1}),row({t:'Log blocked connections',sw:'fwlog'}),row({t:'Edit nftables rules as text',chev:1})]),
  sockets: () => TBL(['Process','Proto','Address','Port'], [['systemd-resolved','udp','127.0.0.53','53'],['avahi-daemon','udp','0.0.0.0','5353'],...(S.set.ssh?[['sshd','tcp','0.0.0.0','22']]:[]),['kdeconnectd','tcp','0.0.0.0','1716']], (r)=>MB('Block','Blocked '+r[0]+' on port '+r[3]))
};

/* ---- console apps (Admin, Security Center, Flows) ---- */
const conApp = (key, title, secs, body, cls='') => { const sel = S[key], show = sel || secs[0][0][0], cur = secs.flat().find(r=>r[0]===show) || [];
  return `<div class="app settings adm ${cls} ${sel?'has-d':''}"><nav class="side" data-keep="${key}-side"><h1 class="lt">${title}</h1>${secs.map(gr=>`<div class="grp">${gr.map(r=>row({t:r[1],s:r[4]||'',sq:[r[2],r[3]],chev:1,act:'consel',data:`data-c="${key}" data-k="${r[0]}"`,sel:sel===r[0]})).join('')}</div>`).join('')}</nav>
    <section class="det" data-keep="${key}-det"><div><button class="backb nar" data-act="consel" data-c="${key}" data-k="">${ic('back')} ${title}</button><h2>${cur[1]||''}</h2>${body(show)}</div></section></div>`; };
const ADS = [[['ov','Overview','pulse','#34c759','Health at a glance'],['proc','Processes','list','#0a84ff','Task manager'],['svc','Services','layers','#5856d6','systemd units and timers'],['logs','Logs','doc','#8e8e93','System journal']],
  [['users','Users and groups','user','#ff9500'],['disk','Storage','disk','#8e8e93','Disks, snapshots, RAID'],['netw','Networking','net','#0a84ff','Interfaces, routes, DNS'],['pkg','Software','box','#ff9f0a','Packages, updates, rollback']],
  [['sched','Scheduled tasks','hour','#5e5ce6'],['virt','Containers and VMs','windows','#30b0c7'],['kern','Kernel and boot','code','#3a3a3f'],['remote','Remote management','pc','#5856d6','SSH, web console, other devices']],
  [['backup','Backups','upd','#34c759'],['offline','Offline kit','leaf','#ff2d55','Everything that works with no internet']]];
const PROCS2 = () => [['systemd','1','root',0.0,12],['phoc (compositor)','612','alex',2.1,148],['FluidShell','640','alex',1.8,186],['pipewire','702','alex',0.4,22],['NetworkManager','455','root',0.1,18],['waydroid-container','911','root',3.4,1240],...(S.set.ssh?[['sshd','780','root',0,6]]:[]),...S.procs.filter(p=>p[3]>0).map((p,i)=>[p[0],String(1200+i*37),'alex',p[2],p[3]])];
const adBody = k => { const s = S.set; switch (k) {
  case 'ov': return KV([['Device','alex-pixel7 · Pixel 7'],['System','FluidOS 1.0 (Droidian base, Debian 13)'],['Kernel','Linux 6.1 GKI'],['Uptime','3 days, 4 hours'],['Load','0.42 · 0.51 · 0.48'],['Memory','3.1 of 8 GB · zram 0.4 of 4 GB'],['Storage','41 of 128 GB']])
    + `<div class="hdr">Health</div><div class="grp">${[['Updates',OK('Up to date')],['Snapshots',OK('12, newest today')],['Firewall',OK('On')],['Failed services',OK('None')],['Storage health',OK('3% wear')],['Backups',OK('Yesterday 02:00')],['Encryption',s.encrest?OK('On'):WARN('Off')]].map(x=>`<div class="row"><span class="t">${x[0]}</span><span class="v">${x[1]}</span></div>`).join('')}</div>`
    + G2([row({t:'Open a root terminal',chev:1,act:'open',data:'data-app="terminal"'}),row({t:'Export a system report',chev:1}),row({t:'Restart',chev:1}),row({t:'Shut down',chev:1})]);
  case 'proc': return KV([['CPU','12% · 8 cores (1×3.0, 1×2.4, 2×2.35, 4×1.8 GHz)'],['Memory','3.1 GB used · 4.2 GB cached'],['Temperature','38 °C']]) + `<div class="grp"><div class="segc"><button class="on">CPU</button><button>Memory</button><button>Name</button><button>Tree</button></div></div>`
    + TBL(['Process','PID','User','CPU','Memory'], PROCS2().map(p=>[esc(p[0]),p[1],p[2],p[3]+'%',p[4]+' MB']), (r)=>MB('End','Asked '+r[0]+' to quit (SIGTERM)')+MB('⋯','Kill, pause, change priority, limit memory or pin to cores')) + G2([row({t:'Show processes from all users',sw:'allprocs'}),row({t:'Kill a process by name or PID',chev:1})]);
  case 'svc': return TBL(['Service','State','At boot'], [['NetworkManager','Running','On'],['phoc','Running','On'],['pipewire','Running','On'],['waydroid-container','Running','On'],['bluetooth','Running','On'],['ModemManager','Running','On'],['sshd',s.ssh?'Running':'Stopped',s.ssh?'On':'Off'],['cups (printing)','Stopped','Off'],['snapper-timeline.timer','Waiting','On'],['fwupd','Stopped','On demand']], (r)=>MB(r[1]==='Running'?'Stop':'Start',(r[1]==='Running'?'Stopped ':'Started ')+r[0])+MB('⋯','Restart, enable at boot, view logs, edit unit file')) + G2([row({t:'Make a service from any command',chev:1}),row({t:'Show all units (312)',chev:1})]);
  case 'logs': return `<div class="grp"><div class="segc"><button class="on">All</button><button>Warnings</button><button>Errors</button><button>This boot</button></div></div>` + `<pre class="cli log"><span class="li">17:02:11 NetworkManager: wlan0 connected to Home-5G</span><span class="li">17:01:58 phoc: output DSI-1 1080x2400@90</span><span class="lw">17:01:40 waydroid: gpu: falling back to software for one surface</span><span class="li">16:58:03 systemd: Started snapper-timeline.service</span><span class="le">16:41:12 kernel: usb 1-1: device descriptor read error -71</span><span class="li">16:40:55 sshd: Accepted publickey for alex from 192.168.1.31</span></pre>` + G2([row({t:'Follow live',sw:'logfollow'}),row({t:'Filter by app or service',chev:1}),row({t:'Keep logs for',v:'30 days',chev:1}),row({t:'Export',chev:1})]);
  case 'users': return TBL(['User','ID','Groups','Shell'], [['alex','1000','wheel, video, audio','zsh'],['guest','1001','users','bash'],['root','0','root','locked'],['waydroid','111','android','none']], (r)=>MB('Edit','Edit '+r[0])) + G2([row({t:'Add user',chev:1}),row({t:'Groups',v:'38',chev:1}),row({t:'Who can use sudo',v:'wheel',chev:1}),row({t:'Password rules',v:'12+ characters',chev:1}),row({t:'SSH keys',v:'2',chev:1})]);
  case 'disk': return TBL(['Partition','Size','Type','Mounted'], [['boot_a / boot_b','64 MB','Android boot','—'],['super','8 GB','system, vendor','/vendor'],['userdata','112 GB','LUKS2 → Btrfs','/ and /home'],['zram0','4 GB','swap (zstd)','swap'],['USB drive','64 GB','exFAT','/media/usb']], (r)=>MB('⋯','Mount, unmount, check, format or resize')) + KV([['Storage health','UFS 3.1 · 3% wear'],['Snapshots','12 (Snapper, before every update)'],['Quotas','Off']]) + G2([row({t:'Format a drive',chev:1}),row({t:'Mirror two USB drives (RAID 1)',chev:1}),row({t:'Mount a network share',chev:1}),row({t:'Check a file system',chev:1})]);
  case 'netw': return TBL(['Interface','Address','State'], [['wlan0','192.168.1.42/24','Up'],['rmnet_data0','10.64.12.9','Up'],['wg0','10.8.0.2/32',s.vpnhome?'Up':'Down'],['lo','127.0.0.1','Up']]) + PRE('default via 192.168.1.1 dev wlan0 metric 600\n10.8.0.0/24 dev wg0\n192.168.1.0/24 dev wlan0 proto kernel') + G2([row({t:'Firewall rules',chev:1,act:'gost',data:'data-k="net"'}),row({t:'Create a bridge, bond or VLAN',chev:1}),row({t:'Edit /etc/hosts',chev:1}),row({t:'Run a DHCP and DNS server',s:'For the hotspot or a USB network',chev:1})]);
  case 'pkg': return KV([['apt','FluidOS + Debian 13 · local mirror first'],['Flatpak','Flathub + local cache'],['Android','F-Droid, Google Play'],['Nix','Off (optional)']]) + TBL(['Update','From','To'], [['firefox','133.0','134.0'],['openssl','3.5.1','3.5.2'],['phoc','0.44','0.45']], ()=>MB('Hold','Held: won’t update until you allow it')) + G2([row({t:'Update history and rollback',v:'Roll back to any snapshot',chev:1}),row({t:'Install a .deb, .flatpak or .apk file',chev:1}),row({t:'Software sources',chev:1})]);
  case 'sched': return TBL(['Task','When','Last run'], [['Snapshot','Every hour','16:00'],['Backup to Home NAS','Daily 02:00','Yesterday'],['Clear old logs','Weekly','Sun'],['Check for updates','Daily, on Wi-Fi','09:12']], (r)=>MB('Run now','Started '+r[0])) + G2([row({t:'New scheduled task',s:'From a command, script or flow',chev:1}),row({t:'Cron jobs (legacy)',v:'0',chev:1})]);
  case 'virt': return TBL(['Name','Kind','State'], [['Android','Waydroid','Running'],['arch','Distrobox','Stopped'],['home-assistant','Podman','Running'],['Windows on ARM','VM (pKVM)','Stopped']], (r)=>MB(r[2]==='Running'?'Stop':'Start',(r[2]==='Running'?'Stopped ':'Started ')+r[0])) + G2([row({t:'New container',s:'Debian, Arch, Fedora, Alpine…',chev:1}),row({t:'New virtual machine',chev:1}),row({t:'Images',v:'6 · 9.1 GB',chev:1})]);
  case 'kern': return KV([['Kernel','6.1.99-android14-gki (example)',1],['Boot slot','A (B is the fallback)'],['Bootloader','Locked with the FluidOS key'],['CPU governor','schedutil']]) + PRE('console=ttynull androidboot.hardware=panther\nroot=/dev/mapper/userdata rootflags=subvol=@ lockdown=integrity') + TBL(['sysctl','Value'], [['vm.swappiness','100'],['kernel.kptr_restrict','2'],['kernel.dmesg_restrict','1'],['net.ipv4.ip_forward','0']], (r)=>MB('Edit','Edit '+r[0])) + G2([row({t:'Kernel modules',v:'184 loaded',chev:1}),row({t:'Switch boot slot',chev:1})]);
  case 'remote': return G2([row({t:'SSH server',s:s.ssh?'ssh alex@192.168.1.42':'',sw:'ssh'}),row({t:'Web console',s:'Manage this device from a browser on your network (port 9090)',sw:'webcon'}),row({t:'Your other FluidOS devices',v:'2',chev:1}),row({t:'Run an Ansible playbook',chev:1}),row({t:'Send logs to another machine',v:'Off',chev:1})]);
  case 'backup': return KV([['Where','Home NAS and USB drive'],['Tool','restic, encrypted'],['Schedule','Daily 02:00'],['Last backup','Yesterday · 1.2 GB changed']]) + G2([row({t:'Back up now',chev:1}),row({t:'Restore files',chev:1}),row({t:'Restore the whole system',chev:1}),row({t:'Check backups',chev:1})]);
  case 'offline': return `<p class="note" style="margin-top:0">FluidOS keeps working if the internet goes away for good. Everything below is stored on the device or on drives you own.</p>` + KV([['Software mirror','12.4 GB · apt and Flatpak'],['Android apps','F-Droid repo cache · 2.1 GB'],['Manuals','man pages, offline wiki snapshot'],['Wikipedia','Kiwix · on the SD card'],['Maps','Offline region · 1.6 GB'],['Time','From GPS and the cell network'],['Certificates','Your own certificate authority'],['Names','Local DNS for your network']])
    + G2([row({t:'Update from a USB drive or SD card',chev:1}),row({t:'Share updates with nearby FluidOS devices',s:'Over Wi-Fi Direct, no internet needed',sw:'p2pupd'}),row({t:'Build packages on this device',chev:1})]);
  } return ''; };
const appAdmin = () => conApp('adm', 'Admin', ADS, adBody);
const SCS = [[['check','Security checkup','shield','#34c759','Score and fixes'],['privacy','Privacy report','hand','#0a84ff','What apps did today'],['perm','Permission audit','key','#ff9500'],['vuln','Vulnerabilities','info','#ff3b30','Known issues in installed software']],
  [['scan','Network scanner','net','#5856d6','Devices on your network'],['ports','Port scanner','list','#5856d6'],['cap','Packet capture','pulse','#30b0c7'],['wifia','Wi-Fi audit','wifi','#0a84ff','Check your own network']],
  [['ids','Intrusion detection','bell','#ff3b30'],['harden','Hardening','lock','#3a3a3f'],['meta','Metadata cleaner','img','#8e8e93'],['shred','Secure erase','trash','#ff3b30']],
  [['tools','Pentest toolkit','code','#3a3a3f','nmap, Wireshark, Metasploit and more']]];
const OWN = `<p class="warnb">${ic('info')} Only scan and test networks and devices you own or have permission to test.</p>`;
const secBody = k => { const s = S.set; switch (k) {
  case 'check': return `<div class="score"><b>92</b><span>out of 100</span></div><div class="grp">${[['Encryption at rest',s.encrest?OK('On, post-quantum'):WARN('Off')],['Updates',OK('Up to date')],['Firewall',s.fw?OK('On'):WARN('Off')],['Bootloader',OK('Locked')],['Root for Android apps',s.root?WARN('On'):OK('Off')],['SSH',s.ssh?WARN('On: keys only recommended'):OK('Off')],['Location always on',WARN('2 apps')]].map(x=>`<div class="row"><span class="t">${x[0]}</span><span class="v">${x[1]}</span></div>`).join('')}</div>` + G2([row({t:'Fix everything I can',chev:1,act:'toast',data:'data-msg="2 apps changed to location while in use"'})]);
  case 'privacy': return TBL(['App','Camera','Mic','Location','Network'], [['Chatter','—','2×','—','34 MB'],['Rides','—','—','14×','2 MB'],['Browser','1×','—','—','310 MB'],['Weather','—','—','3×','1 MB']]) + KV([['Trackers blocked today','1,284'],['DNS blocklist','On · 3 lists']]);
  case 'perm': return TBL(['Permission','Apps'], [['Location (always)','Rides, Trailmap'],['Camera','Camera, Chatter, Browser'],['Microphone','Phone, Chatter'],['Files (all)','Files, Terminal'],['Network','31 apps'],['Run at startup','Transfer, Syncthing']], (r)=>MB('Review','Review: '+r[0]));
  case 'vuln': return TBL(['Software','Severity','Fixed in'], [['openssl 3.5.1','Medium','3.5.2'],['Old Game (Windows)','High','No fix: sandboxed'],['firefox 133','Low','134']], (r)=>MB(r[2].startsWith('No')?'Isolate':'Update',(r[2].startsWith('No')?'Network access removed for ':'Updating ')+r[0])) + `<p class="note">Checked offline against the local vulnerability database (updated Dec 15).</p>`;
  case 'scan': return OWN + G2([row({t:'Scan 192.168.1.0/24',s:'Finds devices and what they run',chev:1,act:'toast',data:'data-msg="Scanning your home network…"'})]) + TBL(['Device','Address','Maker','Open ports'], [['Router','192.168.1.1','Example Networks','53, 80, 443'],['Home NAS','192.168.1.20','Example Storage','22, 445'],['Alex’s Laptop','192.168.1.31','—','22'],['Smart TV','192.168.1.44','Example TV','8008, 8009'],['Unknown device','192.168.1.57','Unknown','23 (telnet)']], (r)=>MB('Details',r[0]+': OS guess, services, history'));
  case 'ports': return OWN + `<div class="grp"><div class="row"><span class="t">Target</span><span class="v mono">192.168.1.44</span></div><div class="row"><span class="t">Ports</span><span class="v">Common 1,000</span></div></div>` + TBL(['Port','Service','State'], [['8008','HTTP (cast)','Open'],['8009','Cast control','Open'],['22','SSH','Closed'],['80','HTTP','Filtered']]);
  case 'cap': return OWN + `<div class="grp"><div class="segc"><button class="on">wlan0</button><button>rmnet</button><button>wg0</button><button>usb0</button></div></div>` + `<div class="grp"><div class="row"><span class="t">Filter</span><span class="v mono">port 443</span></div></div>` + TBL(['Time','From','To','Info'], [['0.000','192.168.1.42','93.184.215.14','TLS 1.3 Client Hello'],['0.031','93.184.215.14','192.168.1.42','TLS 1.3 Server Hello'],['0.032','192.168.1.42','93.184.215.14','Application data']]) + G2([row({t:'Save as .pcapng',chev:1}),row({t:'Open in Wireshark',chev:1})]);
  case 'wifia': return OWN + `<div class="grp">${[['Security',OK('WPA3')],['WPS',OK('Off')],['Router admin password',WARN('Not checked yet')],['Look-alike networks nearby',OK('None')],['Deauthentication attacks',OK('None seen')]].map(x=>`<div class="row"><span class="t">${x[0]}</span><span class="v">${x[1]}</span></div>`).join('')}</div>` + G2([row({t:'Monitor mode',s:'Needs a USB Wi-Fi adapter that supports it',sw:'monmode'})]);
  case 'ids': return G2([row({t:'Watch network traffic for attacks',s:'Suricata rules, runs on the device',sw:'ids'}),row({t:'Watch for changed system files',sw:'aide'}),row({t:'Alert on new USB devices',sw:'usbguard'})]) + TBL(['Time','Alert'], [['Yesterday 23:14','Port scan from 192.168.1.57 (blocked)'],['Dec 12','New USB device blocked while locked']]);
  case 'harden': return G2([row({t:'Hardened memory allocator',sw:'hmalloc'}),row({t:'Kernel lockdown',sw:'klock'}),row({t:'Stop apps reading other apps’ memory (ptrace)',sw:'ptrace'}),row({t:'Random MAC address for every network',sw:'macrand'}),row({t:'Block USB data when locked',sw:'usbblock'}),row({t:'Auto-reboot after 18 h locked',sw:'autoreboot'}),row({t:'Strict firewall (block all incoming)',sw:'fwstrict'})]);
  case 'meta': return G2([row({t:'Remove location and camera details when sharing photos',sw:'exif'}),row({t:'Clean a file now',s:'Photos, PDFs, documents, audio',chev:1})]);
  case 'shred': return G2([row({t:'Securely erase a file or folder',chev:1}),row({t:'Wipe free space',chev:1}),row({t:'Erase this device',s:'Destroys the encryption keys: instant and unrecoverable',chev:1})]);
  case 'tools': return OWN + `<p class="note">Installed into an isolated container, so the tools can’t touch your personal files. About 1.8 GB, and works offline once installed.</p><div class="grp">${[['nmap','Network and port scanning'],['Wireshark','Packet analysis'],['aircrack-ng','Wi-Fi security testing'],['Metasploit','Exploit framework'],['Burp Suite Community','Web app testing (runs through FEX)'],['sqlmap','SQL injection testing'],['hashcat','Password recovery on the GPU'],['John the Ripper','Password auditing'],['Ghidra','Reverse engineering'],['radare2','Binary analysis'],['Nuclei','Vulnerability templates'],['Kismet','Wireless monitoring']].map(x=>row({t:x[0],s:x[1],v:'Install',chev:1,act:'toast',data:`data-msg="${x[0]} installed in the toolkit container"`})).join('')}</div>` + G2([row({t:'Install the whole toolkit',chev:1})]);
  } return ''; };
const appSec = () => conApp('sec', 'Security Center', SCS, secBody);
const FLOWS = [['Desk mode','#5e5ce6',['When I plug in a monitor','Turn on PC mode','Set focus to Work','Open Writer','Play “Focus” playlist']],['Leaving home','#ff9500',['When I leave Home-5G','Turn on VPN “Home”','Lock the Files app','Turn on Bluetooth']],['Photo backup','#34c759',['Every night at 02:00','If on Wi-Fi and charging','Copy new photos to Home NAS','Notify me if it fails']],['Share last screenshot','#ff2d55',['When I run it','Get the newest screenshot','Remove location details','Share to Chatter']],['Battery saver','#30b0c7',['When battery is below 20%','Lower refresh rate to 60 Hz','Pause the Android container','Turn off Discover refresh']],['Server check','#3a3a3f',['Every 15 minutes','Run ssh nas “df -h /data”','If usage is over 90%','Notify me']]];
const FLS = [[['mine','My flows','layers','#ff6b9e'],['auto','Automations','hour','#5e5ce6','Run by time, place or event'],['gallery','Gallery','grid','#ff9500'],['mods','Modules','box','#34c759','Add pieces to the OS itself']],[['blocks','Blocks','code','#0a84ff','Every action you can use'],['share','Import and share','share','#8e8e93']]];
const flowsBody = k => { switch (k) {
  case 'mine': { if (S.flowsel != null) { const f = FLOWS[S.flowsel]; return `<button class="backb" data-act="flowsel" data-v="">${ic('back')} All flows</button><div class="fled" style="--fc:${f[1]}"><h3>${f[0]}</h3>${f[2].map((b,i)=>`<button class="blk ${i===0?'trig':''}" data-act="toast" data-msg="Edit block: ${esc(b)}"><span class="bi">${ic(i===0?'hour':i===1&&b.startsWith('If')?'info':'layers')}</span>${esc(b)}</button>`).join('<span class="bcon"></span>')}<span class="bcon"></span><button class="blk add" data-act="toast" data-msg="Pick a block: apps, files, network, display, shell, web, Android, D-Bus">${ic('plus')} Add a block</button></div>` + G2([row({t:'Run now',chev:1,act:'toast',data:`data-msg="${f[0]} ran"`}),row({t:'Show as a Home Screen icon or widget',chev:1}),row({t:'Run from the terminal',v:'flow run "'+f[0]+'"'}),row({t:'Export as a shell script',chev:1})]); }
    return `<div class="flg">${FLOWS.map((f,i)=>`<button class="flt" style="--fc:${f[1]}" data-act="flowsel" data-v="${i}"><b>${f[0]}</b><small>${f[2].length} blocks</small></button>`).join('')}<button class="flt new" data-act="toast" data-msg="New flow: start with a trigger or a block">${ic('plus')}<b>New flow</b></button></div>`; }
  case 'auto': return `<div class="grp">${FLOWS.map((f,i)=>row({t:f[2][0],s:'Runs “'+f[0]+'”',sw:'fl'+i})).join('')}</div>` + G2([row({t:'New automation',s:'Time, place, Wi-Fi, Bluetooth, battery, app opened, file changed, notification, NFC tag, webhook',chev:1})]);
  case 'gallery': return `<div class="flg">${[['Morning brief','#ff9500'],['Clean Downloads weekly','#34c759'],['Wake my PC (Wake-on-LAN)','#5856d6'],['Scan a document to PDF','#0a84ff'],['Home Assistant scene','#30b0c7'],['Auto rotate for some apps','#ff2d55']].map(x=>`<button class="flt" style="--fc:${x[1]}" data-act="toast" data-msg="${x[0]} added to My flows"><b>${x[0]}</b><small>Add</small></button>`).join('')}</div>`;
  case 'mods': return `<p class="note" style="margin-top:0">Modules add pieces to FluidOS itself: status bar items, control panel tiles, widgets, search sources, lock screen items, window rules and bridges. Long-press the status bar or control panel to move them around.</p><div class="grp">${[['Network speed in the status bar','Status bar','Added'],['CPU and memory meter','Status bar','Add'],['Tailscale tile','Control panel','Added'],['Home Assistant scenes','Control panel','Add'],['Offline Wikipedia search','Search','Add'],['Tiling window rules','Windows','Add'],['Next train widget (from your own API)','Widget','Add']].map(x=>row({t:x[0],s:x[1],v:x[2],chev:1,act:'toast',data:`data-msg="${x[0]}: ${x[2]==='Added'?'settings':'added'}"`})).join('')}</div>` + G2([row({t:'Make a module',s:'No code from a flow, or QML and JavaScript',chev:1}),row({t:'Install a module from a file',chev:1}),row({t:'Bridges',chev:1,act:'gost',data:'data-k="bridges"'})]);
  case 'blocks': return `<div class="grp">${[['Apps','Open, close, send to a window, split screen'],['Files','Find, copy, zip, rename, convert'],['Network','Wi-Fi, VPN, ping, HTTP request, SSH'],['Display','PC mode, resolution, brightness, night light'],['Device','Torch, volume, focus, battery'],['Shell','Run any command or script'],['Web','Get a page, read JSON, post a webhook'],['Android','Send an intent, open an Android app'],['D-Bus','Call any app that offers D-Bus actions'],['Logic','If, repeat, wait, variables, ask me']].map(x=>row({t:x[0],s:x[1],chev:1})).join('')}</div><p class="note">Any app that offers D-Bus actions, Android intents or a command line shows up here automatically.</p>`;
  case 'share': return G2([row({t:'Import a .flow file',chev:1}),row({t:'Share a flow as a link or QR code',chev:1}),row({t:'Flows are plain text',s:'Edit them in any editor, keep them in git',chev:1})]);
  } return ''; };
const appFlows = () => conApp('flw', 'Flows', FLS, flowsBody);

const launchBtn = () => `<button class="ic lbtn" data-act="launcher" aria-label="All apps" title="All apps">${'<span class="ico lico">'+ic('dots9')+'</span>'}</button>`;
const dockHTML = (f) => {
  const stage = S.tmode==='stage';
  const dockIds = f==='tablet' ? ['phone','browser','messages','music','files','store','notes'] : DOCK_M.concat(['notes','files']).slice(0, +S.set.dockn || 4);
  const b = id => `<button class="ic" data-act="open" data-app="${id}" aria-label="${A[id].n}">${icon(id)}${bdg(id)}${stage&&winOf(id)?'<i class="run"></i>':''}</button>`;
  if (f==='phone' && stage) {
    const open = [...S.wins].sort((a,b)=>b.z-a.z).map(w=>w.app);
    const stk = `<button class="ic wstk ${S.wstack?'on':''}" data-act="wstack" aria-label="Open windows: ${open.length}" title="Open windows"><span class="ico stk">${open.slice(0,4).map(id=>icon(id)).join('')||ic('stack')}</span>${open.length?`<b class="cnt">${open.length}</b>`:''}</button>`;
    return `<div class="dock">${dockIds.map(b).join('')}<span class="sep"></span>${stk}</div>`;
  }
  const recents = f==='tablet' ? [...new Set(S.wins.map(w=>w.app))].filter(id=>!dockIds.includes(id)).slice(-3) : [];
  return `<div class="dock">${f==='tablet'?launchBtn()+'<span class="sep"></span>':''}${dockIds.map(b).join('')}${recents.length?`<span class="sep"></span>${recents.map(b).join('')}`:''}${f==='tablet'&&stage?`<span class="sep"></span><button class="ic lbtn" data-act="tg" data-k="pcmode" aria-label="PC mode" title="PC mode"><span class="ico lico">${ic('pc')}</span></button>`:''}</div>`;
};
const home = (f, d) => {
  const pages = homePages(f, d), dock = dockHTML(f);
  const eb = S.edit ? `<div class="editbar"><button class="eb" data-act="wpick">${ic('plus')} Widget</button><button class="eb" data-act="pgman">${ic('layers')} Pages</button><button class="eb ${S.hsheet?'on':''}" data-act="hsheet" aria-label="Customize the Home Screen" title="Customize">${ic('sliders')}</button><button class="eb done" data-act="hdone">Done</button></div>` : '';
  const body = `${eb}${S.disc.sheet?discSheet():''}${S.pgov?pgovHTML():''}<div class="pages" data-keep="pages">${pages.map((p,i)=>`<div class="page ${/class="wid[^"]*wpage/.test(p.slice(0,200))?'fullw':''}" aria-label="${esc((S.pgmeta[i]||['Page'])[0])}">${p}</div>`).join('')}</div>
    <div class="dots ${S.edit?'ed':''}" ${S.edit?'data-act="pgman" title="Edit pages"':''}>${pages.map((p,i)=>`<i class="${(S.pgmeta[i]||[])[1]||''}" ${S.edit?'':`data-act="pgdot" data-v="${i}"`} title="${esc((S.pgmeta[i]||['Page'])[0])}"></i>`).join('')}${S.edit?`<button class="dplus" data-act="pgadd" data-v="blank" aria-label="Add a page" title="Add a page">${ic('plus')}</button>`:''}</div>
`;
  const cls = `home ${S.edit?'edit':''} ${S.edit&&S.hsheet?'hs-open':''} isz-${S.set.hsize} ${S.set.hlabels?'':'nolbl'} ${homeCls()}`;
  return (d.h < 500 ? `<div class="${cls}"><div class="colw">${body}</div>${dock}</div>` : `<div class="${cls}">${body}${dock}</div>`) + (S.edit && S.cz ? czHTML() : '');
};

const ntile = (n) => {
  const a = A[n.app];
  return `<div class="nc ${n.live?'live':''}" data-n="${n.id}">${icon(n.app)}<span class="h"><span>${a.n.toUpperCase()}${n.live?' · LIVE':''}</span><span>${n.time}</span></span>${n.live?'<span></span>':`<button class="x" data-act="ndel" data-v="${n.id}" aria-label="Dismiss">${ic('x')}</button>`}
    <span class="b" data-act="nopen" data-v="${n.id}" style="cursor:pointer"><b>${esc(n.t)}</b>${esc(n.b)}</span>
    ${n.live?`<div class="prog"><i style="width:${n.live*100}%"></i></div>`:''}
    ${S.reply===n.id?`<form data-form="reply" data-v="${n.id}"><input id="replyin" placeholder="Reply to ${esc(n.t)}" autocomplete="off"><button class="pbtn">Send</button></form>`:n.acts.length?`<div class="acts">${n.acts.map(x=>`<button data-act="nact" data-v="${n.id}" data-x="${x}">${x}</button>`).join('')}</div>`:''}</div>`;
};
const panel = (f) => {
  const s = S.set, t = (k,g,c,lbl) => `<button class="t1 ${s[k]?'on':''}" style="--c:${c}" data-act="tg" data-k="${k}" aria-pressed="${!!s[k]}" aria-label="${lbl}" title="${lbl}">${ic(g)}</button>`;
  const a = (g,act,lbl,extra='') => `<button class="t1" data-act="${act}" ${extra} aria-label="${lbl}" title="${lbl}">${ic(g)}</button>`;
  const cc = `<div class="cc">
    <div class="conn"><button class="${s.plane?'on':''}" style="--c:#ff9500" data-act="tg" data-k="plane" aria-label="Airplane mode">${ic('plane')}</button><button class="${s.data?'on':''}" style="--c:#34c759" data-act="tg" data-k="data" aria-label="Mobile data">${ic('bars')}</button><button class="${s.wifi?'on':''}" data-act="tg" data-k="wifi" aria-label="Wi-Fi">${ic('wifi')}</button><button class="${s.bt?'on':''}" data-act="tg" data-k="bt" aria-label="Bluetooth">${ic('bt')}</button></div>
    <div class="media"><span style="display:flex;gap:.6em;align-items:center"><span class="art"></span><span class="mtx"><b>Low Tide</b>The Harbour Lights</span></span><span class="pc"><button aria-label="Previous">${ic('prev')}</button><button data-act="tg" data-k="playing" aria-label="Play or pause">${ic(s.playing?'pause':'play')}</button><button aria-label="Next">${ic('next')}</button></span><span class="out">${ic('spk')} Buds Pro</span></div>
    <div class="vs" data-vs="bright" role="slider" aria-label="Brightness" aria-valuenow="${Math.round(s.bright*100)}"><div class="fill" style="height:${s.bright*100}%"></div>${ic('sun')}</div>
    <div class="vs" data-vs="vol" role="slider" aria-label="Volume" aria-valuenow="${Math.round(s.vol*100)}"><div class="fill" style="height:${s.vol*100}%"></div>${ic('spk')}</div>
    ${t('rot','rot','#ff3b30','Rotation lock')}${t('dark','half','#111','Dark mode')}${t('night','night','#ff9500','Night light')}${t('torch','torch','#ff9500','Flashlight')}
    <button class="t1 w2 ${s.dnd?'on':''}" style="--c:#5e5ce6" data-act="tg" data-k="dnd">${ic('moon')}<span>Focus<br>${s.dnd?'Do not disturb':'Off'}</span></button><button class="t1 w2 ${s.pcmode?'on':''}" style="--c:#0a84ff" data-act="tg" data-k="pcmode">${ic('pc')}<span>PC mode<br>${s.pcmode?'1920 × 1080':'Off'}</span></button>
    ${t('hot','hot','#34c759','Hotspot')}${t('saver','leaf','#34c759','Battery saver')}${t('rec','rec','#ff3b30','Screen recording')}${a('shot','shot','Screenshot')}
    ${a('qr','toast','Scan QR code','data-msg="QR scanner opens the camera"')}<button class="t1 w2 ${S.tmode==='stage'&&f!=='desktop'?'on':''}" style="--c:#5856d6" data-act="pwin">${ic('windows')}<span>Windows<br>${f==='desktop'?'Always on':S.tmode==='stage'?'On':'Off'}</span></button>${a('gear','open','Settings','data-app="settings"')}
  </div>`;
  const nl = `<div><div class="ntitle"><span>Notifications</span>${S.notifs.filter(n=>!n.live).length?'<button data-act="nclear">Clear all</button>':''}</div><div class="nlist" style="margin-top:.6em">${S.notifs.map(ntile).join('')||'<p class="empty">No notifications</p>'}</div></div>`;
  return `<div class="ovl ${f==='desktop'?'clear':''}" data-act="close"></div><div class="panel" data-keep="panel">${cc}${nl}</div>`;
};
const lockScreen = () => {
  const date = now.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'}), desk = form()==='desktop';
  if (S.pin !== null) {
    const len = S.pin.length, n = S.pwv.length;
    return `<div class="lock"><div class="ovl" style="position:absolute"></div><div class="pin">${ic('lock')}
      ${S.pw ? `<h3>Enter password</h3><input id="pwin" type="password" value="${esc(S.pwv)}" autocomplete="off" aria-label="Password"><span class="pcount">${n} / 64 characters${n<12?` · ${12-n} more to go`:''}</span><button class="ok" data-act="unlock" ${n<12?'disabled':''}>Unlock</button>`
      : `<h3>Enter PIN</h3><div class="pdots">${Array.from({length:Math.max(4,len)},(x,i)=>`<i class="${i<len?'f':''}"></i>`).join('')}</div><span class="pcount">${len} / 12 digits${len<4?` · ${4-len} more to go`:''}</span>
      <div class="pad">${[1,2,3,4,5,6,7,8,9].map(k=>`<button data-act="key" data-v="${k}">${k}</button>`).join('')}<button class="nob" data-act="key" data-v="del">Delete</button><button data-act="key" data-v="0">0</button><button class="nob" data-act="unlock" ${len<4?'disabled style="opacity:.4"':''}>OK</button></div>`}
      <button class="lnk" data-act="pw">${S.pw?'Use PIN instead':'Use password instead'}</button><span class="fine2">Any PIN of 4 or more digits unlocks this mockup</span><button class="lnk" data-act="pincancel">Cancel</button></div></div>`;
  }
  return `<div class="lock">${statusBar(true)}<div class="lk-date">${date}</div><div class="lk-time">${timeStr()}</div>
    ${S.set.lockwid&&window.__lockWid?`<div class="lk-w">${__lockWid()}</div>`:''}
    <div class="lk-n">${S.notifs.slice(0,3).map(ntile).join('')}</div>
    <button class="fpbtn ${S.fpok?'ok':''}" data-act="fp" aria-label="Touch the fingerprint sensor to unlock">${ic('fp')}</button>
    <div class="lk-foot">${S.set.lockshortcuts&&!desk?`<button class="round ${S.set.torch?'on':''}" data-act="tg" data-k="torch" aria-label="Flashlight">${ic('torch')}</button>`:'<span></span>'}<button class="swipe" data-act="unlockstart">${desk?'Click to type your password':'Touch the sensor or swipe up'}</button>${S.set.lockshortcuts&&!desk?`<button class="round" data-act="open" data-app="camera" aria-label="Camera">${ic('camera')}</button>`:'<span></span>'}</div></div>`;
};
const switcher = () => {
  const ws = [...S.wins].sort((a,b)=>b.z-a.z);
  return `<div class="ovl" data-act="close"></div><div class="swt">${ws.length?ws.map(w=>`<div class="card"><span class="cap"><span style="display:flex;gap:.5em;align-items:center">${icon(w.app)}${A[w.app].n}</span><button data-act="wclose" data-app="${w.app}" aria-label="Close ${A[w.app].n}">${ic('x')}</button></span><div class="shot" data-act="open" data-app="${w.app}">${host(w.app)}</div></div>`).join(''):'<p class="swempty">No open apps</p>'}</div>`;
};
const SETWORDS = STS.flat().map(r=>({k:r[0],t:r[1]}));
const spot = () => `<div class="ovl" data-act="close" style="background:#0002"></div><div class="spot" role="dialog" aria-label="Search"><label class="sfield">${ic('search')}<input id="spotq" placeholder="Search apps, settings and files" value="${esc(S.q)}" autocomplete="off"></label><div class="res" id="spotres">${spotRes()}</div></div>`;
const spotRes = () => {
  const q = S.q.trim().toLowerCase();
  const apps = S.installed.filter(id=>!q || A[id].n.toLowerCase().includes(q)).slice(0, q?8:6);
  const sets = q ? SETWORDS.filter(s=>s.t.toLowerCase().includes(q)).slice(0,4) : [];
  const files = q ? Object.entries(FILES).flatMap(([loc,l])=>l.map(f=>[loc,f[0]])).filter(x=>x[1].toLowerCase().includes(q)).slice(0,4) : [];
  let first = true; const fst = () => { const r = first; first = false; return r ? 'first' : ''; };
  return `${apps.length?`<div class="hdr">${q?'Apps':'Suggested'}</div>${apps.map(id=>`<button class="row ${fst()}" data-act="open" data-app="${id}">${icon(id)}<span class="t">${A[id].n}</span><span class="v">${SRC[A[id].src]}</span></button>`).join('')}`:''}
    ${sets.length?`<div class="hdr">Settings</div>${sets.map(s=>`<button class="row ${fst()}" data-act="gost" data-k="${s.k}"><span class="sq" style="background:#8e8e93">${ic('gear')}</span><span class="t">${s.t}</span></button>`).join('')}`:''}
    ${files.length?`<div class="hdr">Files</div>${files.map(x=>`<button class="row ${fst()}" data-act="gofile" data-loc="${esc(x[0])}" data-v="${esc(x[1])}"><span class="sq" style="background:#0a84ff">${ic('doc')}</span><span class="t">${esc(x[1])}</span><span class="v">${esc(x[0])}</span></button>`).join('')}`:''}
    ${q?`<div class="hdr">Web</div><button class="row ${fst()}" data-act="toast" data-msg="Opens Browser with a web search">${icon('browser')}<span class="t">Search the web for “${esc(S.q)}”</span></button>`:''}`;
};
const PEOPLE = [['Maya','#ff9a8b','#ff5e9c'],['Leo','#5ac8fa','#0a84ff'],['Sam','#7be495','#259a5c'],['Priya','#ffd65a','#f07b1d']];
const sheet = () => `<div class="ovl" data-act="close" style="background:#0003"></div><div class="sheet" role="dialog" aria-label="Share">
  <div class="sh"><span class="thumb" style="background:linear-gradient(150deg,#ff9a6b,#ff5e7a)">${ic('img')}</span><span><b>${esc(S.share)}</b><br><span class="src">Share to people and apps</span></span><button style="margin-left:auto" data-act="close" aria-label="Close">${ic('x')}</button></div>
  <div class="people">${PEOPLE.map(p=>`<button data-act="sendto" data-v="${p[0]}"><span class="av" style="background:linear-gradient(135deg,${p[1]},${p[2]})">${p[0][0]}</span>${p[0]}</button>`).join('')}</div>
  <div class="apps">${['messages','chatter','transfer','mail','notes','writer','sketch'].map(id=>`<button data-act="sendto" data-v="${A[id].n}">${icon(id)}${A[id].n}</button>`).join('')}</div>
  <div class="grp" style="margin:0">${row({t:'Copy',act:'sendto',data:'data-v="the clipboard"'})}${row({t:'Save to Files',act:'sendto',data:'data-v="Files"'})}${row({t:'Send to my other devices',act:'sendto',data:'data-v="Alex’s Laptop"'})}</div></div>`;

/* ---------- phone and tablet ---------- */
const mobile = (f, d) => {
  if (S.locked) return lockScreen() + (S.toast?`<div class="toast">${esc(S.toast)}</div>`:'');
  let h = home(f, d);
  const stage = S.tmode==='stage';
  const top = !stage && S.cur && winOf(S.cur), light = !top;
  if (stage) h += `<div class="stage-area">${S.wins.filter(w=>!w.min).map(winHTML).join('')}</div>`;
  if (top) {
    if (false) {
    } else if (f==='tablet' && S.split && winOf(S.split) && S.split!==S.cur) {
      h += `<div class="split" style="padding:0 calc(var(--u)*.4)"><div class="pane" style="flex:${S.ratio}">${host(S.cur)}</div><div class="div" data-div="1" aria-label="Resize split"><i></i></div><div class="pane" style="flex:${1-S.ratio}">${host(S.split)}</div></div>`;
      h += `<button class="mtb" style="left:${S.ratio*50}%" data-act="mtm" aria-label="Multitasking">•••</button>`;
    } else {
      h += `<div class="appv">${host(S.cur)}</div>`;
      if (f==='tablet') h += `<button class="mtb" data-act="mtm" aria-label="Multitasking">•••</button>`;
    }
    if (f==='tablet' && S.slide && winOf(S.slide)) h += `<div class="slide"><div class="grab"><i></i></div>${host(S.slide)}</div>`;
  }
  h += statusBar(light || S.panel || S.swt);
  if (S.mtm) h += `<div class="ovl" data-act="close" style="background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none"></div><div class="mtm">${[['full','full','Full screen'],['split','splt','Split view'],['slide','slide','Slide over'],['stage','windows','Windows']].map(([v,g,l])=>`<button class="${(v==='split'&&S.split)||(v==='slide'&&S.slide)||(v==='stage'&&S.tmode==='stage')||(v==='full'&&!S.split&&S.tmode==='full')?'on':''}" data-act="mode" data-v="${v}">${ic(g)}${l}</button>`).join('')}</div>`;
  if (S.picker) h += `<div class="ovl" data-act="close"></div><div class="picker"><h3 style="margin:0">${S.picker==='split'?'Choose an app for the other side':'Choose an app to slide over'}</h3><div class="row2">${S.installed.filter(id=>id!==S.cur).map(id=>`<button class="ic" data-act="pick" data-app="${id}">${icon(id)}<span class="lbl">${A[id].n}</span></button>`).join('')}</div></div>`;
  if (S.swt) h += switcher();
  if (S.panel) h += panel(f);
  if (S.search) h += spot();
  if (S.share) h += sheet();
  if (S.launcher) h += launchHTML();
  if (S.wstack) h += wstackHTML();
  if (S.fold) h += foldHTML();
  h += common();
  if (S.qm) h += qmHTML();
  h += homebar(light && !S.panel);
  h += `<div class="backarc" id="backarc">${ic('back')}</div>`;
  return h;
};

/* ---------- desktop ---------- */
const stageBox = () => { const d = dims(), u = 15, short = d.h < 500; return {w: short ? d.w - u*7.4 : d.w, h: short ? d.h - u*2.7 : d.h - u*(2.7 + (form()==='tablet' ? 7.6 : 7.4))}; };
const snapZones = (sn, W, H, portrait) => portrait
  ? ({t:[0,0,W,Math.round(H/2)], b:[0,Math.round(H/2),W,H-Math.round(H/2)], l:[0,0,W,H], r:[0,0,W,H]})[sn]
  : ({l:[0,0,Math.round(W/2),H], r:[Math.round(W/2),0,W-Math.round(W/2),H], t:[0,0,W,H], b:[0,0,W,H]})[sn];
const winHTML = (w) => {
  const d = dims(), f = form(), top = topWin(), on = top && top.app===w.app;
  const bh = Math.round(13*4.6);
  const ph = f==='phone', A2 = stageBox();
  const ww = f==='desktop' ? Math.min(w.w,d.w) : Math.min(w.w, A2.w - (ph && !w.sn ? 16 : 0)), hh = f==='desktop' ? Math.min(w.h,d.h-60) : Math.min(w.h, ph && !w.sn ? Math.round(A2.h*.66) : A2.h);
  const x = f==='desktop' ? w.x : Math.max(-Math.round(ww*.35), Math.min(w.x, A2.w-ww+Math.round(ww*.35))), y = f==='desktop' ? w.y : Math.max(0, Math.min(w.y, A2.h-hh));
  const st = w.max ? `left:0;top:0;width:100%;height:${f==='desktop'?`calc(100% - ${bh}px)`:'100%'};z-index:${w.z};resize:none;border-radius:0` : `left:${x}px;top:${y}px;width:${ww}px;height:${hh}px;z-index:${w.z}`;
  return `<div class="win ${on?'on':''}" data-win="${w.app}" style="${st}"><div class="tb" data-drag="${w.app}"><span class="wt">${icon(w.app)}<span class="tt">${A[w.app].n}</span></span><span class="wb"><button data-act="wmin" data-app="${w.app}" aria-label="Minimise">${ic('min')}</button><button data-act="wmax" data-app="${w.app}" aria-label="Maximise">${ic(w.max?'restore':'max')}</button><button class="cl" data-act="wclose" data-app="${w.app}" aria-label="Close">${ic('x')}</button></span></div>${w.app==='writer'?'':`<div class="wmn">${MENUS.map(([m])=>`<button data-act="wmenu" data-app="${w.app}" data-m="${m}">${m}</button>`).join('')}</div>`}${host(w.app)}</div>`;
};
const MENUS = [['File',['New window','Open…','Save','—','Close window']],['Edit',['Undo','Redo','—','Cut','Copy','Paste','Select all']],['View',['Show sidebar','Zoom in','Zoom out','—','Full screen']],['Window',['Minimise','Maximise','Snap left','Snap right','—','Move to next desktop']],['Help',['Search help','Keyboard shortcuts']]];
const KEYS = {'New window':'Ctrl N','Close window':'Ctrl W',Save:'Ctrl S',Undo:'Ctrl Z',Redo:'Ctrl Shift Z',Cut:'Ctrl X',Copy:'Ctrl C',Paste:'Ctrl V','Select all':'Ctrl A','Full screen':'F11',Minimise:'Super ↓',Maximise:'Super ↑','Snap left':'Super ←','Snap right':'Super →','Move to next desktop':'Ctrl Super →'};
const menuHTML = (items, x, y, up) => `<div class="ovl" data-act="close" style="background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none"></div><div class="menu" style="left:${x}px;${up?`bottom:${y}px`:`top:${y}px`}">${items.map(i=>i==='—'?'<hr>':i.startsWith('#')?`<div class="mh">${esc(i.slice(1))}</div>`:`<button data-act="mitem" data-v="${esc(i)}">${esc(i)}${KEYS[i]?`<kbd>${KEYS[i]}</kbd>`:''}</button>`).join('')}</div>`;
const DESKDOCK = ['files','store','browser','messages','mail','music','notes','calendar','settings','chatter','terminal','monitor'];
const desktop = (d) => {
  const top = topWin(), appn = top ? A[top.app].n : 'Desktop';
  const running = [...new Set(S.wins.map(w=>w.app))].filter(id=>!DESKDOCK.includes(id));
  const nN = S.notifs.filter(n=>!n.live).length;
  let h = `<div class="desk" data-desk="1">
    <div class="dicons"><button class="dic" data-act="gofolder" data-v="Home">${ic('home')}<span>Home</span></button><button class="dic" data-act="gofolder" data-v="Trash">${ic('trash')}<span>Trash</span></button></div>
    <div class="dwl">${S.dw.map((o,i)=>{ if (o.x==null) o.x = Math.max(16, d.w - (wszOf(o.k)==='s'?190:380) - 110); return widHTML(o.k, `left:${o.x}px;top:${o.y}px`).replace(/\bit\b/,'').replace(/data-hi="[^"]*"/, `data-dw="${i}"`); }).join('')}</div>
    ${window.FLUID_NOWIN?'':S.wins.filter(w=>!w.min && w.ws===S.ws).map(winHTML).join('')}${S.snap?`<div class="snapp" style="${S.snap.css}"></div>`:''}</div>
    <div class="dbar l"><button class="lb ${S.launcher?'on':''}" data-act="launcher" aria-label="Launcher" title="Launcher (Super)">${ic('dots9')}</button><span class="wsw">${Array.from({length:S.wsn},(x,i)=>`<button class="${S.ws===i+1?'on':''}" data-act="ws" data-v="${i+1}" aria-label="Desktop ${i+1}">${i+1}</button>`).join('')}</span><button data-act="ovw" aria-label="Overview" title="Overview (Super Tab)">${ic('ovw')}</button></div>
    <div class="ddock">${DESKDOCK.map(id=>`<button class="ic" data-act="open" data-app="${id}" aria-label="${A[id].n}" title="${A[id].n}">${icon(id)}${winOf(id)?'<i class="run"></i>':''}</button>`).join('')}${running.length?`<span class="sep"></span>${running.map(id=>`<button class="ic" data-act="open" data-app="${id}" aria-label="${A[id].n}">${icon(id)}<i class="run"></i></button>`).join('')}`:''}</div>
    <div class="dbar r"><button data-act="clip" aria-label="Clipboard history" title="Clipboard (Super V)">${ic('clip')}</button><button data-act="search" aria-label="Search" title="Search (Ctrl Space)">${ic('search')}</button><button class="tray ${S.panel?'on':''}" data-act="panel" aria-label="Controls and notifications">${S.set.night?ic('night'):''}${S.set.vpnhome?'<b class="vpnb">VPN</b>':''}${S.set.wifi?ic('wifi'):ic('plane')}<span class="batt"><i></i></span><span class="pct">82%</span>${nN?`<span class="cnt">${nN}</span>`:''}</button><button class="clockb" data-act="panel"><b>${timeStr()}</b><small>${now.toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</small></button></div>`;
  if (S.launcher) h += launchHTML();
  if (S.clip) h += `<div class="ovl clear" data-act="close"></div><div class="clipp"><div class="hdr">Clipboard history</div>${S.clipItems.map(c=>`<button class="row" data-act="toast" data-msg="Pasted">${esc(c)}</button>`).join('')}<p class="note">Super V opens this anywhere. Items sync with Android apps.</p></div>`;
  if (S.ovw) h += `<div class="ovl" data-act="close"></div><div class="ovwp"><div class="wsrow">${Array.from({length:S.wsn},(x,i)=>`<button class="wst ${S.ws===i+1?'on':''}" data-act="ws" data-v="${i+1}"><span>${S.wins.filter(w=>w.ws===i+1).map(w=>icon(w.app)).join('')||'<small>Empty</small>'}</span>Desktop ${i+1}</button>`).join('')}<button class="wst add" data-act="wsadd">${ic('plus')}New desktop</button></div><div class="ovgrid">${S.wins.filter(w=>w.ws===S.ws).map(w=>`<div class="ovc"><div class="cap">${icon(w.app)}${A[w.app].n}<button data-act="wtonext" data-app="${w.app}">Move to desktop ${S.ws%S.wsn+1}</button></div><div class="shot" data-act="open" data-app="${w.app}">${host(w.app)}</div></div>`).join('')||'<p class="swempty">No windows on this desktop</p>'}</div></div>`;
  if (S.alttab) h += `<div class="alttab">${S.alttab.list.map((id,i)=>`<span class="${i===S.alttab.i?'on':''}">${icon(id)}<small>${A[id].n}</small></span>`).join('')}</div>`;
  if (S.menu) h += S.menu.k==='app' ? menuHTML([...MENUS.flatMap(([m,it])=>['#'+m,...it]),'—',`Quit ${appn}`], S.menu.x, S.menu.y, true) : menuHTML(S.menu.items, S.menu.x, S.menu.y, S.menu.up);
  if (S.ctx) h += menuHTML(S.ctx.items, S.ctx.x, S.ctx.y);
  if (S.panel) h += panel('desktop');
  if (S.search) h += spot();
  if (S.share) h += sheet();
  h += common();
  return h;
};

/* ---------- launcher, window stack, app info, icons, widgets, games ---------- */
let launchHTML = () => { const q = S.lq.toLowerCase(), f = form();
  return `<div class="ovl ${f==='desktop'?'clear':''}" data-act="close"></div><div class="launch" role="dialog" aria-label="All apps"><label class="sfield">${ic('search')}<input id="lq" placeholder="Search apps, files and settings" value="${esc(S.lq)}" autocomplete="off"></label><div class="lgrid" id="lgrid">${launchBody(q)}</div><div class="hdr">Recent files</div>${FILES.Recents.map(x=>`<button class="row" data-act="gofile" data-loc="Recents" data-v="${esc(x[0])}"><span class="sq" style="background:linear-gradient(150deg,${x[2]},${x[3]})">${ic(x[1])}</span><span class="t">${esc(x[0])}</span><span class="v">${x[6]}</span></button>`).join('')}<div class="lfoot"><span class="av" style="background:linear-gradient(135deg,#5ac8fa,#5e5ce6);width:2em;height:2em;font-size:.8em">${esc(FNI.initials)}</span><span style="flex:1">${esc(FNI.user)}</span><button data-act="lockme" aria-label="Lock">${ic('lock')}</button><button data-act="power" aria-label="Power">${ic('upd')}</button></div></div>`; };
const wstackHTML = () => { const ws = [...S.wins].sort((a,b)=>b.z-a.z);
  return `<div class="ovl clear" data-act="close"></div><div class="wstackp" role="dialog" aria-label="Open windows"><div class="hdr">Open windows</div>${ws.map(w=>`<div class="wsr">${icon(w.app)}<button class="t" data-act="open" data-app="${w.app}"><b>${A[w.app].n}</b><small>${w.min?'Minimised':'On screen'}</small></button><button class="ib" data-act="wfull" data-app="${w.app}" aria-label="Full screen">${ic('full')}</button><button class="ib" data-act="wclose" data-app="${w.app}" aria-label="Close ${A[w.app].n}">${ic('x')}</button></div>`).join('')||'<p class="note" style="margin:0">No open windows. Open an app and it appears here.</p>'}<div class="wsa"><button data-act="wtile">${ic('splt')} Tile</button><button data-act="wminall">${ic('min')} Minimise all</button><button data-act="tg" data-k="pcmode">${ic('pc')} PC mode</button><button data-act="pwin">${ic('full')} Full screen</button></div></div>`; };
const common = () => (S.info?infoHTML(S.info):'') + (S.icsheet?icHTML(S.icsheet):'') + (S.wpick?wpickHTML():'') + (S.wb?wbHTML():'') + (S.ab?abHTML():'') + (S.wcz?wczHTML():'') + (form()==='desktop'&&S.qm?qmHTML():'');
const QSH = {messages:['New message'],camera:['Take a selfie','Record video'],browser:['New private tab'],notes:['New note'],phone:['Call Maya'],music:['Play Low Tide'],maps:['Directions home'],terminal:['New tab as root']};
const qmHTML = () => { const {id, x, y} = S.qm, d = dims(), up = y > d.h*.55, left = Math.max(8, Math.min(x - 125, d.w - 258));
  const pos = `left:${left}px;${up?`bottom:${Math.round(d.h - y + 8)}px`:`top:${Math.round(y + 80)}px`}`;
  if (id.startsWith('wid:')) { const k0 = id.slice(4), c = S.cw[k0], w = WIDS[k0], ap = widApp(k0), dw = S.qm.dw, and = isAndW(k0);
    const sub = kbadge(k0) + ' ' + (c ? (c.kind==='app' ? 'for '+esc(A[c.app].n) : esc(c.sub)) : ap ? esc(A[ap].n) : 'FluidOS');
    const sizes = [['s','Small','sz1'],['m','Wide','sz2'],['l','Large','sz3']].concat(dw==null?[['page','Full page','sz4']]:[]);
    return `<div class="ovl" data-act="close"></div><div class="qm" style="${pos}"><div class="qh">${ap&&A[ap]?icon(ap):`<span class="sq" style="background:var(--acc)">${ic('widg')}</span>`}<span><b>${esc(c?c.n:w.n)}</b><small>${sub}</small></span></div><div class="grp">${row({t:'Customize',act:'wcz',data:`data-v="${id}"`,sq:['sliders','#5856d6']})}${c?row({t:c.kind==='app'?'Change what it shows':'Edit widget',act:c.kind==='app'?'abedit':'wbedit',data:`data-v="${k0}"`,sq:['pen','#8e8e93']}):''}${ap&&A[ap]?row({t:'Open '+esc(A[ap].n),act:'open',data:`data-app="${ap}"`,sq:['full','#34c759']}):''}${dw==null?row({t:'Edit Home Screen',act:'hedit',sq:['widg','#0a84ff']}):''}${row({t:dw==null?'Remove widget':'Remove from desktop',act:dw==null?'hrm':'dwrm',data:`data-v="${dw==null?id:dw}"`,sq:['trash','#ff3b30']})}</div><div class="hdr">Size</div><div class="qsz">${sizes.map(([v,l,g])=>`<button class="${wszOf(id)===v?'on':''}" data-act="${dw==null?'wsz':'dwsz'}" data-k="${id}" data-v="${v}"><i class="${g}"></i>${l}</button>`).join('')}</div></div>`; }
  const a = A[id], sh = QSH[id] || [];
  return `<div class="ovl" data-act="close"></div><div class="qm" style="${pos}"><div class="qh">${icon(id)}<span><b>${esc(lblOf(id))}</b><small>${SRC[a.src]}</small></span></div>${sh.length?`<div class="grp">${sh.map(t=>row({t,act:'toast',data:`data-msg="${t}"`})).join('')}</div>`:''}<div class="grp">${row({t:'App info',act:'ainfo',data:`data-app="${id}"`,sq:['info','#8e8e93']})}${form()!=='desktop'?row({t:'Open in a window',act:'awin',data:`data-app="${id}"`,sq:['windows','#5856d6']}):''}${a.game?row({t:'Touch controls',act:'gedit',data:`data-app="${id}"`,sq:['pad','#ff2d55']}):''}${row({t:'Change icon and name',act:'aicon',data:`data-app="${id}"`,sq:['pen','#ff9500']})}${row({t:'Widgets',v:APPWIDS(id).length?String(APPWIDS(id).length):'Make one',act:'awids',data:`data-app="${id}"`,sq:['widg','#af52de']})}${row({t:'Edit Home Screen',act:'hedit',sq:['widg','#0a84ff']})}${S.hp.items&&S.hp.items.includes(id)?row({t:'Remove from Home Screen',act:'hhide',data:`data-app="${id}"`,sq:['trash','#ff3b30']}):''}</div></div>`; };
const PKG = id => ({Android:`com.example.${id}`, Flatpak:`org.example.${A[id].n.replace(/\W/g,'')}`, Web:`https://${id}.example.app`, x86:`/opt/${id}/bin/${id} (x86-64)`, Windows:`C:\\Games\\${A[id].n.replace(/\W/g,'')}\\game.exe`, FluidOS:`org.fluidos.${A[id].n.replace(/\W/g,'')}`})[A[id].src];
const RUNT = {Android:'Android container · Android 13 (API 33)', Flatpak:'Flatpak · org.freedesktop.Platform 25.08', Web:'Web app · browser engine', x86:'FEX x86-64 translation', Windows:'Wine 10 · DXVK · prefix “Games”', FluidOS:'Native · Qt 6'};
const FROM = {Android:'Google Play', Flatpak:'Flathub', Web:'Added from Browser', x86:'Downloaded .deb (amd64)', Windows:'Installer .exe', FluidOS:'FluidOS'};
const LAUNCH = {Android:id=>`waydroid app launch com.example.${id}`, Flatpak:id=>`flatpak run ${PKG(id)}`, Web:id=>`fluid-webapp ${id}`, x86:id=>`FEXBash ${id}`, Windows:id=>`wine game.exe`, FluidOS:id=>id};
const apv = (id, k, def) => { const o = S.aps[id] || {}; return o[k] === undefined ? def : o[k]; };
const aSeg = (id, k, def, opts) => `<div class="grp"><div class="segc">${opts.map(([v,l])=>`<button class="${String(apv(id,k,def))===v?'on':''}" data-act="aset" data-app="${id}" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
const aSw = (id, k, def, t, s) => `<div class="row"><span class="t">${t}${s?`<small class="sub">${s}</small>`:''}</span><button class="sw ${apv(id,k,def)?'on':''}" data-act="atg" data-app="${id}" data-k="${k}" data-d="${def?1:0}" role="switch" aria-checked="${!!apv(id,k,def)}" aria-label="${t}"></button></div>`;
const infoHTML = (id) => { const a = A[id], src = a.src, mode = apv(id,'mode','auto'), linux = ['Flatpak','x86','FluidOS'].includes(src);
  const perms = [['Camera','Ask every time'],['Microphone','While in use'],['Location','Not allowed'],['Files and media','Allowed'],['Notifications','Allowed'],['Network','Allowed']].concat(src==='Flatpak'?[['Home folder','Read only'],['Display','Wayland'],['Sound','PipeWire']]:[]);
  return `<div class="ovl" data-act="close"></div><div class="info" role="dialog" aria-label="App info for ${a.n}"><div class="ihead">${icon(id)}<span class="t"><b>${esc(lblOf(id))}</b><small>Version 4.2.1 · ${SRC[src]}</small></span><button class="ib" data-act="close" aria-label="Close">${ic('x')}</button></div>
    <div class="iacts"><button class="pbtn" data-act="open" data-app="${id}">Open</button>${form()!=='desktop'?`<button class="pbtn ghost" data-act="awin" data-app="${id}">Open in a window</button>`:''}<button class="pbtn ghost" data-act="toast" data-msg="${a.n} stopped">Force stop</button><button class="pbtn ghost red" data-act="toast" data-msg="${src==='FluidOS'?`${a.n} is part of FluidOS. You can disable it.`:`Uninstall ${a.n}: confirm in a real build`}">${src==='FluidOS'?'Disable':'Uninstall'}</button></div>
    <div class="iscr">
    ${H('Usage')}${G2([row({t:'Notifications',v:'Allowed · 4 types',chev:1}),row({t:'Storage and cache',v:'84 MB app · 212 MB data · 31 MB cache',chev:1}),row({t:'Mobile data and Wi-Fi',v:'128 MB this month',chev:1}),row({t:'Screen time',v:'42 min today',chev:1})])}
    ${H('Battery')}${aSeg(id,'bat','opt',[['un','Unrestricted'],['opt','Optimised'],['res','Restricted']])}
    ${H('Permissions')}${G2(perms.map(([t,v])=>row({t,v,chev:1})))}
    ${H('Compatibility')}${aSeg(id,'mode','auto',[['auto','Automatic'],['fit','Force fit'],['window','Phone window'],['canvas','Desktop canvas']])}<p class="note">Automatic follows Settings › App compatibility (${S.set.compat?MODEN[S.set.cmode]:'Off'}).</p>
    ${H('Render scale')}${aSeg(id,'rs','auto',[['auto','Auto'],['1','1×'],['1.5','1.5×'],['2','2×']])}
    <div class="grp">${aSw(id,'resz',true,'Force resizable')}${aSw(id,'cur',!['Android','FluidOS','Web'].includes(src),'Mouse cursor on touch')}${aSw(id,'bg',src!=='Windows','Keep running in the background')}${row({t:'Pretend screen width',v:'Auto',chev:1})}</div>
    ${H('Game controls')}<div class="grp">${row({t:'Touch controls',v:a.game?(PRESETS[gcOf(id).preset]||{n:'Custom'}).n:'Off',chev:1,act:'gedit',data:`data-app="${id}"`})}${row({t:'Controller mapping',v:'Default',chev:1})}</div>
    ${H('Advanced')}${G2([row({t:'ID',v:esc(PKG(id))}),row({t:'Runtime',v:RUNT[src]}),row({t:'Installed from',v:FROM[src]}),row({t:'Installed',v:'3 Nov 2026'}),row({t:'Process',v:winOf(id)?'PID 4112 · 212 MB · 1.2% CPU':'Not running'}),row({t:'Launch command',v:`<code>${esc(LAUNCH[src](id))}</code>`}),row({t:'Opens by default',v:'2 kinds of link',chev:1})].concat(linux||src==='Windows'?[row({t:'Environment variables',v:'3',chev:1})]:[]).concat(src==='Android'&&S.set.root?[row({t:'Root access (su)',v:'Ask',chev:1})]:[]).concat(src==='Windows'?[row({t:'Wine settings (winecfg)',chev:1})]:[]))}
    <div class="iacts">${['Clear cache','Clear data'].map(t=>`<button class="pbtn ghost" data-act="toast" data-msg="${t}: done">${t}</button>`).join('')}</div></div></div>`; };
const GLY = ['gear','folder','bubble','phone','camera','flower','note','globe','mail','clock','sun','notes','term','book','pad','ship','heart','star','car','pot','brush','doc','pin','mic'].filter(g=>G[g]);
const GRADS = [['#5cb8ff','#1f6fe0'],['#67e47f','#1ea94a'],['#ffb14a','#ff4f7a'],['#a07bff','#6a3df0'],['#ff6b81','#f2295b'],['#3a3a3f','#0f0f12'],['#ffd65a','#ffb300'],['#5ee0d0','#169e9e'],['#fbfbfd','#c7c7cc']];
const icHTML = (id) => `<div class="ovl" data-act="close"></div><div class="sheet icsh" role="dialog" aria-label="Change icon"><div class="sh">${icon(id)}<span style="flex:1"><label class="hdr" for="icname" style="padding:0">Name on the Home Screen</label><input id="icname" class="tin" value="${esc(lblOf(id))}" autocomplete="off"></span><button data-act="close" aria-label="Close">${ic('x')}</button></div>
  <div class="hdr">Symbol</div><div class="glys">${GLY.map(g=>`<button class="${(S.icn[id]||{}).g===g?'on':''}" data-act="seticon" data-k="g" data-v="${g}" aria-label="${g}">${ic(g)}</button>`).join('')}</div>
  <div class="hdr">Colour</div><div class="glys">${GRADS.map(c=>`<button class="sw2" style="background:linear-gradient(165deg,${c[0]},${c[1]})" data-act="seticon" data-k="c" data-v="${c.join(',')}" aria-label="Colour ${c[1]}"></button>`).join('')}</div>
  <div class="hdr">Style for all apps</div>${VP('ipack', [['default','Colour'],['mono','Mono'],['outline','Outline'],['glass','Glass'],['dark','Dark'],['themed','Accent']], v=>pvIcons([id], {ipack:v}), 'two')}
  <div class="hdr">Shape for all apps</div>${VP('shape', [['squircle','Rounded'],['round','Soft'],['circle','Circle'],['square','Square'],['drop','Drop'],['hex','Hexagon']], v=>pvIcons([id], {shape:v}))}
  <div class="hdr">Make or import</div><div class="icimp">${[['img','Image or photo','PNG, JPG, WebP, SVG, ICO, ICNS'],['box','From an icon pack','Any pack you have installed'],['clip','Paste','From the clipboard'],['pen','Draw','Simple icon editor']].map(x=>`<button data-act="toast" data-msg="${x[1]}: cropped and fitted to your icon shape automatically">${ic(x[0])}<b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div>
  <div class="iacts"><button class="pbtn ghost" data-act="iconreset">Reset</button><button class="pbtn" data-act="close">Done</button></div></div>`;
/* a small, inert preview for the gallery: no nested buttons, always the small size */
const widPrev = (k, sz='s') => { const key = 'wid:'+k, had = key in S.hp.wsz, old = S.hp.wsz[key]; S.hp.wsz[key] = sz; const h = widHTML(key); if (had) S.hp.wsz[key] = old; else delete S.hp.wsz[key];
  return h.replace(/<button\b/g,'<span').replace(/<\/button>/g,'</span>').replace(/\sdata-act="[^"]*"/g,''); };
const WTABS = [['all','All'],['android','Android apps'],['linux','Linux and web'],['mine','Yours']];
const wpBody = () => { const q = S.wq.trim().toLowerCase(), t = S.wtab;
  const apps = [...new Set(Object.values(WIDS).map(w=>w.app).filter(Boolean))].filter(id=>A[id] && instOK(id));
  const okApp = id => (!S.wfor || S.wfor===id) && (t==='all' || (t==='android') === (A[id].src==='Android') && t!=='mine');
  const okW = (k, w) => !q || (w.n + ' ' + (w.app ? A[w.app].n : '')).toLowerCase().includes(q);
  const card = (k, n, sub) => `<button class="wg ${S.wsel&&S.wsel.k===k?'on':''}" data-act="wsel" data-v="${k}"><span class="wprev">${widPrev(k)}</span><span>${esc(n)}</span><span class="wgk">${kbadge(k)}${sub?`<small>${sub}</small>`:''}</span></button>`;
  let h = '';
  if (t!=='mine') {
    const sys = Object.entries(WIDS).filter(([k,w])=>(!w.app || !apps.includes(w.app)) && okW(k,w) && !S.wfor && t!=='android');
    if (sys.length) h += `<div class="wgrp"><div class="wgh"><span class="sq" style="background:var(--acc)">${ic('widg')}</span><b>FluidOS</b></div><div class="wgal">${sys.map(([k,w])=>card(k, w.n)).join('')}</div></div>`;
    apps.filter(okApp).forEach(id => { const ws = APPWIDS(id).filter(k=>okW(k, WIDS[k])); if (!ws.length) return;
      h += `<div class="wgrp"><div class="wgh">${icon(id)}<b>${esc(lblOf(id))}</b><small>${SRC[A[id].src]}${A[id].src==='Android'?' · works like any other widget':''}</small></div><div class="wgal">${ws.map(k=>card(k, WIDS[k].n)).join('')}<button class="wg wgmk" data-act="abuild" data-app="${id}"><span class="wprev wmkp">${ic('plus')}</span><span>Make another</span></button></div></div>`; });
  }
  const mine = Object.keys(S.cw).filter(k=>(!S.wfor || S.cw[k].app===S.wfor) && (!q || S.cw[k].n.toLowerCase().includes(q)));
  if ((t==='mine' || t==='all') && mine.length) h += `<div class="wgrp"><div class="wgh"><span class="sq" style="background:#ff9500">${ic('pen')}</span><b>Your widgets</b></div><div class="wgal">${mine.map(k=>card(k, S.cw[k].n, S.cw[k].kind==='app'?'For '+esc(A[S.cw[k].app].n):'From '+esc(S.cw[k].sub))).join('')}</div></div>`;
  const none = Object.keys(A).filter(id=>instOK(id) && !APPWIDS(id).length && !['settings'].includes(id) && (!S.wfor || S.wfor===id) && (t==='all' || t==='mine' || (t==='android') === (A[id].src==='Android')) && (!q || A[id].n.toLowerCase().includes(q)));
  if (none.length && t!=='mine') h += S.set.autow
    ? none.map(id=>`<div class="wgrp"><div class="wgh">${icon(id)}<b>${esc(lblOf(id))}</b><small>${SRC[A[id].src]} · no widgets of its own, so FluidOS made these</small></div><div class="wgal">${autoTpls(id).map(tp=>card('au-'+id+'-'+tp, ATPL[tp].n)).join('')}<button class="wg wgmk" data-act="abuild" data-app="${id}"><span class="wprev wmkp">${ic('pen')}</span><span>Make your own</span></button></div></div>`).join('')
    : `<div class="wgrp"><div class="wgh"><span class="sq" style="background:#8e8e93">${ic('plus')}</span><b>Apps without widgets</b><small>Make one in a few taps from what the app already shares</small></div><div class="wnone">${none.map(id=>`<button data-act="abuild" data-app="${id}">${icon(id)}<span>${esc(lblOf(id))}</span><small>Make a widget</small></button>`).join('')}</div></div>`;
  if (t==='mine' && !mine.length) h += `<p class="note">Widgets you make show up here. Tap “For any app” above to make one.</p>`;
  return h || `<p class="note">No widgets match “${esc(S.wq)}”.</p>`; };
const wdetHTML = () => { const s0 = S.wsel; if (!s0) return ''; const k = 'wid:'+s0.k, w = WIDS[s0.k] || cwOf(s0.k) || {n:'Widget'}, desk = form()==='desktop', and = isAndW(s0.k);
  const prevSz = {s:'',m:'w4',l:'w4 wl'}[s0.sz]; const saved = S.hp.wsz[k]; S.hp.wsz[k] = s0.sz; const pv = widHTML(k).replace(/\bit\b/,''); if (saved) S.hp.wsz[k] = saved; else delete S.hp.wsz[k];
  return `<div class="wdet"><div class="wdpv sz-${s0.sz}">${pv}</div><div class="wdr"><b>${esc(w.n)}</b><small>${kbadge(s0.k)} ${widApp(s0.k)&&A[widApp(s0.k)]?esc(lblOf(widApp(s0.k)))+' · ':''}${and?'resizable, follows your colours':WKIND[kindOf(s0.k)][1]}</small>
    <div class="segc">${[['s','Small'],['m','Wide'],['l','Large']].map(([v,l])=>`<button class="${s0.sz===v?'on':''}" data-act="wselsz" data-v="${v}">${l}</button>`).join('')}</div>
    <span class="wdb"><button class="pbtn ghost" data-act="wcz" data-v="${k}">${ic('sliders')} Customize</button><button class="pbtn" data-act="wadd" data-v="${s0.k}">${desk?'Add to desktop':S.wpage?'Add as a page':'Add to Home Screen'}</button></span></div></div>`; };
const wpickHTML = () => `<div class="ovl" data-act="close"></div><div class="sheet wpk" role="dialog" aria-label="Add a widget"><div class="sh"><b style="flex:1;font-size:1.15em">Add a widget</b><button data-act="close" aria-label="Close">${ic('x')}</button></div>
  <label class="sfield wpq">${ic('search')}<input id="wq" placeholder="Search widgets and apps" value="${esc(S.wq)}" autocomplete="off"></label>
  <div class="segc">${WTABS.map(([v,l])=>`<button class="${S.wtab===v?'on':''}" data-act="wtab" data-v="${v}">${l}</button>`).join('')}</div>
  <div class="wlegend">${Object.keys(WKIND).map(k=>`<span><i class="wkb wk-${k}">${WKIND[k][0]}</i>${WKIND[k][1]}</span>`).join('')}</div>
  <div class="wauto"><span>${ic('widg')}<span><b>Auto-make widgets</b><small>For every app with no widgets, from its shortcuts, notifications and media</small></span></span><button class="sw ${S.set.autow?'on':''}" data-act="tg" data-k="autow" role="switch" aria-checked="${!!S.set.autow}" aria-label="Auto-make widgets"></button></div>
  ${S.wfor?`<div class="wfor">${icon(S.wfor)}<span>Widgets for <b>${esc(lblOf(S.wfor))}</b></span><button class="eb" data-act="wfor" data-v="">Show all</button></div>`:''}
  <div class="wmk2"><button class="wmake" data-act="abuild" data-app="${S.wfor||''}">${ic('widg')}<span><b>Make one for any app</b><small>Shortcuts, its latest message, media controls and more, even if the app has no widgets</small></span>${ic('chev')}</button>
  <button class="wmake alt" data-act="wbuild">${ic('api')}<span><b>From the web or a command</b><small>A web API, a command's output or an RSS feed</small></span>${ic('chev')}</button></div>
  <div id="wpbody">${wpBody()}</div>${S.wsel?'<div style="height:12em"></div>':''}</div>${wdetHTML()}`;
/* customize any widget: look, text, and for Android widgets how FluidOS hosts them */
const wczHTML = () => { const k = S.wcz, id = k.slice(4), o = wstOf(k), w = WIDS[id] || S.cw[id] || {n:'Widget'}, and = isAndW(id), c = S.cw[id];
  const sz = wszOf(k)==='page' ? 'l' : wszOf(k);
  const pv = widHTML(k).replace(/\bit\b/,'').replace(/\bwpage\b/,'w4 wl');
  return `<div class="ovl" data-act="wczclose"></div><div class="sheet wczs" role="dialog" aria-label="Customize widget"><div class="sh"><span class="sq" style="background:var(--acc)">${ic('sliders')}</span><b style="flex:1;font-size:1.15em">Customize ${esc(w.n)} ${kbadge(id)}</b><button data-act="wczclose" aria-label="Close">${ic('x')}</button></div>
  <div class="wbg"><div class="wbf">
    <div class="hdr">Background</div><div class="segc">${WBG.map(([v,l])=>`<button class="${o.bg===v?'on':''}" data-act="wcset" data-k="bg" data-v="${v}">${l}</button>`).join('')}</div>
    <label class="hdr" for="wcrad">Corners <span id="wcradv">${o.rad}px</span></label><input type="range" id="wcrad" class="wrng" min="0" max="36" value="${o.rad}">
    <div class="hdr">Text size</div><div class="segc">${[['s','Small'],['m','Medium'],['l','Large']].map(([v,l])=>`<button class="${o.ts===v?'on':''}" data-act="wcset" data-k="ts" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="grp"><div class="row"><span class="t">Show the title</span><button class="sw ${o.ttl?'on':''}" data-act="wctg" data-k="ttl" role="switch" aria-checked="${o.ttl}" aria-label="Show the title"></button></div>
    ${and?`<div class="row"><span class="t">Use FluidOS colours<small class="sub">Recolours the Android widget’s Material You palette with your accent, light and dark</small></span><button class="sw ${o.theme?'on':''}" data-act="wctg" data-k="theme" role="switch" aria-checked="${o.theme}" aria-label="Use FluidOS colours"></button></div>`:''}
    </div>${window.__wczExtra?__wczExtra(id):''}
    ${and?`<div class="hdr">Android widget</div>${G2([row({t:'Any size',v:'On',s:'FluidOS lets every Android widget resize, even ones that ask for a fixed size'}),row({t:'Updates',v:'Every 30 min, or when the app pushes'}),row({t:'Runs in',v:'Android container, shown natively'})])}`:''}
    ${c&&c.kind==='app'?`<div class="iacts" style="padding:.2em 0 0;justify-content:flex-start"><button class="pbtn ghost" data-act="abedit" data-v="${id}">${ic('pen')} Change what it shows</button></div>`:c?`<div class="iacts" style="padding:.2em 0 0;justify-content:flex-start"><button class="pbtn ghost" data-act="wbedit" data-v="${id}">${ic('pen')} Change its source</button></div>`:''}
  </div><div class="wbp"><div class="hdr">Preview</div><div class="wczp sz-${sz}" id="wczp">${pv}</div><p class="note" style="padding:0;margin:0">Every widget has these options, from FluidOS, an Android app or one you made.</p></div></div>
  <div class="iacts"><button class="pbtn ghost" data-act="wcreset">Reset</button><button class="pbtn" data-act="wczclose">Done</button></div></div>`; };
/* make a widget for any app, from what it already shares */
const abHTML = () => { const w = S.ab, a = A[w.app], tpls = Object.keys(ATPL).filter(t=>t!=='media' || MEDIA.includes(w.app));
  const list = Object.keys(A).filter(id=>instOK(id) && id!=='settings').sort((x,y)=>(APPWIDS(x).length?1:0)-(APPWIDS(y).length?1:0));
  const all = actsOf(w.app);
  return `<div class="ovl" data-act="close"></div><div class="sheet wbld abld" role="dialog" aria-label="Make a widget for an app"><div class="sh"><b style="flex:1;font-size:1.15em">${w.edit?'Edit widget':'Make a widget for an app'}</b><button data-act="close" aria-label="Close">${ic('x')}</button></div>
  <div class="wbg"><div class="wbf">
    <div class="hdr">1 · App</div><div class="abapps">${list.map(id=>`<button class="${w.app===id?'on':''}" data-act="abset" data-k="app" data-v="${id}">${icon(id)}<span>${esc(lblOf(id))}</span>${APPWIDS(id).length?'':'<i>no widget</i>'}</button>`).join('')}</div>
    <div class="hdr">2 · What it shows</div><div class="abtpl">${tpls.map(t=>`<button class="${w.tpl===t?'on':''}" data-act="abset" data-k="tpl" data-v="${t}">${ic(ATPL[t].g)}<b>${ATPL[t].n}</b><small>${ATPL[t].d}</small></button>`).join('')}</div>
    ${w.tpl==='acts'?`<div class="hdr">Buttons (up to 4)</div><div class="grp">${all.map(t=>`<div class="row"><span class="t">${esc(t)}</span><button class="sw ${w.acts.includes(t)?'on':''}" data-act="abact" data-v="${esc(t)}" role="switch" aria-checked="${w.acts.includes(t)}" aria-label="${esc(t)}"></button></div>`).join('')}</div>`:''}
    <label class="hdr" for="abn">3 · Name</label><input id="abn" class="tin" value="${esc(w.n)}" autocomplete="off">
    <div class="hdr">Colour</div><div class="glys"><button class="sw2 ${w.color==='app'?'on':''}" style="background:linear-gradient(165deg,${a.c[0]},${a.c[1]})" data-act="abset" data-k="color" data-v="app" aria-label="App colours"></button>${WBC.map(c=>`<button class="sw2 ${w.color===c?'on':''}" style="background:${c}" data-act="abset" data-k="color" data-v="${c}" aria-label="Colour"></button>`).join('')}</div>
    <div class="hdr">Size</div><div class="segc">${[['s','Small'],['m','Wide'],['l','Large']].map(([v,l])=>`<button class="${w.sz===v?'on':''}" data-act="abset" data-k="sz" data-v="${v}">${l}</button>`).join('')}</div>
  </div><div class="wbp"><div class="hdr">Preview</div><div id="abprev" class="wczp sz-${w.sz}">${abPrev()}</div>
    <p class="note" style="margin:0;padding:0">${esc(a.n)} doesn’t need to support widgets. FluidOS builds this from ${ASRC[a.src]}. Nothing runs inside the app until you tap a button.</p></div></div>
  <div class="iacts"><button class="pbtn ghost" data-act="abexp">Export</button><button class="pbtn" data-act="abadd">${w.edit?'Save':form()==='desktop'?'Add to desktop':'Add to Home Screen'}</button></div></div>`; };
const abPrev = () => { const w = S.ab, a = {...A[w.app], ...(S.icn[w.app]||{})}; return `<div class="wid cw aw aw-${w.tpl} ${w.sz==='m'?'w4':w.sz==='l'?'w4 wl':''}" style="background:${w.color==='app'?`linear-gradient(165deg,${a.c[0]},${a.c[1]})`:w.color}">${appWidBody(w, w.sz)}</div>`; };
let wbPrev = () => { const w = S.wb; return `<div class="wid cw ${w.size==='wide'?'w4':''}" style="background:${w.color}"><span class="wsrc">${ic('api')} ${esc(w.n||'My widget')}</span><span class="big">${esc(w.x)}${esc(fakeVal(w))}</span><small>${esc(hostOf(w.u))} · every ${w.r} min</small></div>`; };
const WBC = ['linear-gradient(160deg,#f7b733,#fc4a1a)','linear-gradient(160deg,#3d9be9,#2a5fc9)','linear-gradient(160deg,#34c759,#0e9f8a)','linear-gradient(160deg,#a07bff,#6a3df0)','linear-gradient(160deg,#3a3a3f,#0f0f12)','linear-gradient(160deg,#ff6b81,#c2459b)'];
const WBL = {json:['URL','Value path (JSONPath)'],shell:['Command','Line to show'],rss:['Feed URL','Count'],ha:['Home Assistant entity','Attribute']};
let wbHTML = () => { const w = S.wb, L = WBL[w.src];
  return `<div class="ovl" data-act="close"></div><div class="sheet wbld" role="dialog" aria-label="Make a widget"><div class="sh"><b style="flex:1;font-size:1.15em">${w.edit?'Edit widget':'Make a widget'}</b><button data-act="close" aria-label="Close">${ic('x')}</button></div>
  <div class="wbg"><div class="wbf">
    <label class="hdr" for="wbn">Name</label><input id="wbn" class="tin" value="${esc(w.n)}" autocomplete="off">
    <div class="hdr">Source</div><div class="segc">${[['json','Web API'],['shell','Command'],['rss','RSS'],['ha','Home Assistant']].map(([v,l])=>`<button class="${w.src===v?'on':''}" data-act="wbset" data-k="src" data-v="${v}">${l}</button>`).join('')}</div>
    <label class="hdr" for="wbu">${L[0]}</label><input id="wbu" class="tin mono" value="${esc(w.u)}" autocomplete="off" spellcheck="false">
    <label class="hdr" for="wbp">${L[1]}</label><input id="wbp" class="tin mono" value="${esc(w.p)}" autocomplete="off" spellcheck="false">
    <label class="hdr" for="wbx">Text before the value</label><input id="wbx" class="tin" value="${esc(w.x)}" autocomplete="off">
    <div class="hdr">Refresh every</div><div class="segc">${[['5','5 min'],['15','15 min'],['60','1 hour']].map(([v,l])=>`<button class="${w.r===v?'on':''}" data-act="wbset" data-k="r" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="hdr">Size</div><div class="segc">${[['small','Small'],['wide','Wide']].map(([v,l])=>`<button class="${w.size===v?'on':''}" data-act="wbset" data-k="size" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="hdr">Colour</div><div class="glys">${WBC.map(c=>`<button class="sw2 ${w.color===c?'on':''}" style="background:${c}" data-act="wbset" data-k="color" data-v="${c}" aria-label="Colour"></button>`).join('')}</div>
  </div><div class="wbp"><div class="hdr">Preview</div><div id="wbprev">${wbPrev()}</div>
    <button class="pbtn ghost" data-act="wbtest">${ic('play')} Test the source</button>
    ${w.tested?`<pre class="json">{ "data": { "price": 64210.5,
  "change_24h": 1.8 } }</pre><p class="note" style="margin:0;padding:0">Found <b>64,210</b> at ${esc(w.p)}. API keys go in the keyring, never into the widget file.</p>`:''}
  </div></div>
  <div class="iacts"><button class="pbtn ghost" data-act="toast" data-msg="Exported as Bitcoin price.fwidget">Export</button><button class="pbtn" data-act="wbadd">${w.edit?'Save':'Add to Home Screen'}</button></div></div>`; };

/* games: touch controls that send key presses */
const PRESETS = {
  retro:{n:'Retro pad',c:[{t:'dpad',x:16,y:74,s:'m',k:'Arrows'},{t:'btn',l:'A',x:88,y:70,s:'m',k:'X'},{t:'btn',l:'B',x:75,y:82,s:'m',k:'Z'},{t:'pill',l:'Select',x:40,y:93,s:'s',k:'Shift'},{t:'pill',l:'Start',x:60,y:93,s:'s',k:'Enter'}]},
  shooter:{n:'Shooter',c:[{t:'stick',x:17,y:74,s:'l',k:'WASD'},{t:'btn',l:'Fire',x:86,y:72,s:'l',k:'Space'},{t:'btn',l:'Bomb',x:72,y:86,s:'s',k:'B'},{t:'pill',l:'Pause',x:88,y:9,s:'s',k:'Esc'}]},
  platform:{n:'Platformer',c:[{t:'btn',l:'←',x:11,y:82,s:'m',k:'Left'},{t:'btn',l:'→',x:27,y:82,s:'m',k:'Right'},{t:'btn',l:'Jump',x:87,y:76,s:'l',k:'Space'},{t:'btn',l:'Act',x:73,y:88,s:'s',k:'Ctrl'}]},
  racing:{n:'Racing',c:[{t:'btn',l:'←',x:11,y:80,s:'l',k:'Left'},{t:'btn',l:'→',x:29,y:80,s:'l',k:'Right'},{t:'btn',l:'Gas',x:87,y:72,s:'l',k:'Up'},{t:'btn',l:'Brake',x:72,y:85,s:'m',k:'Down'}]}
};
const KEYLIST = ['Space','Enter','Esc','Shift','Ctrl','Alt','Tab','Up','Down','Left','Right','Arrows','WASD','A','B','C','D','E','F','Q','R','S','W','X','Z','1','2','3','Mouse left click','Mouse right click','Gamepad A','Gamepad B','Gamepad X','Gamepad Y','Gamepad LB','Gamepad RB','Left stick','Right stick'];
const clone = o => JSON.parse(JSON.stringify(o));
const gcOf = id => S.gc[id] || (S.gc[id] = {preset: id==='oldgame'?'shooter':'retro', op:S.set.gcop, c:clone(PRESETS[id==='oldgame'?'shooter':'retro'].c)});
const ctlHTML = (c, i, ed) => { const cls = `gc gc-${c.t} sz-${c.s} ${ed&&S.gsel===i?'sel':''}`, st = `left:${c.x}%;top:${c.y}%`, map = ed ? `<small class="gmap">${esc(c.k)}${c.m&&c.m!=='tap'?' · '+c.m:''}</small>` : '';
  if (c.t==='dpad') return `<div class="${cls}" data-gc="${i}" style="${st}">${['Up','Left','Right','Down'].map(k=>`<button class="gk d-${k.toLowerCase()}" data-key="${k}" aria-label="${k}">${ic('chev')}</button>`).join('')}${map}</div>`;
  if (c.t==='stick') return `<div class="${cls}" data-gc="${i}" style="${st}"><button class="gk knob" data-key="${esc(c.k)}" aria-label="Joystick"></button>${map}</div>`;
  return `<div class="${cls}" data-gc="${i}" style="${st}"><button class="gk" data-key="${esc(c.k)}">${esc(c.l)}</button>${map}</div>`; };
const appGame = (id) => { const g = gcOf(id), ed = S.gedit===id, touch = S.input==='touch' && S.set.gcauto, sel = ed && S.gsel!==null ? g.c[S.gsel] : null;
  return `<div class="app game ${ed?'ged':''}"><div class="garea" data-garea="${id}"><div class="stars"></div>
    <span class="ship" id="ship" style="left:${S.gx*100}%">${ic('ship')}</span><span class="alien" style="left:30%;top:22%">${ic('pad')}</span><span class="alien" style="left:62%;top:30%">${ic('pad')}</span>
    <div class="ghud"><span>${A[id].n}</span><span>Score 01250</span><span id="glast">${S.glast?`Sent: ${esc(S.glast)}`:''}</span></div>
    ${touch||ed?`<div class="gctl" style="opacity:${ed?1:g.op}">${g.c.map((c,i)=>ctlHTML(c,i,ed)).join('')}</div>`:''}
    ${ed?'':`<button class="gedb" data-act="gedit" data-app="${id}">${ic('pad')} Controls</button>`}
    ${!touch&&!ed?`<span class="gnote">Keyboard connected, so touch controls are hidden</span>`:''}
  </div>${ed?`<div class="gced">
    <div class="gcrow"><b style="flex:1">Touch controls</b><button class="pbtn ghost" data-act="greset">Reset</button><button class="pbtn" data-act="gsave">Save</button></div>
    <div class="segc">${Object.entries(PRESETS).map(([k,p])=>`<button class="${g.preset===k?'on':''}" data-act="gpreset" data-v="${k}">${p.n}</button>`).join('')}<button class="${g.preset==='custom'?'on':''}" disabled>Custom</button></div>
    <div class="gcrow wrap">${[['btn','Button'],['dpad','D-pad'],['stick','Joystick'],['pill','Small button']].map(([t,l])=>`<button class="chipb" data-act="gadd" data-v="${t}">${ic('plus')} ${l}</button>`).join('')}</div>
    ${sel?`<div class="gsel"><label class="hdr" for="gckey">Sends</label><select id="gckey" class="tin">${KEYLIST.map(k=>`<option ${k===sel.k?'selected':''}>${k}</option>`).join('')}</select>
      ${sel.t==='btn'||sel.t==='pill'?`<label class="hdr" for="gclbl">Label</label><input id="gclbl" class="tin" value="${esc(sel.l)}" maxlength="6" autocomplete="off">`:''}
      <div class="hdr">Size</div><div class="segc">${[['s','Small'],['m','Medium'],['l','Large']].map(([v,l])=>`<button class="${sel.s===v?'on':''}" data-act="gset" data-k="s" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="hdr">Behaviour</div><div class="segc">${[['tap','Tap'],['hold','Hold'],['toggle','Toggle'],['turbo','Turbo']].map(([v,l])=>`<button class="${(sel.m||'tap')===v?'on':''}" data-act="gset" data-k="m" data-v="${v}">${l}</button>`).join('')}</div>
      <button class="pbtn ghost red" data-act="gdel">Delete this control</button></div>`
      :`<p class="note" style="margin:0 0 .6em">Drag a control to move it. Tap one to change its key, label, size and behaviour.</p>`}
    <div class="hdr">Opacity</div><div class="segc">${[['0.3','30%'],['0.6','60%'],['0.9','90%']].map(([v,l])=>`<button class="${String(g.op)===v?'on':''}" data-act="gop" data-v="${v}">${l}</button>`).join('')}</div>
  </div>`:''}</div>`; };

/* a desktop Linux app, forced to fit */
const appWriter = () => { const m0 = apv('writer','mode','auto'), mode = m0==='auto' ? (S.set.compat ? S.set.cmode : 'none') : m0, z = mode==='canvas'||mode==='window';
  return `<div class="app wrw cm-${mode}"><div class="wr ${z?'cmz':''}" style="${z?`width:${mode==='canvas'?1024:720}px`:''}">
    <div class="wmenu">${['File','Edit','View','Insert','Format','Tools','Window','Help'].map(m=>`<button data-act="toast" data-msg="${m} menu">${m}</button>`).join('')}<button class="mx" data-act="toast" data-msg="All menus">${ic('more')} Menus</button></div>
    <div class="wtool"><span class="fsel">Inter</span><span class="fsel">12</span><b>B</b><i>I</i><u>U</u><span class="tsep"></span>${['list','grid','img','doc'].map(g=>`<span>${ic(g)}</span>`).join('')}<span class="tsep"></span><span>${ic('search')}</span></div>
    <div class="wpage"><div class="paper"><h2>Chapter 3</h2><p>The ridge trail starts behind the old ranger station, where the gravel turns to pine needles and the town noise drops away.</p><p>By the second switchback the lake shows through the trees, flat and silver, and the climb gets quiet enough to hear your own steps.</p></div></div>
    <div class="wstat">Page 1 of 4 · 1,204 words · English (UK)</div></div>
    ${mode!=='none'?`<button class="cchip" data-act="ainfo" data-app="writer">${ic('compat')} ${MODEN[mode]} · desktop app · Change</button>`:''}</div>`; };

/* ---------- render ---------- */
let k = 1, kk = 1;
const winObs = new ResizeObserver(es => { for (const en of es) { const el = en.target, w = winOf(el.dataset.win); if (w && !w.max && el.isConnected && el.dataset.rs) { w.w = Math.round(el.offsetWidth); w.h = Math.round(el.offsetHeight); } } });
const saveScroll = () => { dev.querySelectorAll('[data-keep]').forEach(el=>{ S.keep[el.dataset.keep] = [el.scrollLeft, el.scrollTop]; }); };
const restoreScroll = () => { dev.querySelectorAll('[data-keep]').forEach(el=>{ const v = S.keep[el.dataset.keep]; if (v) { el.scrollLeft = v[0]; el.scrollTop = v[1]; } }); const c = dev.querySelector('.chat .msgs'); if (c) c.scrollTop = c.scrollHeight; };
function fitDock() {
  const dd = dev.querySelector('.ddock'), L = dev.querySelector('.dbar.l'), R = dev.querySelector('.dbar.r'); if (!dd || !L || !R) return;
  dd.style.setProperty('--dk', 1); dd.style.maxWidth = '';
  const lw = L.offsetLeft + L.offsetWidth + 8, avail = R.offsetLeft - 8 - lw; let w = dd.offsetWidth;
  if (w > avail) { dd.style.setProperty('--dk', Math.max(.6, avail / w * .98).toFixed(3)); w = dd.offsetWidth; }
  if (w > avail) dd.style.maxWidth = avail + 'px';
  dd.style.left = Math.round(lw + avail / 2) + 'px';
}
function render() {
  saveScroll();
  S.wsn = +S.set.wsnum; if (S.ws > S.wsn) S.ws = S.wsn; S.wins.forEach(w=>{ if (w.ws > S.wsn) w.ws = S.wsn; });
  const d = dims(), f = form(), dk = f === 'desktop';
  dev.className = `dev f-${f} ${d.h < 500 ? 'short' : ''} ${S.anim ? 'anim' : ''} shape-${S.set.shape} ipack-${S.set.ipack} ish-${S.set.ish} ifx-${S.set.ifx} wall-${S.set.wall} ${S.set.tintdark?'tflip':''} wb-${S.set.wbside} ${S.set.bold?'boldt':''} ${S.set.reducemotion||S.set.animspd==='0'?'still':''} ${dk && d.w < 1300 ? 'dk-tight' : ''} ${dk && d.w < 900 ? 'dk-mini' : ''}`; S.anim = false;
  dev.dataset.theme = S.set.dark ? 'dark' : S.theme;
  dev.style.width = d.w + 'px'; dev.style.height = d.h + 'px';
  dev.style.setProperty('--u', (dk ? 13 : 15) + 'px'); dev.style.setProperty('--irad', S.set.irad + '%'); dev.style.setProperty('--tint', S.set.tint);
  dev.style.setProperty('--acc', S.set.accent);
  dev.style.fontSize = ((dk ? 13 : 15) * S.text) + 'px';
  dev.style.filter = [S.set.bright < .6 ? `brightness(${.5 + .83 * S.set.bright})` : '', S.set.colorfilter ? 'grayscale(1)' : '', S.set.winddown ? 'grayscale(.9)' : ''].filter(Boolean).join(' ');
  frame.style.borderRadius = d.r + 'px';
  let h = dk ? (S.locked ? lockScreen() : desktop(d)) : mobile(f, d);
  if (d.hinge) h += '<div class="hinge"></div>';
  if (d.punch) h += '<div class="punch"></div>';
  if (S.banner) { const n = S.banner; h += `<div class="banner" data-act="nopen" data-v="${n.id}">${ntile(n)}</div>`; }
  if (S.toast && !S.locked) h += `<div class="toast" role="status">${esc(S.toast)}</div>`;
  if (S.set.night) h += `<div class="nightf n-${S.set.nightwarm}"></div>`;
  if (S.set.fps) h += `<div class="fpsc">90 fps · GPU 18%</div>`;
  if (S.flash) h += '<div class="flash"></div>';
  dev.innerHTML = h;
  restoreScroll();
  { const pg0 = dev.querySelector('.pages'); if (pg0 && !S.keep.pages && S.p1i) { pg0.scrollLeft = pg0.clientWidth * S.p1i; } if (pg0 && S.pgto != null) { pg0.scrollLeft = pg0.clientWidth * S.pgto; S.pgto = null; } }
  fitDock();
  dev.querySelectorAll('.wr.cmz').forEach(el=>{ const p = el.parentElement, s = p.clientWidth / el.offsetWidth; if (s >= 1) { el.style.width = '100%'; el.style.flex = '1'; return; } el.style.transform = `scale(${s})`; el.style.height = (p.clientHeight / s) + 'px'; });
  syncBar(); fit();
  winObs.disconnect(); dev.querySelectorAll('.win').forEach(el=>winObs.observe(el));
  const pg = dev.querySelector('.pages');
  if (pg) { const dots = dev.querySelectorAll('.dots i'); const upd = () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); dots.forEach((x,j)=>x.classList.toggle('on', i===j)); }; pg.addEventListener('scroll', upd, {passive:true}); upd(); }
  const fi = dev.querySelector('#fren,#spotq,#replyin,#pwin,#lq:not(.f-phone #lq)'); if (fi) fi.focus({preventScroll:true});
}
function fit() {
  const d = dims(), pad = 40;
  k = Math.min((stage.clientWidth - pad) / d.pw, (stage.clientHeight - pad) / d.ph, 1);
  kk = k * d.s2;
  dev.style.transform = `translate(${d.ox*k}px,${d.oy*k}px) scale(${kk})`;
  frame.style.width = d.pw * k + 'px'; frame.style.height = d.ph * k + 'px';
}
const fitObs = new ResizeObserver(fit); fitObs.observe(stage);
function syncBar() {
  $('#size').value = S.size;
  [['orient',S.orient],['input',S.input],['theme',S.theme],['text',String(S.text)]].forEach(([id,v])=>document.querySelectorAll(`#${id} button`).forEach(b=>b.classList.toggle('on', b.dataset.v===v)));
  document.documentElement.dataset.theme = S.theme;
  $('#lockbtn').textContent = S.locked ? 'Wake' : 'Lock';
}

/* ---------- toast, notifications ---------- */
let tt, bt;
const toast = (m) => { S.toast = m; render(); clearTimeout(tt); tt = setTimeout(()=>{ S.toast=''; render(); }, 2400); };
const notify = (n) => { S.notifs.splice(1, 0, n); S.banner = n; S.anim = true; render(); clearTimeout(bt); bt = setTimeout(()=>{ S.banner = null; if (S.reply!==n.id) render(); }, 5000); };
const isFront = (id) => { const f = form(); if (S.locked) return false; if (f==='desktop' || S.tmode==='stage') return topWin()?.app===id && !S.panel; return S.cur===id && !S.swt && !S.panel; };

/* ---------- harness controls ---------- */
$('#size').addEventListener('change', e => { S.size = e.target.value; const z = SIZES[S.size]; S.input = z.in; S.orient = z.w < z.h ? 'portrait' : 'landscape'; S.panel = S.mtm = false; if (S.input==='desk') S.locked = false; if (S.set.pcmode && phys().w < phys().h) S.orient = 'landscape'; keepFront(); render(); });
['orient','input','theme','text'].forEach(id => document.querySelector('#'+id).addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const v = b.dataset.v;
  if (id==='text') S.text = +v; else S[id] = v;
  if (id==='theme') S.set.dark = v==='dark';
  if (id==='input' && v==='desk') S.locked = false;
  if (id==='input' && S.set.kmwin && form()!=='desktop') {
    if (v==='desk' && S.tmode!=='stage') { S.tmode = 'stage'; S.autoStage = true; S.split = S.slide = null; S.wins.forEach(w=>{ w.max = false; }); setTimeout(()=>toast('Keyboard and mouse connected: windows on'), 0); }
    else if (v==='touch' && S.autoStage) { S.tmode = 'full'; S.autoStage = false; const t = topWin(); S.cur = t ? t.app : null; setTimeout(()=>toast('Keyboard and mouse disconnected: full screen apps'), 0); }
  }
  S.panel = S.mtm = false; S.menu = S.ctx = null; keepFront(); render();
}));
$('#lockbtn').addEventListener('click', () => { S.locked = !S.locked; S.pin = null; S.fpok = false; S.panel = S.swt = S.search = S.launcher = false; render(); });

/* ---------- actions ---------- */
const setPC = (on) => {
  S.set.pcmode = on;
  S.wins.forEach((w,i)=>{ if (w.sn) { w.sn = false; w.w = 780; w.h = 540; w.x = 60+i*36; w.y = 40+i*30; } });
  if (on) { S.prevOrient = S.orient; S.set.layout = 'desktop'; S.set.res = '1080'; S.set.scale = '100'; if (phys().w < phys().h) S.orient = 'landscape'; }
  else { S.set.layout = 'auto'; S.set.res = 'native'; if (S.prevOrient) S.orient = S.prevOrient; }
  S.panel = false; S.locked = false;
};
const back = () => {
  if (S.gedit) { S.gedit = null; S.gsel = null; render(); return; }
  if (S.wcz) { ACT.wczclose(); return; } if (S.qm || S.info || S.icsheet || S.wpick || S.wb || S.ab || S.wstack || S.launcher) { ACT.close(); return; }
  if (S.edit) { S.edit = false; render(); return; }
  if (S.panel || S.search || S.share || S.swt || S.mtm || S.picker) { ACT.close(); return; }
  if (S.cur === 'settings' && S.st.sub) { S.st.sub = null; render(); return; }
  if (S.cur === 'settings' && S.st.sel) { S.st.sel = null; render(); return; }
  if (S.cur === 'files' && S.fs.f) { S.fs.f = null; render(); return; }
  if (S.cur === 'files' && S.fs.hist.length) { S.fs.loc = S.fs.hist.pop(); render(); return; }
  if (S.cur) { goHome(); return; }
  const pg = dev.querySelector('.pages'); const home1 = pg ? pg.clientWidth * (S.p1i||0) : 0; if (pg && Math.abs(pg.scrollLeft - home1) > 4) pg.scrollTo({left:home1, behavior:'smooth'});
};
const abScroll = () => { const a = dev.querySelector('.abapps'), o = a && a.querySelector('.on'); if (o) a.scrollLeft = o.offsetLeft - a.clientWidth/2 + o.offsetWidth/2; };
/* put a new widget where it belongs: the desktop, or the Home Screen in edit mode */
const placeWid = (k) => { const f = form();
  if (f==='desktop') { S.dw.push({k, x:120 + (S.dw.length % 4) * 30, y:40 + (S.dw.length % 4) * 30}); render(); toast('Widget added to the desktop. Drag it anywhere; right-click to customize.'); return; }
  if (!S.hp.items) homeItems(); if (!S.hp.items.includes(k)) S.hp.items.unshift(k); if (S.hp.free) S.hp.pos[k] = {x:24, y:24, z:++S.hp.z};
  S.cur = null; if (S.tmode!=='stage') S.tmode = 'full'; S.edit = true; render(); toast('Widget added. Drag it anywhere.'); };
const ACT = {
  open: b => openApp(b.dataset.app),
  pick: b => { const id = b.dataset.app; ensure(id); if (S.picker==='split') { S.split = id; S.tmode='full'; } else S.slide = id; S.picker = false; render(); },
  panel: () => { S.panel = !S.panel; S.anim = S.panel; S.search = S.swt = S.launcher = S.clip = false; S.menu = null; render(); },
  close: () => { S.fold = null; S.panel = S.swt = S.search = S.mtm = S.picker = S.launcher = S.ovw = S.clip = S.wstack = S.wpick = false; S.share = S.menu = S.ctx = S.qm = S.info = S.icsheet = S.wb = S.ab = S.wsel = S.wfor = S.wcz = null; S.wq = ''; S.reply = null; S.ctxApp = null; render(); },
  search: () => { S.search = true; S.anim = true; S.q = ''; S.panel = S.launcher = false; render(); },
  tg: b => { const k2 = b.dataset.k; if (k2==='pcmode') { setPC(!S.set.pcmode); render(); return; } S.set[k2] = !S.set[k2]; if (k2==='dark') S.theme = S.set.dark?'dark':'light'; if (k2==='plane' && S.set.plane) { S.set.wifi = false; S.set.data = false; } if (k2==='rec' && S.set.rec) { render(); toast('Screen recording started'); return; } render(); },
  setv: b => { const k2 = b.dataset.k, v = b.dataset.v; S.set[k2] = v; if (k2==='shape' && SHR[v]!=null) S.set.irad = SHR[v]; if (k2==='tint') S.set.ipack = 'tint'; if (k2==='layout' || k2==='res' || k2==='scale') S.set.pcmode = S.set.layout==='desktop' && S.set.res==='1080'; if (k2==='layout' && v==='desktop') S.locked = false; render(); },
  theme: b => { S.theme = b.dataset.v; S.set.dark = S.theme==='dark'; render(); },
  text: b => { S.text = +b.dataset.v; render(); },
  stsel: b => { S.st.sel = b.dataset.k || null; S.st.sub = null; render(); },
  stsub: b => { S.st.sub = b.dataset.k || null; render(); },
  gost: b => { S.st.sel = b.dataset.k; S.st.sub = null; openApp('settings'); },
  gofile: b => { S.fs.loc = b.dataset.loc; S.fs.f = b.dataset.v; openApp('files'); },
  gofolder: b => { S.fs.loc = b.dataset.v; S.fs.f = null; openApp('files'); },
  loc: b => { if (S.fs.loc !== b.dataset.v) S.fs.hist.push(S.fs.loc); S.fs.loc = b.dataset.v; S.fs.f = null; S.fs.ren = null; S.fs.edit = false; render(); },
  fback: () => { if (S.fs.hist.length) { S.fs.loc = S.fs.hist.pop(); S.fs.f = null; render(); } },
  fop: b => { const v = b.dataset.v, L = S.fs.loc, list = FILES[L] = FILES[L] || [], f = list.find(x=>x[0]===S.fs.f) || (HID[L]||[]).find(x=>x[0]===S.fs.f);
    if (v==='hidden') { S.fs.hidden = !S.fs.hidden; render(); return; }
    if (v==='admin') { S.fs.admin = true; render(); toast('Unlocked with fingerprint for 5 minutes'); return; }
    if (v==='unadmin') { S.fs.admin = false; render(); return; }
    if (v==='term') { openApp('terminal'); toast(`Terminal opened in ${pathOf(L)}`); return; }
    if (v==='newdir') { let n = 'New folder', k2 = 2; while (list.find(x=>x[0]===n)) n = 'New folder ' + k2++; list.unshift([n,'folder','#5cb8ff','#1f6fe0','0 items','Folder','Now']); S.fs.f = n; S.fs.ren = n; render(); return; }
    if (v==='paste') { const c = S.fs.clip; if (!c) return; let n = c.item[0]; if (list.find(x=>x[0]===n)) n = n.replace(/(\.[^.]+)?$/, ' copy$1'); list.unshift([n, ...c.item.slice(1, 6), 'Now']); if (c.op==='cut') { FILES[c.from] = FILES[c.from].filter(x=>x[0]!==c.item[0]); S.fs.clip = null; } S.fs.f = n; render(); toast(c.op==='cut' ? `Moved ${n} here` : `Copied ${n} here`); return; }
    if (v==='close') { S.fs.edit = false; render(); return; }
    if (v==='save') { const t = dev.querySelector('#fedit'); if (t && f) S.fs.txt[f[0]] = t.value; S.fs.edit = false; render(); toast(`${f?f[0]:'File'} saved`); return; }
    if (!f) return;
    if (v==='copy' || v==='cut') { S.fs.clip = {op:v, from:L, item:f.slice()}; render(); toast(`${v==='cut'?'Move':'Copy'} ${f[0]}: open a folder, then Paste`); return; }
    if (v==='rename') { S.fs.ren = f[0]; render(); return; }
    if (v==='zip') { const n = f[0].replace(/\.[^.]+$/, '') + '.zip'; list.unshift([n,'box','#c7a26b','#8b6b3a',f[4],'ZIP archive','Now']); S.fs.f = n; render(); toast(`Compressed to ${n}. Also .tar.gz and .7z in More`); return; }
    if (v==='extract') { const n = f[0].replace(/\.(zip|tar\.gz|7z)$/, ''); list.unshift([n,'folder','#5cb8ff','#1f6fe0','24 items','Folder','Now']); S.fs.f = n; render(); toast(`Extracted to ${n}`); return; }
    if (v==='edit') { S.fs.edit = true; render(); return; }
    if (v==='props') { toast(`${f[0]} · ${f[4]} · ${isSys(L)?'root:root':'alex:alex'} rw-r--r-- · SHA-256 in Info`); return; }
    if (v==='del') { FILES[L] = list.filter(x=>x[0]!==f[0]); if (!isSys(L)) FILES.Trash.unshift(f); S.fs.f = null; render(); toast(isSys(L) ? `${f[0]} deleted` : `${f[0]} moved to Trash`); return; }
  },
  fview: () => { S.fs.view = S.fs.view==='list' ? 'grid' : 'list'; render(); },
  file: b => { S.fs.f = S.fs.f===b.dataset.v ? null : b.dataset.v; render(); },
  share: b => { S.share = b.dataset.v; S.anim = true; render(); },
  sendto: b => { const t = b.dataset.v; S.share = null; toast(`Shared with ${t}`); },
  sf: b => { S.store.f = b.dataset.v; render(); },
  get: b => { const id = b.dataset.app; S.installed.push(id); toast(`${A[id].n} is installing. It will appear with your apps.`); },
  toast: b => toast(b.dataset.msg),
  shot: () => { S.panel = false; S.flash = true; render(); setTimeout(()=>{ S.flash = false; toast('Screenshot saved to Pictures · Edit · Copy text'); }, 180); },
  endp: b => { const p = S.procs.splice(+b.dataset.v, 1)[0]; toast(`${p[0]} ended`); },
  ndel: b => { S.notifs = S.notifs.filter(n=>n.id!==b.dataset.v); if (S.banner && S.banner.id===b.dataset.v) S.banner = null; render(); },
  nclear: () => { S.notifs = S.notifs.filter(n=>n.live); render(); },
  nopen: b => { const n = S.notifs.find(x=>x.id===b.dataset.v) || S.banner; S.banner = null; if (n) { if (!n.live) S.notifs = S.notifs.filter(x=>x.id!==n.id); openApp(n.app); } },
  nact: b => { const n = S.notifs.find(x=>x.id===b.dataset.v), x = b.dataset.x; if (!n) return;
    if (x==='Reply') { S.reply = n.id; clearTimeout(bt); render(); return; }
    if (!n.live) S.notifs = S.notifs.filter(y=>y.id!==n.id); if (S.banner && S.banner.id===n.id) S.banner = null;
    if (x==='Open folder') { S.fs.loc='Downloads'; openApp('files'); return; }
    toast(x==='Snooze'?'Snoozed for 10 minutes':x==='Mark as read'?`Marked as read in ${A[n.app].n}`:x==='Share trip'?'Trip shared with Maya':x); },
  unlockstart: () => { S.pin = ''; S.pw = form()==='desktop'; S.pwv = ''; render(); },
  pincancel: () => { S.pin = null; render(); },
  pw: () => { S.pw = !S.pw; S.pwv = ''; S.pin = ''; render(); },
  key: b => { const v = b.dataset.v; if (v==='del') S.pin = S.pin.slice(0,-1); else if (S.pin.length < 12) S.pin += v; render(); },
  unlock: () => { const p = S.pin; if (p==='9999' && S.set.duress && S.set.duressact!=='decoy') { S.locked = false; S.pin = null; render(); toast({wipe:'Duress PIN: keys erased (simulated). To an onlooker it looked like a normal unlock.',sos:'Duress PIN: SOS sent silently (simulated)',lock:'Duress PIN: lockdown on (simulated)'}[S.set.duressact]); return; }
    S.decoy = (p==='1111' && S.set.decoy) || (p==='9999' && S.set.duress && S.set.duressact==='decoy'); S.locked = false; S.pin = null; render(); if (S.decoy) toast('Decoy Home Screen. Only this mockup tells you that.'); },
  fp: () => { S.decoy = false; S.fpok = true; render(); setTimeout(()=>{ S.locked = false; S.fpok = false; S.pin = null; render(); }, 380); },
  lockme: () => { S.locked = true; S.launcher = false; render(); },
  back: () => back(),
  recents: () => { S.swt = !S.swt; S.anim = true; render(); },
  wclose: b => closeApp(b.dataset.app),
  wmin: b => { const w = winOf(b.dataset.app); w.min = true; render(); },
  wmax: b => { const w = winOf(b.dataset.app); if (form()!=='desktop') { S.tmode = 'full'; S.cur = w.app; S.wstack = false; } else w.max = !w.max; render(); },
  wfull: b => { S.tmode = 'full'; S.cur = b.dataset.app; S.wstack = false; const w = winOf(S.cur); w.min = false; render(); },
  pwin: () => { const f = form(); S.panel = S.wstack = false; if (f==='desktop') { toast('The desktop always uses windows'); return; }
    if (S.tmode==='stage') { S.tmode = 'full'; const t = topWin(); S.cur = t ? t.app : null; render(); toast('Windows off'); }
    else { S.tmode = 'stage'; S.split = S.slide = null; S.wins.forEach(w=>{ w.max = false; }); render(); toast('Windows on'); } },
  libtab: b => { S.libtab = b.dataset.v; render(); },
  libview: () => { S.libview = S.libview==='list' ? 'folders' : 'list'; render(); },
  fopen: b => { S.fold = b.dataset.v; S.anim = true; render(); },
  fnew: () => { const n = 'Folder ' + (S.cfold.length + 1); S.cfold.push({n, apps:['notes','files']}); S.fold = n; S.anim = true; render(); toast('New folder. Add apps or drag them in.'); },
  wstack: () => { S.wstack = !S.wstack; S.launcher = false; S.anim = true; render(); },
  wtile: () => { const d = dims(), B = stageBox(), ws = S.wins.filter(w=>!w.min), n = ws.length || 1, top = 0, avail = B.h, f = form();
    ws.forEach((w,i)=>{ w.max = false; w.sn = true; if (f==='phone') { w.x = 0; w.w = B.w; w.h = Math.floor(avail/n); w.y = top + i*w.h; } else { w.y = 0; w.h = avail; w.w = Math.floor(B.w/n); w.x = i*w.w; } });
    S.wstack = false; render(); },
  wminall: () => { S.wins.forEach(w=>{ w.min = true; }); S.wstack = false; render(); },
  hedit: () => { S.qm = null; S.info = null; if (form()==='desktop') { toast('The Home Screen is on phones and tablets. Switch the layout to try it.'); render(); return; } S.cur = null; if (S.tmode!=='stage') S.tmode = 'full'; S.edit = true; S.anim = true; render(); },
  hdone: () => { S.edit = false; S.hsheet = false; S.pgov = false; S.cz = null; render(); },
  dtab: b => { S.disc.tab = b.dataset.v; S.disc.menu = null; render(); },
  dsheet: () => { S.disc.sheet = true; S.disc.menu = null; S.anim = true; render(); },
  dclose: () => { S.disc.sheet = false; render(); },
  dtopic: b => { const T = S.disc.topics, v = b.dataset.v, i = T.indexOf(v); if (i >= 0) T.splice(i, 1); else T.push(v); if (!T.includes(S.disc.tab) && !['For you','Saved'].includes(S.disc.tab)) S.disc.tab = 'For you'; render(); },
  dlayout: b => { S.disc.layout = b.dataset.v; render(); },
  dmenu: b => { const v = +b.dataset.v; S.disc.menu = S.disc.menu===v ? null : v; render(); },
  dsave: b => { const v = +b.dataset.v, L = S.disc.saved, i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else { L.push(v); toast('Saved. Find it under Saved.'); } render(); },
  dlike: b => { const v = +b.dataset.v, L = S.disc.liked, i = L.indexOf(v); if (i >= 0) L.splice(i, 1); else { L.push(v); toast('You will see more like this'); } render(); },
  dhide: b => { S.disc.hide.push(+b.dataset.v); S.disc.menu = null; render(); toast('Hidden. You will see fewer stories like this.'); },
  dless: b => { const x = FEED.find(y=>y.id===+b.dataset.v); FEED.filter(y=>y.s===x.s).forEach(y=>S.disc.hide.push(y.id)); S.disc.menu = null; render(); toast(`Showing less from ${x.s}`); },
  dmore: b => { const x = FEED.find(y=>y.id===+b.dataset.v); if (!S.disc.topics.includes(x.tp)) S.disc.topics.push(x.tp); S.disc.tab = x.tp; S.disc.menu = null; render(); },
  dsrc: () => { S.disc.menu = null; S.disc.sheet = true; render(); },
  dopen: b => { const x = FEED.find(y=>y.id===+b.dataset.v); toast(x.k==='vid' ? 'Plays in the video player' : x.k==='post' ? 'Opens the post in Mastodon' : x.k==='score' ? 'Live score widget: long-press to pin it' : S.set.dreader ? 'Opens in reader view' : 'Opens in Browser'); },
  pgman: () => { S.pgman = true; S.anim = true; render(); },
  pgclose: () => { S.pgman = false; render(); },
  pghide: b => { const v = b.dataset.v; if (v==='disc') S.set.htoday = !S.set.htoday; else if (v.startsWith('wid:')) { S.hp.wsz[v] = 's'; toast('Widget moved back onto Page 1'); } else if (v.startsWith('b')) { S.hp.blank--; } else S.hp.hide[v] = !S.hp.hide[v]; render(); },
  pgdel: b => { const v = b.dataset.v; if (v.startsWith('wid:')) { S.hp.items = S.hp.items.filter(x=>x!==v); delete S.hp.wsz[v]; } else if (v.startsWith('b')) S.hp.blank = Math.max(0, S.hp.blank - 1); render(); toast('Page deleted'); },
  pgadd: b => { const v = b.dataset.v; if (v==='blank') S.hp.blank++; if (v==='disc') S.set.htoday = true; if (v==='lib') S.hp.hide.lib = false; if (v==='widget') { S.pgman = false; S.wpick = true; S.wpage = true; render(); toast('Pick a widget. It gets its own page.'); return; } render(); toast('Page added'); },
  hpreset: b => { const o = HPRESETS[+b.dataset.v]; Object.assign(S.set, {hcols:'auto',lblsize:'m',lblcol:'white',ishadow:true,hlabels:true}, o[1]); S.set.irad = SHR[S.set.shape] ?? S.set.irad; S.set.ish = o[1].ishadow===false ? 'none' : 'soft'; S.set.ifx = 'none'; render(); toast(`${o[0]} applied. Change anything below.`); },
  cyc: b => { const k = b.dataset.k, L = GEST.act.filter(x=>!['app','cmd'].includes(x[0])), i = L.findIndex(x=>x[0]===S.set[k]); S.set[k] = L[(i+1) % L.length][0]; render(); },
  pgman2: () => { S.cur = null; S.edit = true; S.pgman = true; S.anim = true; render(); },
  pgman: () => { S.pgov = true; S.hsheet = false; S.anim = true; render(); },
  pgman2: () => { S.cur = null; S.edit = true; S.pgov = true; S.anim = true; render(); },
  pgovclose: () => { S.pgov = false; render(); },
  pghide: b => { const v = b.dataset.v; if (v==='p1') return; if (v==='disc') S.set.htoday = !S.set.htoday; else S.hp.hide[v] = !S.hp.hide[v]; render(); },
  pgdel: b => { const v = b.dataset.v; if (v==='p1') return; if (v.startsWith('wid:')) { S.hp.items = S.hp.items.filter(x=>x!==v); delete S.hp.wsz[v]; } else if (v.startsWith('b')) S.hp.bl = S.hp.bl.filter(x=>'b'+x!==v); else { S.hp.gone[v] = true; if (v==='disc') S.set.htoday = false; } delete S.hp.hide[v]; render(); toast('Page deleted. Add it back from the bottom of this screen.'); },
  pgrest: b => { const v = b.dataset.v; delete S.hp.gone[v]; if (v==='disc') S.set.htoday = true; render(); },
  pgadd: b => { if (b.dataset.v==='widget') { S.pgov = false; S.wpick = true; S.wpage = true; render(); toast('Pick a widget. It gets its own page.'); return; }
    const id = ++S.hp.bn, k = 'b'+id; S.hp.bl.push(id); render(); if (!S.pgov) { const i = S.allPages.filter(x=>!x.hid).findIndex(x=>x.k===k), pg = dev.querySelector('.pages'); if (pg && i >= 0) { pg.style.scrollSnapType = 'none'; pg.scrollLeft = pg.clientWidth*i; pg.style.scrollSnapType = ''; } } toast('Page added'); },
  hsheet: () => { S.cz = 'main'; S.pgov = false; S.keep.czb = 0; S.anim = true; render(); },
  hsclose: () => { S.hsheet = false; render(); },
  hstab: b => { S.hstab = b.dataset.v; S.keep.hsbody = 0; render(); const hb = dev.querySelector('.hsbody'); if (hb) hb.scrollTop = 0; },
  czgo: b => { S.cz = b.dataset.v; S.keep.czb = 0; render(); const x = dev.querySelector('.czb'); if (x) x.scrollTop = 0; },
  czback: () => { S.cz = S.cz==='packedit' ? 'packs' : 'main'; S.keep.czb = 0; render(); },
  czclose: () => { S.cz = null; render(); },
  pkapply: b => { const p = packsL().find(x=>x.id===b.dataset.v); S.set.ipack = p.ip; render(); toast(`${p.n} applied`); },
  pkedit: b => { S.pkedit = b.dataset.v; czNav(b, 'packedit'); },
  pkimport: b => { const L = packsL(); if (!L.find(x=>x.id==='neon')) L.push({id:'neon',n:'Neon Glow',by:'Imported from neon-glow.zip',ip:'neon',cnt:'142 icons · 24 of 28 apps matched'}); S.pkedit = 'neon'; czNav(b, 'packedit'); toast('neon-glow.zip: 142 PNG icons and an appfilter.xml found. 24 of 28 apps matched.'); },
  cyc2: b => { const k = b.dataset.k, O = {duressact:['wipe','decoy','sos','lock']}[k]; S.set[k] = O[(O.indexOf(S.set[k])+1) % O.length]; render(); },
  brcyc: b => { const k = b.dataset.k, L = BRIDGES.find(x=>x[0]===k)[3], i = L.indexOf(brv(k)); S.set['br_'+k] = L[(i+1) % L.length]; render(); },
  tkall: b => { S.set.tkm = b.dataset.v; TK.forEach(t=>{ delete S.set['tk_'+t[0]]; }); render(); },
  tktog: b => { const id = b.dataset.v; S.set['tk_'+id] = !tkMatched(id); render(); },
  consel: b => { S[b.dataset.c] = b.dataset.k || null; if (b.dataset.c==='flw') S.flowsel = null; render(); },
  flowsel: b => { S.flowsel = b.dataset.v==='' ? null : +b.dataset.v; render(); },
  pgdot: b => { const pg = dev.querySelector('.pages'); if (pg) pg.scrollTo({left:pg.clientWidth * +b.dataset.v, behavior:'smooth'}); },
  wsz: b => { const k = b.dataset.k, v = b.dataset.v, was = wszOf(k); S.hp.wsz[k] = v; S.qm = null; if (!S.hp.items) homeItems(); if (!S.hp.items.includes(k)) S.hp.items.unshift(k);
    const cm = S.hp.cells; if (cm && cm.map[k]) { if (v==='page') delete cm.map[k]; else { const q = cm.map[k], sw = v==='s' ? 2 : Math.min(4, cm.cols), sh = v==='l' ? 4 : 2; placeCell(k, {c:Math.min(q.c, Math.max(1, cm.cols - sw + 1)), r:q.r, sw, sh}, null); } }
    render(); const pg = dev.querySelector('.pages');
    if (pg) { if (v==='page') { const i = [...pg.children].findIndex(x=>x.querySelector(`[data-hi="${k}"]`)); if (i >= 0) pg.scrollLeft = pg.clientWidth * i; } else if (was==='page') pg.scrollLeft = pg.clientWidth * S.p1i; }
    toast(v==='page' ? 'Widget now has its own page. Swipe to it any time.' : 'Widget resized'); },
  hreset: () => { S.hp.cells = null; render(); toast('Home Screen tidied up'); },
  hfree: b => { const v = b.dataset.v==='1'; if (v && !S.hp.free) seedFree(); S.hp.free = v; render(); },
  hrm: b => { const k2 = b.dataset.v; S.hp.items = S.hp.items.filter(x=>x!==k2); S.qm = null; render(); },
  hhide: b => { const id = b.dataset.app; S.hp.items = S.hp.items.filter(x=>x!==id); S.qm = null; toast(`${A[id].n} is off the Home Screen. It stays in the App Library.`); },
  ainfo: b => { S.info = b.dataset.app; S.qm = S.ctx = null; S.launcher = S.wstack = false; S.anim = true; render(); },
  awin: b => { const id = b.dataset.app; S.qm = S.info = null; if (form()!=='desktop') { S.tmode = 'stage'; S.split = S.slide = null; } openApp(id); },
  aicon: b => { S.icsheet = b.dataset.app; S.qm = S.info = null; S.anim = true; render(); },
  seticon: b => { const id = S.icsheet, o = S.icn[id] = S.icn[id] || {}; if (b.dataset.k==='c') o.c = b.dataset.v.split(','); else o.g = b.dataset.v; render(); },
  iconreset: () => { delete S.icn[S.icsheet]; render(); },
  aset: b => { const o = S.aps[b.dataset.app] = S.aps[b.dataset.app] || {}; o[b.dataset.k] = b.dataset.v; render(); },
  atg: b => { const id = b.dataset.app, k2 = b.dataset.k, o = S.aps[id] = S.aps[id] || {}; o[k2] = !apv(id, k2, b.dataset.d==='1'); render(); },
  wpick: () => { S.wpick = true; S.wsel = null; S.wfor = null; S.wq = ''; S.wtab = 'all'; S.anim = true; S.ctx = null; render(); },
  wtab: b => { S.wtab = b.dataset.v; render(); },
  wfor: b => { S.wfor = b.dataset.v || null; render(); },
  wsel: b => { const k = b.dataset.v, w = WIDS[k], c = cwOf(k); S.wsel = {k, sz: c ? (c.sz || (c.size==='wide'?'m':'s')) : (w && w.cls==='w4' ? 'm' : 's')}; render(); const d = dev.querySelector('.wdet'); if (d) d.scrollIntoView({block:'nearest'}); },
  wselsz: b => { S.wsel.sz = b.dataset.v; render(); },
  awids: b => { const id = b.dataset.app; S.qm = S.info = S.ctx = null; if (!APPWIDS(id).length && !S.set.autow && !Object.values(S.cw).some(c=>c.app===id)) { ACT.abuild(b); return; } S.wpick = true; S.wfor = id; S.wtab = 'all'; S.wsel = null; S.anim = true; render(); },
  wtap: b => { toast(b.dataset.msg); },
  wcz: b => { S.wcz = b.dataset.v; S.qm = null; S.anim = true; render(); },
  wczclose: () => { S.wcz = null; render(); },
  wcset: b => { const o = S.wst[S.wcz] = wstOf(S.wcz); o[b.dataset.k] = b.dataset.v; render(); },
  wctg: b => { const o = S.wst[S.wcz] = wstOf(S.wcz); o[b.dataset.k] = !o[b.dataset.k]; render(); },
  wcreset: () => { delete S.wst[S.wcz]; render(); },
  abuild: b => { const id = (b.dataset && b.dataset.app) || S.wfor || 'rides'; S.wpick = false; S.qm = S.info = S.ctx = null; S.wsel = null;
    S.ab = {app:id, tpl: MEDIA.includes(id) && !APPWIDS(id).length ? 'media' : 'acts', acts:actsOf(id).slice(0,2), n:A[id].n, color:'app', sz:'s'}; S.anim = true; render(); abScroll(); },
  abset: b => { const w = S.ab, k = b.dataset.k, v = b.dataset.v; if (k==='app') { if (!w.nTouched) w.n = A[v].n; w.acts = actsOf(v).slice(0,2); if (w.tpl==='media' && !MEDIA.includes(v)) w.tpl = 'acts'; } w[k] = v; render(); abScroll(); },
  abact: b => { const w = S.ab, t = b.dataset.v; if (w.acts.includes(t)) w.acts = w.acts.filter(x=>x!==t); else if (w.acts.length < 4) w.acts.push(t); else { toast('Up to 4 buttons. Turn one off first.'); return; } render(); },
  abedit: b => { const c = S.cw[b.dataset.v]; S.qm = null; S.wcz = null; S.ab = {...c.def, edit:b.dataset.v}; S.anim = true; render(); },
  abadd: () => { const w = S.ab, id = w.edit || 'a'+(S.nid++), def = {...w}; delete def.edit;
    S.cw[id] = {kind:'app', app:w.app, tpl:w.tpl, acts:[...w.acts], n:w.n||A[w.app].n, color:w.color, sz:w.sz, sub:A[w.app].n, def};
    S.ab = null; if (w.edit) { render(); toast('Widget saved'); return; }
    S.hp.wsz['wid:'+id] = w.sz; placeWid('wid:'+id); },
  dwrm: b => { S.dw.splice(+b.dataset.v, 1); S.qm = null; render(); },
  dwsz: b => { S.hp.wsz[b.dataset.k] = b.dataset.v; S.qm = null; render(); },
  wadd: b => { let v = b.dataset.v; const au = autoW(v), sz0 = S.wsel && S.wsel.k===v ? S.wsel.sz : null;
    if (au) { v = 'a'+(S.nid++); const def = {app:au.app, tpl:au.tpl, acts:au.acts, n:au.n, color:'app', sz:sz0||au.sz}; S.cw[v] = {...au, auto:false, made:'auto', sz:def.sz, def}; }
    const k2 = 'wid:'+v; S.wpick = false; if (sz0) S.hp.wsz[k2] = sz0; else if (au) S.hp.wsz[k2] = au.sz; S.wsel = null; S.wfor = null;
    if (form()==='desktop') { placeWid(k2); return; }
    if (S.wpage) { S.wpage = false; S.hp.wsz[k2] = 'page'; if (!S.hp.items) homeItems(); if (!S.hp.items.includes(k2)) S.hp.items.unshift(k2); S.edit = true; render(); return; } if (!S.hp.items) homeItems(); if (S.hp.items.includes(k2)) { toast('That widget is already on the Home Screen'); return; } S.hp.items.unshift(k2); S.edit = true; render(); },
  wbuild: () => { S.wpick = false; S.info = null; S.wb = {n:'Bitcoin price', src:'json', u:'https://api.example.com/v1/price?coin=btc', p:'$.data.price', x:'$', r:'15', size:'small', color:WBC[0], tested:false}; S.anim = true; render(); },
  wbedit: b => { const c = S.cw[b.dataset.v]; S.qm = null; S.wb = {...c.def, edit:b.dataset.v}; render(); },
  wbset: b => { S.wb[b.dataset.k] = b.dataset.v; render(); },
  wbtest: () => { S.wb.tested = true; render(); },
  wbadd: () => { const w = S.wb, id = w.edit || 'c'+(S.nid++), def = {...w}; delete def.edit;
    S.cw[id] = {n:w.n||'My widget', x:w.x, val:fakeVal(w), sub:hostOf(w.u), size:w.size, color:w.color, def};
    if (!w.edit && form()==='desktop') { S.wb = null; placeWid('wid:'+id); return; }
    if (!S.hp.items) homeItems(); if (!w.edit) { S.hp.items.unshift('wid:'+id); if (S.hp.free) S.hp.pos['wid:'+id] = {x:24, y:24, z:++S.hp.z}; }
    S.wb = null; if (form()!=='desktop') { S.cur = null; if (S.tmode!=='stage') S.tmode = 'full'; S.edit = true; } render(); toast(w.edit?'Widget saved':'Widget added. Drag it anywhere.'); },
  gedit: b => { const id = b.dataset.app; if (!A[id].game) { toast(`Touch controls can be added to any app. Try ${A.oldgame.n}.`); return; } S.info = S.qm = null; S.gsel = null; openApp(id); S.gedit = id; render(); },
  gpreset: b => { const g = gcOf(S.gedit); g.preset = b.dataset.v; g.c = clone(PRESETS[b.dataset.v].c); S.gsel = null; render(); },
  gadd: b => { const g = gcOf(S.gedit), t = b.dataset.v; g.c.push(t==='dpad'?{t,x:50,y:50,s:'m',k:'Arrows'}:t==='stick'?{t,x:50,y:50,s:'m',k:'Left stick'}:{t,l:t==='pill'?'Map':'Y',x:50,y:50,s:t==='pill'?'s':'m',k:t==='pill'?'Tab':'C'}); g.preset = 'custom'; S.gsel = g.c.length-1; render(); },
  gdel: () => { const g = gcOf(S.gedit); g.c.splice(S.gsel, 1); g.preset = 'custom'; S.gsel = null; render(); },
  gset: b => { const g = gcOf(S.gedit); g.c[S.gsel][b.dataset.k] = b.dataset.v; g.preset = 'custom'; render(); },
  gop: b => { gcOf(S.gedit).op = b.dataset.v; render(); },
  greset: () => { const id = S.gedit, p = id==='oldgame'?'shooter':'retro'; S.gc[id] = {preset:p, op:S.set.gcop, c:clone(PRESETS[p].c)}; S.gsel = null; render(); },
  gsave: () => { const id = S.gedit; S.gedit = null; S.gsel = null; render(); toast(`Touch controls saved for ${A[id].n}`); },
  mtm: () => { S.mtm = !S.mtm; render(); },
  mode: b => { const v = b.dataset.v; S.mtm = false;
    if (v==='full') { S.split = null; S.slide = null; S.tmode = 'full'; }
    else if (v==='split') { S.tmode = 'full'; S.picker = 'split'; }
    else if (v==='slide') { S.picker = 'slide'; }
    else if (v==='stage') { S.tmode = 'stage'; S.split = null; }
    render(); },
  launcher: () => { S.launcher = !S.launcher; S.lq = ''; S.panel = S.clip = S.wstack = false; S.qm = null; S.anim = true; render(); },
  clip: () => { S.clip = !S.clip; S.launcher = S.panel = false; render(); },
  ovw: () => { S.ovw = !S.ovw; S.anim = true; render(); },
  ws: b => { S.ws = +b.dataset.v; S.ovw = S.ovw && true; render(); },
  wsadd: () => { if (+S.set.wsnum < 4) { S.set.wsnum = String(+S.set.wsnum + 1); render(); } else toast('Up to 4 desktops in this mockup'); },
  wtonext: b => { const w = winOf(b.dataset.app); w.ws = S.ws % S.wsn + 1; render(); },
  wmenu: b => { const r = b.getBoundingClientRect(), dr = dev.getBoundingClientRect(), it = (MENUS.find(x=>x[0]===b.dataset.m)||[0,[]])[1];
    S.ctx0 = b.dataset.app; S.menu = {items:[...it, ...(b.dataset.m==='File'?[]:[])], x:(r.left-dr.left)/kk, y:(r.bottom-dr.top)/kk+2, up:false}; S.panel = S.launcher = false; render(); },
  appmenu: b => { const r = b.getBoundingClientRect(), dr = dev.getBoundingClientRect(); S.menu = {k:'app', x:(r.left-dr.left)/kk, y:(dr.bottom-r.top)/kk+6}; S.panel = S.launcher = false; render(); },
  mitem: b => { const v = b.dataset.v, w = topWin(), d = dims(); S.menu = S.ctx = null;
    if (S.ctxApp) { const id = S.ctxApp; S.ctxApp = null;
      if (v==='App info') { S.info = id; S.anim = true; render(); return; }
      if (v==='Open') { openApp(id); return; }
      if (v==='Change icon and name') { S.icsheet = id; render(); return; }
      if (v==='Touch controls') { ACT.gedit({dataset:{app:id}}); return; }
      if (v==='Quit') { closeApp(id); return; }
      toast(v==='Keep in dock' ? `${A[id].n} kept in the dock` : v); return; }
    const bh = 13*4.6;
    if (v==='Display settings…') { S.st.sel = 'display'; S.st.sub = null; openApp('settings'); return; }
    if (v==='Add widgets…') { ACT.wpick(); return; }
    if (v==='Wallpaper and style…') { S.st.sel = 'style'; S.st.sub = null; openApp('settings'); return; }
    if (v==='Open terminal here') { openApp('terminal'); return; }
    if (v==='Show desktop') { S.wins.forEach(x=>{ if (x.ws===S.ws) x.min = true; }); render(); return; }
    if (v.startsWith('Quit ') || v==='Close window' || v==='Close') { if (w) closeApp(S.ctx0||w.app); return; }
    const tw = S.ctx0 ? winOf(S.ctx0) : w; S.ctx0 = null;
    if (tw && (v==='Minimise')) { tw.min = true; render(); return; }
    if (tw && (v==='Maximise')) { tw.max = !tw.max; render(); return; }
    if (tw && (v==='Snap left' || v==='Snap right')) { tw.max = false; tw.x = v==='Snap left' ? 0 : Math.round(d.w/2); tw.y = 0; tw.w = Math.round(d.w/2); tw.h = Math.round(d.h - bh); render(); return; }
    if (tw && v==='Move to next desktop') { tw.ws = S.ws % S.wsn + 1; render(); return; }
    if (tw && v==='Always on top') { tw.z = 9999; render(); return; }
    toast(`${v}: not part of this mockup`); }
};

dev.addEventListener('click', e => {
  if (swallow) { swallow = false; e.preventDefault(); return; }
  if (e.target.classList.contains('panel') || e.target.classList.contains('swt') || e.target.classList.contains('picker') || e.target.classList.contains('ovwp')) { ACT.close(); return; }
  const b = e.target.closest('[data-act]'); if (!b || !dev.contains(b)) return;
  if (b.disabled) return;
  const f = ACT[b.dataset.act]; if (f) { e.preventDefault(); f(b); }
});
dev.addEventListener('dblclick', e => { const tb = e.target.closest('[data-drag]'); if (tb && !e.target.closest('button') && form()==='desktop') { const w = winOf(tb.dataset.drag); w.max = !w.max; render(); } });
dev.addEventListener('contextmenu', e => {
  if (form()!=='desktop') return;
  const tb = e.target.closest('[data-drag]'), dr = dev.getBoundingClientRect(), x = (e.clientX-dr.left)/kk, y = (e.clientY-dr.top)/kk;
  const ai = e.target.closest('.ddock .ic, .lgrid .ic');
  if (ai) { e.preventDefault(); const id = ai.dataset.app; S.ctxApp = id; const up = !!e.target.closest('.ddock'); S.ctx = {x, y:up ? y-10 : y, items:['Open','App info','Change icon and name',...(A[id].game?['Touch controls']:[]),'—','Keep in dock',...(winOf(id)?['Quit']:[])]}; if (up) { S.ctx.y = Math.max(10, y - 190); } S.launcher = false; render(); return; }
  if (tb) { e.preventDefault(); S.ctx0 = tb.dataset.drag; S.ctx = {x, y, items:['Minimise','Maximise','Snap left','Snap right','—','Move to next desktop','Always on top','—','Close']}; render(); return; }
  if (!e.target.closest('[data-desk]') || e.target.closest('.win')) return;
  const dwe = e.target.closest('.dwl .wid'); if (dwe) { e.preventDefault(); const i = +dwe.dataset.dw; S.qm = {id:S.dw[i].k, dw:i, x, y:y-80}; render(); return; }
  e.preventDefault(); S.ctx = {x, y, items:['New folder','Open terminal here','—','Add widgets…','Wallpaper and style…','Display settings…','—','Show desktop']}; S.menu = null; render();
});
dev.addEventListener('submit', e => {
  e.preventDefault(); const fm = e.target;
  if (fm.dataset.form==='chat') { const v = fm.querySelector('input').value.trim(); if (!v) return; S.chat.push({me:1,t:v}); render();
    setTimeout(() => { const t = ['Ha, yes! I’ll bring snacks too','Sounds good, see you there','Can’t wait. Bring the blue one?'][S.chat.length % 3];
      S.chat.push({me:0,t}); if (isFront('chatter')) render(); else notify({id:'c'+(S.nid++),app:'chatter',t:'Maya',b:t,time:'now',acts:['Reply','Mark as read']}); }, 2600); }
  if (fm.dataset.form==='reply') { const v = fm.querySelector('input').value.trim(); const n = S.notifs.find(x=>x.id===fm.dataset.v) || S.banner; S.reply = null;
    if (n) { S.notifs = S.notifs.filter(x=>x.id!==n.id || n.live); if (n.app==='chatter' && v) S.chat.push({me:1,t:v}); }
    S.banner = null; toast(`Reply sent in ${n?A[n.app].n:'the app'}, without opening it`); }
});
const partial = (sel, html) => { const t = document.createElement('div'); t.innerHTML = html; const src = t.querySelector(sel), dst = dev.querySelector(sel); if (src && dst) dst.innerHTML = src.innerHTML; };
dev.addEventListener('input', e => { const t0 = e.target;
  if (t0.id==='irad') { S.set.irad = +t0.value; S.set.shape = 'custom'; [...dev.classList].filter(c=>c.startsWith('shape-')).forEach(c=>dev.classList.remove(c)); dev.classList.add('shape-custom'); dev.style.setProperty('--irad', t0.value+'%'); const v = dev.querySelector('#iradv'); if (v) v.textContent = t0.value+'%'; return; }
  if (t0.id==='tintc') { S.set.tint = t0.value; S.set.ipack = 'tint'; dev.style.setProperty('--tint', t0.value); [...dev.classList].filter(c=>c.startsWith('ipack-')).forEach(c=>dev.classList.remove(c)); dev.classList.add('ipack-tint'); return; }
});
dev.addEventListener('change', e => { if (e.target.id==='irad' || e.target.id==='tintc' || e.target.id==='wcrad') render(); });
dev.addEventListener('input', e => {
  const t = e.target;
  if (t.id==='notes') S.notes = t.value;
  if (t.id==='spotq') { S.q = t.value; dev.querySelector('#spotres').innerHTML = spotRes(); }
  if (t.id==='storeq') { S.storeq = t.value; partial('#sgrid', appStore()); }
  if (t.id==='stq') { S.st.q = t.value; dev.querySelectorAll('#stlist').forEach(el=>el.innerHTML = stList()); }
  if (t.id==='libq') { S.libq = t.value; const lb = dev.querySelector('#libbody'); if (lb) lb.innerHTML = libBody(); }
  if (t.id==='lq') { S.lq = t.value; partial('#lgrid', launchHTML()); }
  if (t.id==='wq') { S.wq = t.value; const el = dev.querySelector('#wpbody'); if (el) el.innerHTML = wpBody(); }
  if (t.id==='abn') { S.ab.n = t.value; S.ab.nTouched = true; const p = dev.querySelector('#abprev'); if (p) p.innerHTML = abPrev(); }
  if (t.id==='wcrad') { const o = S.wst[S.wcz] = wstOf(S.wcz); o.rad = +t.value; const p = dev.querySelector('#wczp .wid'); if (p) { p.style.setProperty('--wr', t.value+'px'); if (!p.className.includes('wbg-')) p.classList.add('wbg-'+o.bg); } const v = dev.querySelector('#wcradv'); if (v) v.textContent = t.value+'px'; }
  if (t.id==='icname') { const o = S.icn[S.icsheet] = S.icn[S.icsheet] || {}; o.n = t.value; }
  if (t.id==='gclbl') { const g = gcOf(S.gedit); g.c[S.gsel].l = t.value; g.preset = 'custom'; const el = dev.querySelector(`[data-gc="${S.gsel}"] .gk`); if (el) el.textContent = t.value; }
  if (['wbn','wbu','wbp','wbx'].includes(t.id)) { S.wb[{wbn:'n',wbu:'u',wbp:'p',wbx:'x'}[t.id]] = t.value; const p = dev.querySelector('#wbprev'); if (p) p.innerHTML = wbPrev(); }
  if (t.id==='pwin') { S.pwv = t.value; const n = S.pwv.length; dev.querySelector('.pcount').textContent = `${n} / 64 characters${n<12?` · ${12-n} more to go`:''}`; dev.querySelector('.ok').disabled = n < 12; }
});
dev.addEventListener('change', e => {
  if (e.target.id==='gckey') { const g = gcOf(S.gedit); g.c[S.gsel].k = e.target.value; g.preset = 'custom'; render(); }
});
dev.addEventListener('keydown', e => {
  if (e.target.id==='fren' && (e.key==='Enter' || e.key==='Escape')) { e.preventDefault(); e.stopPropagation(); const L = S.fs.loc, list = FILES[L] || [], x = list.find(y=>y[0]===S.fs.ren), v = e.target.value.trim(); if (e.key==='Enter' && x && v) { x[0] = v; S.fs.f = v; } S.fs.ren = null; render(); return; }
  if ((e.key==='Enter'||e.key===' ') && e.target.matches && e.target.matches('div[role=button][data-act]')) { e.preventDefault(); e.target.click(); return; }
  if (e.key==='Enter' && (e.target.id==='spotq' || e.target.id==='lq')) { const f = dev.querySelector('#spotres .row, #lgrid .ic'); if (f) f.click(); }
  if (e.key==='Enter' && e.target.id==='pwin' && S.pwv.length>=12) ACT.unlock();
  if ((e.key==='Enter'||e.key===' ') && e.target.dataset && e.target.dataset.hb) { e.preventDefault(); goHome(); }
});
let metaAlone = false;
document.addEventListener('keydown', e => {
  const typing = e.target.closest && e.target.closest('input,textarea,select');
  if (e.key==='Meta' || e.key==='OS') { metaAlone = true; return; }
  metaAlone = false;
  const dk = form()==='desktop' && !S.locked;
  if ((e.ctrlKey||e.metaKey) && e.code==='Space') { e.preventDefault(); if (!S.locked) ACT.search(); }
  else if (dk && e.altKey && e.key==='Tab') { e.preventDefault(); const list = S.wins.filter(w=>w.ws===S.ws).sort((a,b)=>b.z-a.z).map(w=>w.app); if (!list.length) return; if (!S.alttab) S.alttab = {list, i:Math.min(1, list.length-1)}; else S.alttab.i = (S.alttab.i+1) % list.length; render(); }
  else if (dk && e.metaKey && e.key==='Tab') { e.preventDefault(); ACT.ovw(); }
  else if (dk && e.metaKey && (e.key==='v'||e.key==='V')) { e.preventDefault(); ACT.clip(); }
  else if (dk && e.metaKey && e.ctrlKey && (e.key==='ArrowRight'||e.key==='ArrowLeft')) { e.preventDefault(); S.ws = Math.max(1, Math.min(S.wsn, S.ws + (e.key==='ArrowRight'?1:-1))); render(); }
  else if (dk && e.metaKey && (e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp') && topWin()) { e.preventDefault(); S.ctx0 = null; ACT.mitem({dataset:{v:e.key==='ArrowUp'?'Maximise':e.key==='ArrowLeft'?'Snap left':'Snap right'}}); }
  else if (e.key==='PrintScreen') { ACT.shot(); }
  else if (e.key==='Escape') { if (S.gedit || S.edit) back(); else ACT.close(); }
  else if (!typing && e.altKey && e.key==='ArrowLeft') { back(); }
  else if (S.locked && S.pin!==null && !S.pw && /^[0-9]$/.test(e.key) && S.pin.length<12) { S.pin += e.key; render(); }
  else if (S.locked && S.pin!==null && !S.pw && e.key==='Backspace') { S.pin = S.pin.slice(0,-1); render(); }
});
document.addEventListener('keyup', e => {
  if ((e.key==='Meta'||e.key==='OS') && metaAlone && form()==='desktop' && !S.locked) { metaAlone = false; ACT.launcher(); }
  if (e.key==='Alt' && S.alttab) { const id = S.alttab.list[S.alttab.i]; S.alttab = null; openApp(id); }
});
const keepFront = () => { if (form()!=='desktop' && !S.cur && S.wins.length) { const t = topWin() || S.wins[S.wins.length-1]; if (t) { t.min = false; S.cur = t.app; } } };
const goHome = () => { const wasHome = !S.cur && !S.swt && !S.panel && !S.search; S.cur = null; S.swt = S.panel = S.search = S.mtm = false; S.tmode = form()!=='desktop' && S.tmode==='stage' ? 'stage' : 'full'; if (S.tmode==='stage' && !wasHome) S.wins.forEach(w=>w.min=true); S.edit = false; render(); if (wasHome) { const pg = dev.querySelector('.pages'); if (pg) pg.scrollTo({left:pg.clientWidth*(S.p1i||0), behavior:'smooth'}); } };

/* ---------- pointer: back swipe, home bar, sliders, windows, split ---------- */
let drag = null, hold = null, swallow = false, lp = null, pdrag = null;
const gridGeo = (half) => { if (!half) return null; const cs = getComputedStyle(half), gx = parseFloat(cs.columnGap)||0, gy = parseFloat(cs.rowGap)||0;
  const cols = cs.gridTemplateColumns.split(' ').filter(Boolean).length, cw = (half.clientWidth - (cols-1)*gx) / cols;
  const its = [...half.querySelectorAll('.it')], icn = its.filter(x=>!x.classList.contains('wid'));
  const rh = S.hp.cells && S.hp.cells.sig===cellSig() ? S.hp.cells.rh : Math.ceil(Math.max(40, ...icn.map(x=>x.offsetHeight)));
  const page = half.closest('.page'), rows = Math.max(4, Math.floor((page.clientHeight - half.offsetTop - 24 + gy) / (rh + gy)));
  if (!cellsOn() && !dims().hinge) { // first drag: read the current layout into cells
    const tr = cs.gridTemplateRows.split(' ').map(parseFloat), tops = []; let y = 0; tr.forEach(h=>{ tops.push(y); y += h + gy; });
    const map = {}; its.forEach(el=>{ const c = Math.round(el.offsetLeft / (cw + gx)) + 1; let r = 1, best = 9e9; tops.forEach((t,i)=>{ const dd = Math.abs(t - el.offsetTop); if (dd < best) { best = dd; r = i + 1; } });
      const sw = Math.min(cols, Math.round((el.offsetWidth + gx) / (cw + gx)) || 1), sh = el.classList.contains('wl') ? 4 : el.classList.contains('wid') ? 2 : 1; map[el.dataset.hi] = {c, r, sw, sh}; });
    S.hp.cells = {sig:cellSig(), rh, rows, cols, map}; }
  if (S.hp.cells) S.hp.cells.rows = rows;
  return {half, cols, cw, gx, gy, rh, rows}; };
const placeCell = (key, cell, g) => { const cm = S.hp.cells; if (!cm) return; const map = cm.map; map[key] = cell;
  const hit = (a, b) => a.c < b.c + b.sw && b.c < a.c + a.sw && a.r < b.r + b.sh && b.r < a.r + a.sh;
  const free = (k, p) => Object.entries(map).every(([k2, q]) => k2===k || !hit(p, q));
  Object.keys(map).forEach(k=>{ if (k===key) return; const q = map[k]; if (!hit(q, cell)) return; delete map[k];
    let spot = null; for (let r = 1; r <= cm.rows + 6 && !spot; r++) for (let c = 1; c <= cm.cols - q.sw + 1 && !spot; c++) { const p = {c, r, sw:q.sw, sh:q.sh}; if (free(k, p)) spot = p; }
    if (spot) map[k] = spot; });
  cm.rows = Math.max(cm.rows, ...Object.values(map).map(q=>q.r + q.sh - 1)); };
const reorderAt = (key, e) => { const el = document.elementsFromPoint(e.clientX, e.clientY).map(x=>x.closest && x.closest('.it')).find(x=>x && x.dataset.hi!==key); if (!el) return; const L = S.hp.items, i = L.indexOf(key); L.splice(i, 1); L.splice(L.indexOf(el.dataset.hi), 0, key); };
const seedFree = () => { const half = dev.querySelector('.half.p1'); if (!half) return; half.querySelectorAll('.it').forEach(el=>{ S.hp.pos[el.dataset.hi] = {x:el.offsetLeft, y:el.offsetTop, w:el.offsetWidth, z:1}; }); };
const gkey = (el, on) => { el.classList.toggle('down', on); if (!on) return; const k2 = el.dataset.key, g = dev.querySelector('#glast'); S.glast = k2; if (g) g.textContent = `Sent: ${k2}`;
  if (/Left|Right/.test(k2)) { S.gx = Math.max(.06, Math.min(.94, S.gx + (k2==='Left'?-.08:.08))); const sh = dev.querySelector('#ship'); if (sh) sh.style.left = S.gx*100 + '%'; }
  if (S.set.gchap && navigator.vibrate) try { navigator.vibrate(8); } catch (x) {} };
const EDGE = {low:10, med:18, high:28};
dev.addEventListener('pointerdown', e => {
  const dr = dev.getBoundingClientRect(), lx = (e.clientX - dr.left) / kk, d = dims(), f = form();
  if (f !== 'desktop' && !S.locked && e.pointerType !== 'mouse' || (f !== 'desktop' && !S.locked && S.input==='touch')) {
    const edge = EDGE[S.set.backsens] || 18;
    if (lx < edge || lx > d.w - edge) { drag = {t:'back', side: lx < edge ? 'l' : 'r', sx:e.clientX, active:false}; return; }
  }
  swallow = false;
  const pth = S.pgov && e.target.closest('.pgth[data-pk]');
  if (pth && !e.target.closest('button')) { drag = {t:'pgt', key:pth.dataset.pk, el:pth, sx:e.clientX, sy:e.clientY, moved:false}; pth.setPointerCapture(e.pointerId); return; }
  const gk = e.target.closest('.gk');
  if (gk && !S.gedit) { gkey(gk, true); drag = {t:'gk', el:gk}; return; }
  const gc = e.target.closest('[data-gc]');
  if (gc && S.gedit) { const i = +gc.dataset.gc; if (S.gsel !== i) { S.gsel = i; dev.querySelectorAll('[data-gc]').forEach(x=>x.classList.toggle('sel', x===gc)); }
    drag = {t:'gc', el:gc, i, area:gc.closest('.garea').getBoundingClientRect(), moved:false}; gc.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  const it = !S.locked && f!=='desktop' ? e.target.closest('.page .it, .page .ic, .lib .ic, .dock .ic:not(.lbtn):not(.wstk), .launch .lgrid .ic') : null;
  if (it && it.classList.contains('wpage') && S.edit) { /* full-page widget: swipe pages instead */ }
  else if (it && S.edit && it.dataset.hi && !e.target.closest('.rm') && !S.set.hlock) { drag = {t:'hi', key:it.dataset.hi, el:it, sx:e.clientX, sy:e.clientY, moved:false}; it.setPointerCapture(e.pointerId); return; }
  if (!S.edit && !S.locked && f!=='desktop' && (it || (e.target.closest('.page') && !e.target.closest('button,[data-act]')))) {
    const tgt = it;
    lp = {sx:e.clientX, sy:e.clientY, t:setTimeout(()=>{ if (window.__fluidQuick && __fluidQuick()) { lp = null; return; } lp = null; swallow = true;
      if (!tgt) { S.edit = true; S.anim = true; render(); return; }
      const r = tgt.getBoundingClientRect(), dr = dev.getBoundingClientRect(), id = tgt.dataset.app || tgt.dataset.hi;
      S.qm = {id, x:(r.left + r.width/2 - dr.left)/kk, y:(r.top - dr.top)/kk}; S.launcher = false; S.anim = true; render(); }, 560)};
  }
  { const pgs = e.target.closest('.pages'); if (pgs && !e.target.closest('input,textarea,.it.lift')) pdrag = {el:pgs, sx:e.clientX, sy:e.clientY, sl:pgs.scrollLeft, moved:false, touch:e.pointerType==='touch'}; }
  const hb = e.target.closest('.homebar');
  if (hb) { hold = setTimeout(()=>{ hold = 'done'; S.swt = true; S.panel = false; S.anim = true; render(); }, 420); return; }
  const vs = e.target.closest('[data-vs]');
  if (vs) { drag = {t:'vs', el:vs, k:vs.dataset.vs}; vs.setPointerCapture(e.pointerId); moveVS(e); return; }
  const dv = e.target.closest('[data-div]');
  if (dv) { drag = {t:'div', el:dv.parentElement}; dv.setPointerCapture(e.pointerId); return; }
  const dwe = f==='desktop' && e.button===0 && e.target.closest('.dwl .wid');
  if (dwe && !e.target.closest('button')) { const o = S.dw[+dwe.dataset.dw]; drag = {t:'dw', o, el:dwe, sx:e.clientX, sy:e.clientY, x:o.x, y:o.y}; dwe.setPointerCapture(e.pointerId); return; }
  const win = e.target.closest('.win');
  if (win) { const w = winOf(win.dataset.win); if (!w) return;
    if (topWin() !== w) { w.z = ++S.z; dev.querySelectorAll('.win').forEach(x=>x.classList.toggle('on', x===win)); win.style.zIndex = w.z; const an = dev.querySelector('.dbar .appn'); if (an) an.firstChild.textContent = A[w.app].n + ' '; }
    const wr = win.getBoundingClientRect(); if (e.clientX > wr.right - 20*kk && e.clientY > wr.bottom - 20*kk) win.dataset.rs = '1';
    const tb = e.target.closest('[data-drag]');
    if (tb && !e.target.closest('button') && !w.max) { drag = {t:'win', w, el:win, sx:e.clientX, sy:e.clientY, x:w.x, y:w.y}; tb.setPointerCapture(e.pointerId); }
  }
});
const moveVS = (e) => { const r = drag.el.getBoundingClientRect(); const v = Math.max(0, Math.min(1, (r.bottom - e.clientY) / r.height)); S.set[drag.k] = v; drag.el.querySelector('.fill').style.height = v*100 + '%'; if (drag.k==='bright') dev.style.filter = v<.6?`brightness(${.5+.83*v})`:''; };
dev.addEventListener('pointermove', e => {
  if (lp && Math.hypot(e.clientX-lp.sx, e.clientY-lp.sy) > 8) { clearTimeout(lp.t); lp = null; }
  if (pdrag && !drag && e.buttons && !pdrag.touch && !e.target.closest('.libbody .liblist')) { const dx = (e.clientX - pdrag.sx) / kk; if (!pdrag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - pdrag.sy) / kk) { pdrag.moved = true; pdrag.el.style.scrollSnapType = 'none'; pdrag.el.classList.add('grabbing'); }
    if (pdrag.moved) { pdrag.el.scrollLeft = pdrag.sl - dx; return; } }
  if (!drag) return;
  if (drag.t==='hi') { const dx = (e.clientX-drag.sx)/kk, dy = (e.clientY-drag.sy)/kk;
    if (!drag.moved) { if (Math.hypot(dx, dy) < 5) return; drag.moved = true; drag.g = gridGeo(drag.el.closest('.half'));
      drag.l0 = drag.el.offsetLeft; drag.t0 = drag.el.offsetTop; drag.el.classList.add('lift'); drag.el.style.zIndex = 50; const pg = dev.querySelector('.pages'); if (pg) pg.style.overflow = 'hidden'; }
    const g = drag.g; if (!g) { drag.el.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`; return; }
    const tx = Math.max(-drag.l0, Math.min(g.half.clientWidth - drag.el.offsetWidth - drag.l0, dx)), ty = Math.max(-drag.t0, Math.min(g.rows*(g.rh+g.gy) - g.gy - drag.el.offsetHeight - drag.t0, dy));
    drag.el.style.transform = `translate(${tx}px,${ty}px) scale(1.06)`;
    const sw = Math.min(g.cols, Math.round((drag.el.offsetWidth + g.gx) / (g.cw + g.gx)) || 1), sh = drag.el.classList.contains('wl') ? 4 : drag.el.classList.contains('wid') ? 2 : 1;
    const c = Math.max(1, Math.min(g.cols - sw + 1, Math.round((drag.l0 + tx) / (g.cw + g.gx)) + 1)), r = Math.max(1, Math.min(g.rows - sh + 1, Math.round((drag.t0 + ty) / (g.rh + g.gy)) + 1));
    drag.cell = {c, r, sw, sh};
    let gh = g.half.querySelector('.hghost'); if (!gh) { gh = document.createElement('div'); gh.className = 'hghost'; g.half.appendChild(gh); }
    gh.style.cssText = `left:${(c-1)*(g.cw+g.gx)}px;top:${(r-1)*(g.rh+g.gy)}px;width:${sw*g.cw+(sw-1)*g.gx}px;height:${sh*g.rh+(sh-1)*g.gy}px`; return; }
  if (drag.t==='pgt') { const dx = (e.clientX-drag.sx)/kk, dy = (e.clientY-drag.sy)/kk; if (!drag.moved && Math.hypot(dx, dy) < 6) return; drag.moved = true; drag.el.classList.add('lift'); drag.el.style.transform = `translate(${dx}px,${dy}px) scale(1.05)`; return; }
  if (drag.t==='gc') { const a = drag.area, x = Math.max(3, Math.min(97, (e.clientX-a.left)/a.width*100)), y = Math.max(3, Math.min(97, (e.clientY-a.top)/a.height*100)); const c = gcOf(S.gedit).c[drag.i];
    if (!drag.moved && Math.abs(x-c.x) + Math.abs(y-c.y) < 1.5) return; drag.moved = true; c.x = Math.round(x); c.y = Math.round(y); drag.el.style.left = c.x+'%'; drag.el.style.top = c.y+'%'; return; }
  if (drag.t==='back') {
    const dx = (e.clientX - drag.sx) / kk * (drag.side==='l' ? 1 : -1), arc = dev.querySelector('#backarc');
    if (dx > 8) drag.active = true;
    if (drag.active && arc) { const p = Math.min(1, dx / 90); arc.className = `backarc on ${drag.side} ${p>=.55?'go':''}`; arc.style.setProperty('--p', p); arc.style.top = ((e.clientY - dev.getBoundingClientRect().top)/kk - 28) + 'px'; }
  }
  if (drag.t==='vs') moveVS(e);
  if (drag.t==='dw') { const d = dims(); drag.o.x = Math.max(0, Math.min(d.w - drag.el.offsetWidth, Math.round(drag.x + (e.clientX-drag.sx)/kk))); drag.o.y = Math.max(0, Math.min(d.h - 70 - drag.el.offsetHeight, Math.round(drag.y + (e.clientY-drag.sy)/kk))); drag.el.style.left = drag.o.x+'px'; drag.el.style.top = drag.o.y+'px'; drag.el.classList.add('lift'); return; }
  if (drag.t==='win') {
    drag.w.x = Math.round(drag.x + (e.clientX-drag.sx)/kk); drag.w.y = Math.max(0, Math.round(drag.y + (e.clientY-drag.sy)/kk)); drag.el.style.left = drag.w.x+'px'; drag.el.style.top = drag.w.y+'px';
    if (form()!=='desktop') { const B = stageBox(), ar = drag.el.parentElement.getBoundingClientRect();
      const ow = drag.el.offsetWidth, oh = drag.el.offsetHeight, mx = Math.round(ow*.35), my = Math.round(oh*.35); drag.w.x = Math.max(-mx, Math.min(drag.w.x, Math.round(B.w - ow + mx))); drag.w.y = Math.max(0, Math.min(drag.w.y, Math.round(B.h - oh))); drag.el.style.left = drag.w.x+'px'; drag.el.style.top = drag.w.y+'px';
      if (S.set.snapon) { const px = (e.clientX-ar.left)/kk, py = (e.clientY-ar.top)/kk, portrait = B.w < 600;
        const sn = px < 10 ? 'l' : px > B.w-10 ? 'r' : py < 10 ? 't' : py > B.h-10 ? 'b' : null;
        let pv = drag.el.parentElement.querySelector('.snapp'); if (sn && !pv) { pv = document.createElement('div'); pv.className = 'snapp'; drag.el.parentElement.appendChild(pv); }
        if (pv) { if (sn) { const z = snapZones(sn, B.w, B.h, portrait); pv.style.cssText = `left:${z[0]+4}px;top:${z[1]+4}px;width:${z[2]-8}px;height:${z[3]-8}px`; } else pv.remove(); }
        drag.snap = sn; drag.portrait = portrait; drag.B = B; }
    }
    if (form()==='desktop' && S.set.snapon) { const dr = dev.getBoundingClientRect(), px = (e.clientX-dr.left)/kk, py = (e.clientY-dr.top)/kk, d = dims(), bh = 13*4.6;
      const sn = px < 8 ? 'l' : px > d.w - 8 ? 'r' : py < 6 ? 't' : null;
      const css = sn==='l' ? `left:6px;top:6px;width:calc(50% - 9px);height:${d.h-bh-12}px` : sn==='r' ? `left:calc(50% + 3px);top:6px;width:calc(50% - 9px);height:${d.h-bh-12}px` : sn==='t' ? `left:6px;top:6px;right:6px;height:${d.h-bh-12}px` : '';
      let p = dev.querySelector('.snapp'); if (sn && !p) { p = document.createElement('div'); p.className = 'snapp'; dev.querySelector('.desk').appendChild(p); } if (p) { if (sn) p.style.cssText = css; else p.remove(); } drag.snap = sn; }
  }
  if (drag.t==='div') { const r = drag.el.getBoundingClientRect(); const v = Math.max(.25, Math.min(.75, (e.clientX - r.left) / r.width)); S.ratio = v; const p = drag.el.querySelectorAll('.pane'); p[0].style.flex = v; p[1].style.flex = 1-v; }
});
dev.addEventListener('pointerup', e => {
  if (lp) { clearTimeout(lp.t); lp = null; }
  if (pdrag && !pdrag.moved && !S.edit && !drag) { const dy = (e.clientY - pdrag.sy) / kk, dx = (e.clientX - pdrag.sx) / kk, pgi = pdrag.el.children[Math.round(pdrag.el.scrollLeft / pdrag.el.clientWidth)], sc = pgi && (pgi.querySelector('.wpage') || pgi);
    if (dy > 60 && Math.abs(dx) < 40 && (!sc || sc.scrollTop < 2) && S.set.swdown!=='none') { pdrag = null; swallow = true; setTimeout(()=>{ swallow = false; }, 80); if (S.set.swdown==='panel') { S.panel = true; S.anim = true; render(); } else if (S.set.swdown==='lib') ACT.launcher(); else ACT.search(); return; } }
  if (pdrag) { const p0 = pdrag; pdrag = null; if (p0.moved) { const w = p0.el.clientWidth, dx = (e.clientX - p0.sx) / kk, i0 = Math.round(p0.sl / w), n = p0.el.children.length;
    const i = Math.max(0, Math.min(n - 1, Math.abs(dx) > w * .12 ? i0 + (dx < 0 ? 1 : -1) : i0)); p0.el.classList.remove('grabbing'); p0.el.scrollTo({left:i * w, behavior:'smooth'}); setTimeout(()=>{ p0.el.style.scrollSnapType = ''; }, 450);
    swallow = true; setTimeout(()=>{ swallow = false; }, 80); return; } }
  if (swallow) setTimeout(()=>{ swallow = false; }, 80);
  if (drag && drag.t==='gk') { gkey(drag.el, false); drag = null; return; }
  if (drag && drag.t==='pgt') { const d0 = drag; drag = null; if (!d0.moved) return; swallow = true; setTimeout(()=>{ swallow = false; }, 80);
    d0.el.style.visibility = 'hidden'; const t = document.elementFromPoint(e.clientX, e.clientY), tg = t && t.closest('.pgth[data-pk]'); d0.el.style.visibility = '';
    if (tg && tg !== d0.el) { const O = S.hp.order, r = tg.getBoundingClientRect(), after = e.clientX > r.left + r.width/2; O.splice(O.indexOf(d0.key), 1); O.splice(O.indexOf(tg.dataset.pk) + (after?1:0), 0, d0.key); }
    render(); return; }
  if (drag && drag.t==='gc') { const d0 = drag; drag = null; if (d0.moved) gcOf(S.gedit).preset = 'custom'; render(); return; }
  if (drag && drag.t==='hi') { const d0 = drag; drag = null; if (d0.moved) { swallow = true; setTimeout(()=>{ swallow = false; }, 80); if (d0.cell && d0.g) placeCell(d0.key, d0.cell, d0.g); else if (dims().hinge) reorderAt(d0.key, e); render(); } return; }
  if (hold && hold !== 'done') { clearTimeout(hold); hold = null; if (e.target.closest('.homebar')) goHome(); return; }
  hold = null;
  if (!drag) return;
  const d0 = drag; drag = null;
  if (d0.t==='back') { const arc = dev.querySelector('#backarc'); if (arc) arc.className = 'backarc'; if (d0.active) { swallow = true; setTimeout(()=>swallow=false, 50); const dx = (e.clientX - d0.sx) / kk * (d0.side==='l' ? 1 : -1); if (dx > 50) back(); } return; }
  if (d0.t==='div') { S.ratio = [.1,1/3,.5,2/3,.9].reduce((a,b)=>Math.abs(b-S.ratio)<Math.abs(a-S.ratio)?b:a); render(); }
  if (d0.t==='vs') render();
  if (d0.t==='dw') { d0.el.classList.remove('lift'); if (Math.hypot(e.clientX-d0.sx, e.clientY-d0.sy) > 4) { swallow = true; setTimeout(()=>{ swallow = false; }, 80); } return; }
  if (d0.t==='win' && form()!=='desktop') { const w = d0.w; if (d0.snap) { const z = snapZones(d0.snap, d0.B.w, d0.B.h, d0.portrait); w.max = false; w.sn = true; [w.x, w.y, w.w, w.h] = z; } else w.sn = w.sn && false; render(); return; }
  if (d0.t==='win') { if (d0.snap) { const d = dims(), bh = 13*4.6, w = d0.w; w.max = d0.snap==='t'; if (d0.snap!=='t') { w.x = d0.snap==='l' ? 0 : Math.round(d.w/2); w.y = 0; w.w = Math.round(d.w/2); w.h = Math.round(d.h - bh); } } render(); }
});
dev.addEventListener('pointercancel', () => { if (pdrag) { pdrag.el.style.scrollSnapType = ''; pdrag = null; } if (lp) { clearTimeout(lp.t); lp = null; } if (drag && drag.t==='gk') gkey(drag.el, false); if (drag && drag.t==='hi' && drag.moved) render(); drag = null; if (hold && hold!=='done') clearTimeout(hold); hold = null; const arc = dev.querySelector('#backarc'); if (arc) arc.className = 'backarc'; });

setInterval(() => { if (!document.hidden && !drag && !dev.querySelector('input:focus,textarea:focus')) { const tn = timeStr(); dev.querySelectorAll('.sb>.l, .lk-time, .clockb b').forEach(el=>{ if (el.classList.contains('l')) el.firstChild.textContent = tn; else el.textContent = tn; }); } }, 15000);
render();

/* ---- FluidOS native layer (native.js, native-apps.js, native-touch.js, native-widgets.js, native-start.js) ---- */
(() => {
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


/* FluidOS native layer, part 2: only real apps, real notifications and controls,
   and FluidOS's own Store, Settings and Notes working on the real system. */

  /* ---------- the app catalog: every built-in app is a real app or is gone ---------- */
  // Built-in names that a real Linux app now fills (desktop file id)
  // Dan's own Fluid apps (github.com/Lin8x) come first; a GNOME app fills in if one is missing
  const OWN = {gallery:'FluidGallery', library:'FluidLibrary', messages:'io.github.Lin8x.FluidMessages', files:'io.github.lin8x.fluidtransfer', music:'FluidMusic', camera:'io.github.lin8x.fluidcamera',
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
  ['chatter', 'rides', 'recipes', 'trailmap', 'radar', 'podplay', 'arcade', 'oldgame', 'admin', 'flows', 'transfer'].forEach(id => { A[id].gone = true; });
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
    setList(PAGE1, pick(['calendar', 'gallery', 'camera', 'mail', 'clock', 'weather', 'maps', 'notes', 'settings', 'store', 'files', 'music', 'library', 'budget', 'seccenter', x('io.github.lin8x.fluidlink'), 'tasks', 'terminal', 'monitor', x('fluidos-powershell')]));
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

/* FluidOS native layer, part 5: the start menu on the desktop layout. Like Windows' or Kali's menu, every app
   is sorted into categories down the side (from the categories each app declares in its .desktop file), with
   pinned apps, search, recent files and power at hand, drawn in FluidShell's glass style. Phones and tablets
   keep their full-screen app library. */

  const SCATS = [
    ['fluid', 'Fluid apps', 'stack', '#0a84ff'], ['internet', 'Internet', 'globe', '#30b0c7'], ['office', 'Office', 'doc', '#ff9500'],
    ['graphics', 'Graphics and photos', 'img', '#ff2d55'], ['media', 'Music and video', 'play', '#af52de'], ['games', 'Games', 'pad', '#34c759'],
    ['dev', 'Development', 'code', '#5e5ce6'], ['security', 'Network and security', 'shield', '#ff3b30'], ['edu', 'Education and science', 'book', '#a2845e'],
    ['android', 'Android apps', 'droid', '#3ddc84'], ['system', 'System', 'gear', '#8e8e93'], ['utils', 'Accessories', 'box', '#64d2ff']];
  const OWNCAT = {settings:'system', store:'system', terminal:'system', monitor:'system', notes:'office'};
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

})();
}
