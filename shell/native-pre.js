/* FluidOS 0.1: bridge to the FluidShell host. Loaded before app.js. */
(() => {
  const P = new URLSearchParams(location.search);
  const bridge = !!(window.webkit && webkit.messageHandlers && webkit.messageHandlers.fluid);
  let seq = 0; const pend = {}; const subs = {};
  window.fluid = {
    native: P.has('native'), bridge, form: P.get('form'),
    call: (fn, ...args) => bridge ? new Promise((res, rej) => { const id = ++seq; pend[id] = {res, rej}; webkit.messageHandlers.fluid.postMessage(JSON.stringify({id, fn, args})); }) : Promise.reject(new Error('Runs only inside FluidOS')),
    on: (name, f) => { (subs[name] = subs[name] || []).push(f); },
  };
  window.fluidReply = (id, ok, val) => { const p = pend[id]; if (!p) return; delete pend[id]; ok ? p.res(val) : p.rej(new Error(val)); };
  window.fluidEvent = (name, args) => (subs[name] || []).forEach(f => f(...args));
  /* Values the patched app.js reads; filled in from the real system once the bridge answers. */
  window.FNI = {name:'FluidOS preview', model:'Virtual machine', cpu:'—', mem:'—', gpu:'—', os:'FluidOS 0.1 preview', kernel:'—', android:'Not installed yet', user:'You', initials:'Me', memT:8, memU:null};
  window.fnMemU = mem => FNI.memU != null ? FNI.memU : (mem/1024 + 1.1);
  if (window.fluid.native) document.documentElement.classList.add('kiosk');
})();
