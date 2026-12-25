#!/usr/bin/env python3
"""Builds the FluidShell UI (shell/) from the approved-draft mockup plus the FluidOS native layer.

Usage: build-shell.py MOCKUP_DIR OUT_DIR
Copies index.html, app.js and styles.css from the mockup, applies the small patches
below (each must match exactly once), appends native.js inside app.js's block, and adds native-pre.js, native.css and vendor/.
"""
import os, shutil, sys

src, out = sys.argv[1], sys.argv[2]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "shell")

PATCHES = {
    "app.js": [
        ("(mem/1024+1.1).toFixed(1)} of 8 GB", "fnMemU(mem).toFixed(1)} of ${FNI.memT} GB"),
        ("((mem/1024+1.1)/8*100)", "(fnMemU(mem)/FNI.memT*100)"),
        ("row({t:'Name',v:'Alex’s Pixel 7'}),row({t:'Model',v:'Pixel 7 (panther)'}),row({t:'Processor',v:'Google Tensor G2'}),row({t:'Memory',v:'8 GB'}),row({t:'Graphics',v:'Mali-G710 (Android driver)'}),row({t:'FluidOS',v:'0.1.0 · Stable'}),row({t:'Kernel',v:'Android GKI 6.1 + Halium'}),row({t:'Android container',v:'Android 13'})",
         "row({t:'Name',v:esc(FNI.name)}),row({t:'Model',v:esc(FNI.model)}),row({t:'Processor',v:esc(FNI.cpu)}),row({t:'Memory',v:esc(FNI.mem)}),row({t:'Graphics',v:esc(FNI.gpu)}),row({t:'FluidOS',v:'0.3 preview'+(FNI.build?' · build '+esc(FNI.build):'')+' · '+esc(FNI.os)}),row({t:'Kernel',v:esc(FNI.kernel)}),row({t:'Android container',v:esc(FNI.android)})"),
        # widgets: native-widgets.js swaps in real versions of these
        ("const appWidBody = ", "let appWidBody = "),
        ("const launchHTML = ", "let launchHTML = "),
        ("const actsOf = ", "let actsOf = "),
        ("const autoTpls = ", "let autoTpls = "),
        ("const wbHTML = ", "let wbHTML = "),
        ("const wbPrev = ", "let wbPrev = "),
        ("<small>${esc(c.sub)} · 2 min ago</small>", "<small>${esc(c.sub)}${c.when?' · '+esc(c.when):''}</small>"),
        ("${S.set.lockwid?`<div class=\"lk-w\"><span>${ic('sun')} 8° Riverside</span><span>${ic('clock')} Design review 10:30</span><span>${ic('batt')} 82%</span></div>`:''}",
         "${S.set.lockwid&&window.__lockWid?`<div class=\"lk-w\">${__lockWid()}</div>`:''}"),
        ("${row({t:'When tapped',v:c&&c.kind==='app'?'Its own buttons':'Open '+esc(widApp(id)&&A[widApp(id)]?A[widApp(id)].n:'the widget'),chev:1,act:'toast',data:'data-msg=\"Pick: open the app, a shortcut, a flow, or nothing\"'})}</div>",
         "</div>${window.__wczExtra?__wczExtra(id):''}"),
        ('data-act="toast" data-msg="Exported as ${esc(w.n)}.fwidget. Share it, and it works for anyone with ${esc(a.n)}"', 'data-act="abexp"'),
        ("<small>Web API, shell command, RSS or Home Assistant</small>", "<small>A web API, a command's output or an RSS feed</small>"),
        # Files: no made-up network computers
        ("<div class=\"hdr\" style=\"margin-top:.8em\">Network</div>${row({t:'Alex’s Laptop',sq:['pc','#5856d6']})}${row({t:'Home NAS (SMB)',sq:['net','#5856d6']})}${row({t:'Connect to server…',sq:['plus','#8e8e93'],act:'toast',data:'data-msg=\"SMB, SFTP, WebDAV, NFS or FTP\"'})}</nav>", "</nav>"),
        ('<span style="flex:1">Alex Rivera</span>', '<span style="flex:1">${esc(FNI.user)}</span>'),
        ('data-act="toast" data-msg="Power: Sleep, Restart, Shut down" aria-label="Power"', 'data-act="power" aria-label="Power"'),
        ("const form = () => {", "let form = () => {"),
        ("const openApp = (id) => {", "let openApp = (id) => {"),
        ("const appHTML = (id) => ({", "let appHTML = (id) => ({"),
        ("}, 480)};", "}, 560)};"),
        # a long press counts only if the finger was really held (the host reports GTK's own press and release times)
        ("t:setTimeout(()=>{ lp = null; swallow = true;", "t:setTimeout(()=>{ if (window.__fluidQuick && __fluidQuick()) { lp = null; return; } lp = null; swallow = true;"),
        ('font-size:.8em">AR</span>', 'font-size:.8em">${esc(FNI.initials)}</span>'),
        ("${S.wins.filter(w=>!w.min && w.ws===S.ws).map(winHTML).join('')}", "${window.FLUID_NOWIN?'':S.wins.filter(w=>!w.min && w.ws===S.ws).map(winHTML).join('')}"),
        ("Linux:id=>['FluidOS','Flatpak','x86'].includes(A[id].src)", "Linux:id=>['FluidOS','Flatpak','x86','Linux'].includes(A[id].src)"),
        ("  if (a.g === 'cal') return", "  if (a.img) return `<span class=\"ico img\" ${extra}><img src=\"file://${encodeURI(a.img)}\" alt=\"\"></span>`;\n  if (a.g === 'cal') return"),
        ("/* FluidOS shell mockup. Simulation only: no real system calls. All people, messages and files are made up. */",
         "/* FluidShell UI, built from the Draft 3 mockup. native.js swaps in the real system where it can; the rest is sample content. */"),
    ],
    "index.html": [
        ('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">\n', ""),
        ('<link rel="stylesheet" href="styles.css">', '<link rel="stylesheet" href="styles.css">\n<link rel="stylesheet" href="vendor/xterm.css">\n<link rel="stylesheet" href="native.css">'),
        ('<script src="app.js"></script>', '<script src="native-pre.js"></script>\n<script src="vendor/xterm.js"></script>\n<script src="vendor/addon-fit.js"></script>\n<script src="app.js"></script>'),
        ("<title>FluidOS shell mockup</title>", "<title>FluidOS</title>"),
    ],
}

NATIVE_PARTS = ("native.js", "native-apps.js", "native-touch.js", "native-widgets.js", "native-start.js")
os.makedirs(out, exist_ok=True)
for name in ("index.html", "app.js", "styles.css"):
    text = open(os.path.join(src, name), encoding="utf-8").read()
    for old, new in PATCHES.get(name, []):
        n = text.count(old)
        if n != 1:
            sys.exit(f"{name}: patch matched {n} times: {old[:70]!r}")
        text = text.replace(old, new)
    if name == "app.js":
        # app.js is one block; native.js must run inside it to reach the shell's state.
        body = text.rstrip()
        if not body.endswith("}"):
            sys.exit("app.js: expected the file to end with its closing brace")
        parts = [open(os.path.join(here, n), encoding="utf-8").read() for n in NATIVE_PARTS]
        native = "(() => {\n" + "\n".join(parts) + "\n})();\n"
        text = body[:-1] + "\n/* ---- FluidOS native layer (" + ", ".join(NATIVE_PARTS) + ") ---- */\n" + native + "}\n"
    open(os.path.join(out, name), "w", encoding="utf-8").write(text)
if os.path.abspath(out) != os.path.abspath(here):
    for name in ("native-pre.js", "native.css"):  # the native parts are inside app.js
        shutil.copy(os.path.join(here, name), out)
    shutil.copytree(os.path.join(here, "vendor"), os.path.join(out, "vendor"), dirs_exist_ok=True)
print("shell built in", out)
