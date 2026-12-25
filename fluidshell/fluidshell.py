#!/usr/bin/env python3
"""FluidShell host (FluidOS 0.3 preview).

Opens the FluidShell web UI full screen in WebKitGTK and gives it a small,
local bridge to the real system: files, processes, system info, power and a
real terminal (PTY), plus the system controls (Wi-Fi, Bluetooth, sound, display),
a notification server, and the Store's back ends (Flathub, GitHub releases, apt, Waydroid).

Modes: --mode=kiosk (default, whole shell in one full-screen window, used under cage),
--mode=background and --mode=panel (the desktop session under labwc), --mode=app --app=ID (one app window).
Run on any Linux desktop for a quick look:  python3 fluidshell.py --windowed
"""
import base64
import fcntl
import json
import os
import platform
import pty
import shutil
import signal
import socket
import stat
import re
import struct
import threading
import urllib.parse
import urllib.request
import subprocess
import sys
import termios
import time
import zipfile
import gzip
import xml.etree.ElementTree as ET

import gi

gi.require_version("Gtk", "3.0")
gi.require_version("Gdk", "3.0")
gi.require_version("WebKit2", "4.1")
from gi.repository import Gdk, Gio, GLib, Gtk, WebKit2  # noqa: E402

try:
    gi.require_version("GtkLayerShell", "0.1")
    from gi.repository import GtkLayerShell  # noqa: E402
except (ValueError, ImportError):
    GtkLayerShell = None

HERE = os.path.dirname(os.path.abspath(__file__))
SHELL_DIRS = [os.environ.get("FLUID_SHELL_DIR", "/nonexistent"), os.path.join(HERE, "..", "shell"), "/usr/share/fluidos/shell"]
HOME = os.path.expanduser("~")
TRASH = os.path.join(HOME, ".local/share/Trash/files")
CONF = os.path.join(HOME, ".config/fluidos")
SETTINGS = os.path.join(CONF, "settings.json")
CTL = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "fluidos-ctl.sock")
TOPLEVELS = next((p for p in (os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "toplevels", "fluid-toplevels"),
                              "/usr/lib/fluidos/fluid-toplevels") if os.path.exists(p)), None)
CATS = [("Game", "Games"), ("AudioVideo", "Entertainment"), ("Graphics", "Creativity"), ("Office", "Productivity"),
        ("Network", "Productivity"), ("Development", "Utilities"), ("System", "Utilities"), ("Utility", "Utilities")]
TEXT_EXT = {".txt", ".md", ".conf", ".cfg", ".ini", ".sh", ".py", ".js", ".json", ".css", ".html",
            ".xml", ".yml", ".yaml", ".toml", ".log", ".list", ".service", ".rules", ".desktop", ".csv"}


def cmdline_opt(name):
    try:
        for part in open("/proc/cmdline").read().split():
            if part.startswith(name + "="):
                return part.split("=", 1)[1]
    except OSError:
        pass
    return None


def looks_text(path, size):
    ext = os.path.splitext(path)[1].lower()
    if ext in TEXT_EXT:
        return True
    if ext or size > 256 * 1024:
        return False
    try:
        with open(path, "rb") as f:
            chunk = f.read(2048)
        chunk.decode("utf-8")
        return b"\0" not in chunk
    except (OSError, UnicodeDecodeError):
        return False


def run(cmd, admin=False, timeout=20):
    if admin and os.geteuid() != 0:
        cmd = ["sudo", "-n"] + cmd
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    if p.returncode != 0:
        raise RuntimeError((p.stderr or p.stdout or "failed").strip()[:300])
    return p.stdout


class Api:
    """Every public method is callable from the shell as fluid.call(name, ...args)."""

    def __init__(self, host):
        self.host = host
        self.ptys = {}
        self.cpu_prev = {}

    # ---------- system ----------
    def sysinfo(self):
        osr = {}
        try:
            for line in open("/etc/os-release"):
                if "=" in line:
                    k, v = line.rstrip().split("=", 1)
                    osr[k] = v.strip('"')
        except OSError:
            pass
        mem = {}
        for line in open("/proc/meminfo"):
            k, v = line.split(":")
            mem[k] = int(v.split()[0])
        cpu = "Unknown"
        for line in open("/proc/cpuinfo"):
            if line.startswith("model name"):
                cpu = line.split(":", 1)[1].strip()
                break
        du = shutil.disk_usage("/")
        batt = None
        for b in ("BAT0", "BAT1"):
            p = f"/sys/class/power_supply/{b}/capacity"
            if os.path.exists(p):
                batt = int(open(p).read())
        gpu = ""
        try:
            gpu = [line.split(": ", 1)[1] for line in run(["lspci"]).splitlines() if " VGA " in line or "3D" in line][0]
        except Exception:
            pass
        product = ""
        try:
            product = open("/sys/class/dmi/id/product_name").read().strip()
        except OSError:
            pass
        return {
            "hostname": socket.gethostname(), "user": os.environ.get("USER", "fluid"), "home": HOME,
            "os": osr.get("PRETTY_NAME", "Linux"), "version": osr.get("VERSION_ID", ""),
            "build": (open("/etc/fluidos-build").read().strip() if os.path.exists("/etc/fluidos-build") else ""),
            "kernel": platform.release(), "cpu": cpu, "cores": os.cpu_count(),
            "mem_total": mem.get("MemTotal", 0) * 1024, "mem_avail": mem.get("MemAvailable", 0) * 1024,
            "disk_total": du.total, "disk_free": du.free, "battery": batt, "gpu": gpu, "model": product,
            "uptime": float(open("/proc/uptime").read().split()[0]), "live": os.path.exists("/run/live") or os.path.exists("/cdrom"),
            "net": self.net(),
        }

    def net(self):
        out = []
        try:
            for line in run(["nmcli", "-t", "-f", "DEVICE,TYPE,STATE,CONNECTION", "dev"]).splitlines():
                d, t, s, c = (line.split(":") + ["", "", "", ""])[:4]
                if t in ("ethernet", "wifi"):
                    out.append({"dev": d, "type": t, "state": s, "conn": c})
        except Exception:
            pass
        try:
            for a in json.loads(run(["ip", "-j", "-4", "addr"])):
                for i in out:
                    if i["dev"] == a["ifname"] and a.get("addr_info"):
                        i["ip"] = a["addr_info"][0]["local"]
        except Exception:
            pass
        return out

    def procs(self):
        rows = []
        clk = os.sysconf("SC_CLK_TCK")
        now = time.monotonic()
        cur = {}
        for pid in os.listdir("/proc"):
            if not pid.isdigit():
                continue
            try:
                with open(f"/proc/{pid}/stat") as f:
                    st = f.read()
                name = st[st.index("(") + 1:st.rindex(")")]
                fields = st[st.rindex(")") + 2:].split()
                ticks = int(fields[11]) + int(fields[12])
                rss = int(fields[21]) * os.sysconf("SC_PAGE_SIZE")
            except (OSError, ValueError, IndexError):
                continue
            cur[pid] = (ticks, now)
            prev = self.cpu_prev.get(pid)
            cpu = 0.0
            if prev and now > prev[1]:
                cpu = (ticks - prev[0]) / clk / (now - prev[1]) * 100
            if rss > 0:
                rows.append([name, round(cpu, 1), round(rss / 1048576), int(pid)])
        self.cpu_prev = cur
        rows.sort(key=lambda r: (-r[1], -r[2]))
        return rows[:14]

    def kill(self, pid):
        os.kill(int(pid), signal.SIGTERM)
        return True

    def power(self, action):
        if action not in ("poweroff", "reboot", "suspend"):
            raise ValueError("unknown power action")
        subprocess.Popen(["systemctl", action])
        return True

    # ---------- files ----------
    def ls(self, path, hidden=False):
        path = os.path.expanduser(path)
        items = []
        with os.scandir(path) as it:
            for e in it:
                if not hidden and e.name.startswith("."):
                    continue
                try:
                    st = e.stat(follow_symlinks=True)
                except OSError:
                    st = e.stat(follow_symlinks=False)
                is_dir = stat.S_ISDIR(st.st_mode)
                n = None
                if is_dir:
                    try:
                        n = len(os.listdir(e.path))
                    except OSError:
                        n = None
                items.append({
                    "name": e.name, "dir": is_dir, "size": st.st_size, "mtime": st.st_mtime, "n": n,
                    "link": os.readlink(e.path) if e.is_symlink() else None,
                    "text": (not is_dir) and looks_text(e.path, st.st_size),
                    "mode": stat.filemode(st.st_mode),
                })
        items.sort(key=lambda x: (not x["dir"], x["name"].lower()))
        return items

    def recents(self):
        found = []
        for root, dirs, files in os.walk(HOME):
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            if root.count(os.sep) - HOME.count(os.sep) > 3:
                dirs[:] = []
            for f in files:
                if f.startswith("."):
                    continue
                p = os.path.join(root, f)
                try:
                    found.append((os.stat(p).st_mtime, p))
                except OSError:
                    pass
        found.sort(reverse=True)
        out = []
        for _, p in found[:12]:
            st = os.stat(p)
            out.append({"name": os.path.basename(p), "path": p, "dir": False, "size": st.st_size, "mtime": st.st_mtime,
                        "text": looks_text(p, st.st_size), "mode": stat.filemode(st.st_mode)})
        return out

    def read(self, path):
        with open(path, "rb") as f:
            data = f.read(1024 * 1024)
        return data.decode("utf-8", "replace")

    def write(self, path, text, admin=False):
        if admin and not os.access(path, os.W_OK):
            subprocess.run(["sudo", "-n", "tee", path], input=text, text=True, capture_output=True, check=True)
        else:
            with open(path, "w") as f:
                f.write(text)
        return True

    def mkdir(self, path, admin=False):
        if admin:
            run(["mkdir", "-p", path], admin=True)
        else:
            os.makedirs(path, exist_ok=True)
        return True

    def rename(self, src, dst, admin=False):
        if admin:
            run(["mv", "-n", src, dst], admin=True)
        else:
            if os.path.exists(dst):
                raise FileExistsError(os.path.basename(dst) + " already exists")
            os.rename(src, dst)
        return True

    def delete(self, path, admin=False):
        if path.startswith(HOME + "/") and not path.startswith(TRASH):
            os.makedirs(TRASH, exist_ok=True)
            dst = os.path.join(TRASH, os.path.basename(path))
            if os.path.exists(dst):
                dst += "." + str(int(time.time()))
            shutil.move(path, dst)
            return "trash"
        run(["rm", "-rf", "--one-file-system", path], admin=admin)
        return "deleted"

    def copy(self, src, dstdir, move=False, admin=False):
        name = os.path.basename(src.rstrip("/"))
        dst = os.path.join(dstdir, name)
        if os.path.exists(dst):
            base, ext = os.path.splitext(name)
            dst = os.path.join(dstdir, f"{base} copy{ext}")
        if admin:
            run(["mv" if move else "cp", "-a", src, dst], admin=True)
        elif move:
            shutil.move(src, dst)
        elif os.path.isdir(src):
            shutil.copytree(src, dst, symlinks=True)
        else:
            shutil.copy2(src, dst)
        return os.path.basename(dst)

    def compress(self, path):
        base = os.path.splitext(path)[0] if os.path.isfile(path) else path
        out = base + ".zip"
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
            if os.path.isdir(path):
                for root, _, files in os.walk(path):
                    for f in files:
                        p = os.path.join(root, f)
                        z.write(p, os.path.relpath(p, os.path.dirname(path)))
            else:
                z.write(path, os.path.basename(path))
        return os.path.basename(out)

    def extract(self, path):
        out = path
        for ext in (".tar.gz", ".tgz", ".tar.xz", ".zip", ".tar"):
            if out.endswith(ext):
                out = out[: -len(ext)]
                break
        if out == path:
            out += ".d"
        os.makedirs(out, exist_ok=True)
        shutil.unpack_archive(path, out)
        return os.path.basename(out)

    def info(self, path):
        st = os.lstat(path)
        import pwd, grp
        try:
            owner = pwd.getpwuid(st.st_uid).pw_name + ":" + grp.getgrgid(st.st_gid).gr_name
        except KeyError:
            owner = f"{st.st_uid}:{st.st_gid}"
        return {"mode": stat.filemode(st.st_mode), "owner": owner, "size": st.st_size, "mtime": st.st_mtime}

    # ---------- apps and windows ----------
    def apps(self):
        theme = Gtk.IconTheme.get_default()
        out = []
        for a in Gio.AppInfo.get_all():
            if not a.should_show() or not isinstance(a, Gio.DesktopAppInfo):
                continue
            icon = None
            gi_ = a.get_icon()
            if gi_:
                info = theme.lookup_by_gicon(gi_, 128, 0)
                icon = info.get_filename() if info else None
            cats = a.get_categories() or ""
            cat = next((c for k, c in CATS if k in cats.split(";")), "Utilities")
            did = a.get_id()[:-8] if a.get_id().endswith(".desktop") else a.get_id()
            fn = a.get_filename() or ""
            src = ("Flatpak" if "/flatpak/" in fn else "GitHub" if (a.get_string("X-FluidOS-Source") or "").startswith("github:")
                   else "Android" if did.startswith("waydroid.") else "System" if fn.startswith(("/usr/local", HOME)) else "Linux")
            out.append({"id": did, "name": a.get_display_name(), "icon": icon, "cat": cat, "cats": cats, "src": src,
                        "wmclass": a.get_startup_wm_class() or "", "desc": a.get_description() or "",
                        "exec": os.path.basename(a.get_executable() or ""),
                        "actions": [{"id": x, "name": a.get_action_name(x)} for x in a.list_actions()]})
        out.sort(key=lambda x: x["name"].lower())
        return out

    def launch(self, app, arg=None, fallback=None):
        if app.startswith("x:"):
            info = Gio.DesktopAppInfo.new(app[2:] + ".desktop")
            if not info:
                raise ValueError("App not found: " + app[2:])
            # A folder or file goes along (FluidFiles opens a folder when it's the file manager)
            files = [Gio.File.new_for_path(os.path.expanduser(str(arg)))] if arg and info.supports_files() else []
            if not fallback:
                info.launch(files, None)
                return True
            # With a fallback: if the app quits with an error within a few seconds (FluidFiles can't
            # draw on a computer with no working graphics driver, like a VM), open the built-in app.
            started = time.monotonic()
            def gone(pid, status, *a):
                GLib.spawn_close_pid(pid)
                if status != 0 and time.monotonic() - started < 8:
                    self.launch(fallback, arg)
            info.launch_uris_as_manager([f.get_uri() for f in files], None, GLib.SpawnFlags.SEARCH_PATH | GLib.SpawnFlags.DO_NOT_REAP_CHILD,
                                        None, None, lambda ai, pid, *a: GLib.child_watch_add(GLib.PRIORITY_DEFAULT, pid, gone), None)
        else:
            cmd = [sys.executable, os.path.abspath(__file__), "--mode=app", "--app=" + app]
            if arg:
                cmd.append("--arg=" + str(arg))
            env = dict(os.environ, GTK_CSD="0")  # FluidShell app windows use the window manager's title bar
            p = subprocess.Popen(cmd, env=env, start_new_session=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            GLib.child_watch_add(GLib.PRIORITY_DEFAULT, p.pid, lambda *a: None)
        return True

    # ---------- widgets: everything they show comes from the real system ----------
    def app_action(self, app, action):
        """Runs one of an app's own .desktop actions (New window, New message...), for shortcut widgets."""
        info = Gio.DesktopAppInfo.new(app[2:] + ".desktop") if app.startswith("x:") else None
        if not info or action not in info.list_actions():
            raise ValueError("no such action")
        info.launch_action(action, None)
        return True

    def recent_files(self, app=None, n=4):
        """The newest files in the desktop's recent list (~/.local/share/recently-used.xbel), optionally only those an app opened."""
        try:
            import xml.etree.ElementTree as ET
            root = ET.parse(os.path.join(HOME, ".local/share/recently-used.xbel")).getroot()
        except Exception:
            return []
        want = None
        if app and app.startswith("x:"):
            info = Gio.DesktopAppInfo.new(app[2:] + ".desktop")
            want = {x.lower() for x in (info.get_name() if info else "", os.path.basename(info.get_executable() or "") if info else "") if x}
        out = []
        for b in root.iter("bookmark"):
            uri = b.get("href", "")
            if not uri.startswith("file://"):
                continue
            apps = {x.get("name", "").lower() for x in b.iter() if x.tag.endswith("application")}
            if want and not (apps & want):
                continue
            path = urllib.parse.unquote(uri[7:])
            if os.path.exists(path):
                out.append({"path": path, "name": os.path.basename(path), "t": b.get("visited") or b.get("modified") or ""})
        out.sort(key=lambda x: x["t"], reverse=True)
        return out[:int(n)]

    def open_with(self, app, path):
        info = Gio.DesktopAppInfo.new(app[2:] + ".desktop") if app and app.startswith("x:") else None
        uri = Gio.File.new_for_path(path).get_uri()
        if info:
            info.launch_uris([uri], None)
        else:
            Gio.AppInfo.launch_default_for_uri(uri, None)
        return True

    def media(self, cmd=None, player=None):
        """The music or video that is playing (any MPRIS player, through playerctl), and its controls."""
        base = ["playerctl"] + (["-p", player] if player else [])
        if cmd:
            if cmd not in ("play-pause", "next", "previous"):
                raise ValueError("bad media command")
            subprocess.run(base + [cmd], capture_output=True, timeout=4)
            time.sleep(0.3)
        out = []
        try:
            names = subprocess.run(["playerctl", "-l"], capture_output=True, text=True, timeout=4).stdout.split()
        except Exception:
            return out
        for name in names:
            if player and name != player:
                continue
            fmt = "{{status}}\t{{title}}\t{{artist}}\t{{mpris:artUrl}}"
            r = subprocess.run(["playerctl", "-p", name, "metadata", "--format", fmt], capture_output=True, text=True, timeout=4)
            if r.returncode != 0:
                continue
            st, title, artist, art = (r.stdout.rstrip("\n").split("\t") + ["", "", "", ""])[:4]
            out.append({"player": name, "status": st, "title": title, "artist": artist, "art": art if art.startswith("file://") else ""})
        out.sort(key=lambda x: x["status"] != "Playing")
        return out

    def batteries(self):
        """This device's battery and those of connected Bluetooth devices (UPower)."""
        out = []
        for d in sorted(os.listdir("/sys/class/power_supply")) if os.path.isdir("/sys/class/power_supply") else []:
            p = os.path.join("/sys/class/power_supply", d)
            try:
                if open(os.path.join(p, "type")).read().strip() != "Battery":
                    continue
                cap = int(open(os.path.join(p, "capacity")).read().strip())
                st = open(os.path.join(p, "status")).read().strip()
                out.append({"name": "This device", "kind": "pc", "pct": cap, "charging": st == "Charging"})
            except Exception:
                pass
        try:
            devs = subprocess.run(["upower", "-e"], capture_output=True, text=True, timeout=4).stdout.split()
            for dv in devs:
                if "battery_BAT" in dv or "DisplayDevice" in dv or "line_power" in dv:
                    continue
                info = subprocess.run(["upower", "-i", dv], capture_output=True, text=True, timeout=4).stdout
                pct = re.search(r"percentage:\s+(\d+)", info)
                model = re.search(r"model:\s+(.+)", info)
                if pct:
                    out.append({"name": model.group(1).strip() if model else "Device", "kind": "spk", "pct": int(pct.group(1)), "charging": False})
        except Exception:
            pass
        return out

    def load(self):
        """CPU use since the last call, memory and storage, for the system widget."""
        with open("/proc/stat") as f:
            v = [int(x) for x in f.readline().split()[1:]]
        idle, total = v[3] + v[4], sum(v)
        last = getattr(self, "_cpu_last", None)
        self._cpu_last = (idle, total)
        cpu = 0 if not last or total == last[1] else round(100 * (1 - (idle - last[0]) / (total - last[1])))
        mem = {}
        for line in open("/proc/meminfo"):
            k, val = line.split(":", 1)
            mem[k] = int(val.split()[0])
        st = os.statvfs(HOME)
        return {"cpu": cpu, "mem": round(100 * (1 - mem.get("MemAvailable", 0) / max(1, mem.get("MemTotal", 1)))),
                "memT": round(mem.get("MemTotal", 0) / 1048576, 1), "disk": round(100 * (1 - st.f_bavail / max(1, st.f_blocks))),
                "diskFree": round(st.f_bavail * st.f_frsize / 1e9, 1)}

    def weather(self, city=""):
        """Weather from Open-Meteo (no account needed). The place is the city set in the widget, or found from the IP address. Cached 20 minutes."""
        key = city.strip().lower()
        c = getattr(self, "_wx", None)
        if c and c[0] == key and time.time() - c[1] < 1200:
            return c[2]
        def get(url):
            req = urllib.request.Request(url, headers={"User-Agent": "FluidOS"})
            with urllib.request.urlopen(req, timeout=8) as r:
                return json.loads(r.read().decode())
        if key:
            g = get("https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + urllib.parse.quote(city.strip()))
            if not g.get("results"):
                raise ValueError("Can't find " + city)
            r0 = g["results"][0]
            lat, lon, place = r0["latitude"], r0["longitude"], r0["name"]
        else:
            g = get("http://ip-api.com/json/?fields=status,city,lat,lon")
            if g.get("status") != "success":
                raise ValueError("Can't tell where you are: set a city")
            lat, lon, place = g["lat"], g["lon"], g["city"]
        w = get(f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,weather_code"
                "&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=5")
        now_i = 0
        hours = w.get("hourly", {}).get("time", [])
        cur_t = w.get("current", {}).get("time", "")
        for i, t in enumerate(hours):
            if t[:13] >= cur_t[:13]:
                now_i = i
                break
        out = {"place": place, "temp": round(w["current"]["temperature_2m"]), "code": w["current"]["weather_code"],
               "hi": round(w["daily"]["temperature_2m_max"][0]), "lo": round(w["daily"]["temperature_2m_min"][0]),
               "hours": [[hours[i][11:13], round(w["hourly"]["temperature_2m"][i]), w["hourly"]["weather_code"][i]] for i in range(now_i, min(now_i + 6, len(hours)))],
               "days": [[w["daily"]["time"][i], round(w["daily"]["temperature_2m_max"][i]), round(w["daily"]["temperature_2m_min"][i]), w["daily"]["weather_code"][i]]
                        for i in range(1, len(w["daily"]["time"]))]}
        self._wx = (key, time.time(), out)
        return out

    def wsource(self, src, u, p=""):
        """Reads a value for a widget you made: a web API (JSON, with a path like data.price), a command's output, or an RSS feed."""
        if src == "json":
            req = urllib.request.Request(u, headers={"User-Agent": "FluidOS", "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=10) as r:
                v = json.loads(r.read().decode())
            for part in [x for x in re.split(r"\.|\[|\]", p.strip().lstrip("$").strip(".")) if x != ""]:
                v = v[int(part)] if isinstance(v, list) else v[part]
            if isinstance(v, float):
                v = f"{v:,.2f}".rstrip("0").rstrip(".")
            return {"val": v if isinstance(v, str) else json.dumps(v)}
        if src == "shell":
            r = subprocess.run(["bash", "-lc", u], capture_output=True, text=True, timeout=10)
            lines = [x for x in r.stdout.splitlines() if x.strip()] or [r.stderr.strip() or "(no output)"]
            try:
                i = max(1, int(p or 1)) - 1
            except ValueError:
                i = 0
            return {"val": lines[min(i, len(lines) - 1)].strip()[:80]}
        if src == "rss":
            import xml.etree.ElementTree as ET
            req = urllib.request.Request(u, headers={"User-Agent": "FluidOS"})
            with urllib.request.urlopen(req, timeout=10) as r:
                root = ET.fromstring(r.read())
            titles = [e.text or "" for e in root.iter() if e.tag.split("}")[-1] == "title"][1:]
            return {"val": titles[0][:80] if titles else "(empty feed)", "n": len(titles)}
        raise ValueError("unknown source")

    def widget_export(self, name, data):
        """Saves a widget you made as a .fwidget file in Documents, to share or keep."""
        d = os.path.join(HOME, "Documents")
        os.makedirs(d, exist_ok=True)
        safe = re.sub(r"[^\w .-]", "", name).strip() or "widget"
        path = os.path.join(d, safe + ".fwidget")
        with open(path, "w") as f:
            json.dump(data, f, indent=2)
        return path

    def open_path(self, path):
        Gio.AppInfo.launch_default_for_uri(Gio.File.new_for_path(path).get_uri(), None)
        return True

    def top(self, cmd, tid):
        if cmd not in ("activate", "minimize", "unminimize", "maximize", "unmaximize", "close"):
            raise ValueError("bad window command")
        self.host.top_send(f"{cmd} {int(tid)}")
        return True

    def set_input(self, rects, full=False):
        self.host.set_input(rects, full)
        return True

    def set_keyboard(self, on):
        self.host.set_keyboard(bool(on))
        return True

    def set_reserve(self, bottom, top=0):
        self.host.set_reserve(int(bottom), int(top))
        return True

    def settings_load(self):
        try:
            with open(SETTINGS) as f:
                return json.load(f)
        except (OSError, ValueError):
            return None

    def settings_save(self, data):
        os.makedirs(CONF, exist_ok=True)
        tmp = SETTINGS + f".{os.getpid()}"
        with open(tmp, "w") as f:
            json.dump(data, f)
        os.replace(tmp, SETTINGS)
        self.host.settings_written = time.monotonic()
        return True

    def minimize(self):
        self.host.win.iconify()
        return True

    def quit(self):
        GLib.idle_add(Gtk.main_quit)
        return True

    # ---------- layout: screen size and input devices ----------
    def inputs(self):
        """What is plugged in: a touchscreen, a mouse or touchpad, a keyboard."""
        touch = pointer = keyboard = False
        try:
            text = open("/proc/bus/input/devices").read()
        except OSError:
            text = ""
        for blk in text.split("\n\n"):
            h = re.search(r"H: Handlers=(.*)", blk)
            handlers = h.group(1) if h else ""
            prop = re.search(r"B: PROP=(\w+)", blk)
            ev = re.search(r"B: EV=(\w+)", blk)
            p = int(prop.group(1), 16) if prop else 0
            e = int(ev.group(1), 16) if ev else 0
            if p & 0x2 and e & 0x8:  # INPUT_PROP_DIRECT with absolute axes: a touchscreen
                touch = True
            elif "mouse" in handlers:
                pointer = True
            if "kbd" in handlers and e & 0x100000 and e & 0x20000:  # repeat and LEDs: a real keyboard
                keyboard = True
        return {"touch": touch, "pointer": pointer, "keyboard": keyboard}

    def wm_form(self, form):
        """Phone and tablet: every window full screen with no title bar. Desktop: normal windows."""
        user = os.path.join(HOME, ".config/labwc/rc.xml")
        mark = "<!-- fluidos: touch layout -->"
        if form in ("phone", "tablet"):
            base = None
            for p in ("/etc/xdg/labwc/rc.xml", os.path.join(HERE, "..", "session", "labwc", "rc.xml")):
                if os.path.exists(p):
                    base = open(p).read()
                    break
            if base is None:
                return False
            rules = (mark + '\n  <windowRules>\n    <windowRule identifier="*" serverDecoration="no">\n'
                     '      <action name="Maximize"/>\n    </windowRule>\n  </windowRules>\n')
            base = re.sub(r"<gap>\d+</gap>", "<gap>0</gap>", base)
            base = re.sub(r"<cornerRadius>\d+</cornerRadius>", "<cornerRadius>0</cornerRadius>", base)
            base = base.replace("</labwc_config>", rules + "</labwc_config>")
            os.makedirs(os.path.dirname(user), exist_ok=True)
            cur = open(user).read() if os.path.exists(user) else None
            if cur == base or (cur is not None and mark not in cur):
                return True     # already set (fluid-session writes it before labwc starts), or the user's own file
            with open(user, "w") as f:
                f.write(base)
        elif os.path.exists(user) and mark in open(user).read():
            os.unlink(user)
        else:
            return True
        # Only when the layout really changes: a reconfigure makes labwc rebuild its input devices
        if os.environ.get("LABWC_PID"):
            subprocess.run(["labwc", "--reconfigure"], capture_output=True)
        return True

    def thumb(self, tid):
        """A small screenshot of the screen, kept as the last picture of a window for the app switcher."""
        d = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "fluidos-thumbs")
        os.makedirs(d, exist_ok=True)
        out = os.path.join(d, f"{int(tid)}.png")
        subprocess.run(["grim", "-l", "1", "-s", "0.4", out], capture_output=True, timeout=5)
        return out if os.path.exists(out) else None

    def key(self, combo):
        """Sends a key to the focused window. The back gesture sends the Back key (XF86Back), like
        Android's: GNOME apps and browsers go back on it, and Fluid apps treat it like Alt+Left.
        (wtype can't send Alt+Left reliably: it changes the keymap between keys and the Alt is lost.)"""
        if combo == "back":
            cmd = ["wtype", "-k", "XF86Back"]
        elif combo == "escape":
            cmd = ["wtype", "-k", "Escape"]
        else:
            raise ValueError("unknown key")
        subprocess.run(cmd, capture_output=True, timeout=3)
        return True

    # ---------- quick controls ----------
    def _try(self, cmd, timeout=4):
        try:
            return run(cmd, timeout=timeout)
        except Exception:
            return None

    def _sys(self, cmd, timeout=20):
        """Runs a system command; if the user may not, tries again with sudo (the live user has it)."""
        try:
            return run(cmd, timeout=timeout)
        except Exception:
            return run(cmd, admin=True, timeout=timeout)

    def controls(self):
        st = {}
        r = self._try(["nmcli", "-t", "radio"])
        if r:
            parts = r.strip().split(":")  # WIFI-HW:WIFI:WWAN-HW:WWAN
            st["wifi"] = len(parts) > 1 and parts[1] == "enabled"
            st["wifihw"] = parts[0] == "enabled" and os.path.isdir("/sys/class/ieee80211") and bool(os.listdir("/sys/class/ieee80211"))
            st["wwan"] = len(parts) > 3 and parts[3] == "enabled"
        r = self._try(["nmcli", "-t", "-f", "TYPE,STATE,CONNECTION", "dev"])
        if r:
            st["modem"] = any(line.split(":")[0] in ("gsm", "modem", "wwan") for line in r.splitlines())
            st["wwan"] = st.get("wwan") and st["modem"]
            for line in r.splitlines():
                t, s_, c = (line.split(":") + ["", "", ""])[:3]
                if s_ == "connected" and t in ("wifi", "ethernet") and "conn" not in st:
                    st["conn"], st["conntype"] = c, t
        st["plane"] = st.get("wifihw") and not st.get("wifi") and not st.get("wwan")
        r = self._try(["bluetoothctl", "show"], 3)
        st["bthw"] = bool(r and "Controller" in r)
        st["bt"] = bool(r and re.search(r"Powered: yes", r))
        r = self._try(["wpctl", "get-volume", "@DEFAULT_AUDIO_SINK@"])
        if r:
            m = re.search(r"([\d.]+)", r)
            st["vol"] = float(m.group(1)) if m else None
            st["muted"] = "MUTED" in r
        r = self._try(["brightnessctl", "-m", "-c", "backlight"])
        if r:
            try:
                f = r.strip().splitlines()[0].split(",")
                st["bright"] = int(f[2]) / max(1, int(f[4]))
            except (IndexError, ValueError):
                pass
        r = self._try(["gsettings", "get", "org.gnome.desktop.interface", "color-scheme"])
        st["dark"] = bool(r and "dark" in r)
        r = self._try(["playerctl", "metadata", "--format", "{{status}}\t{{title}}\t{{artist}}\t{{playerName}}\t{{mpris:artUrl}}"], 3)
        if r and r.strip():
            f = (r.rstrip("\n").split("\t") + [""] * 5)[:5]
            st["media"] = {"status": f[0], "title": f[1], "artist": f[2], "player": f[3], "art": f[4]}
        return st

    def set_control(self, k, v):
        on = "on" if v else "off"
        if k == "wifi":
            self._sys(["nmcli", "radio", "wifi", on])
        elif k == "plane":
            self._sys(["nmcli", "radio", "all", "off" if v else "on"])
            self._try(["bluetoothctl", "power", "off" if v else "on"])
        elif k == "bt":
            if v:
                self._try(["rfkill", "unblock", "bluetooth"])
            self._try(["bluetoothctl", "power", on])
        elif k == "vol":
            run(["wpctl", "set-volume", "-l", "1.0", "@DEFAULT_AUDIO_SINK@", f"{max(0.0, min(1.0, float(v))):.2f}"])
            if float(v) > 0:
                self._try(["wpctl", "set-mute", "@DEFAULT_AUDIO_SINK@", "0"])
        elif k == "mute":
            run(["wpctl", "set-mute", "@DEFAULT_AUDIO_SINK@", "1" if v else "0"])
        elif k == "bright":
            self._sys(["brightnessctl", "-c", "backlight", "set", f"{max(1, min(100, round(float(v) * 100)))}%"])
        elif k == "dark":
            run(["gsettings", "set", "org.gnome.desktop.interface", "color-scheme", "prefer-dark" if v else "default"])
            self._try(["gsettings", "set", "org.gnome.desktop.interface", "gtk-theme", "Adwaita-dark" if v else "Adwaita"])
        elif k == "media":
            if v not in ("play-pause", "next", "previous"):
                raise ValueError("bad media command")
            run(["playerctl", v])
        else:
            raise ValueError("unknown control " + k)
        return True

    # ---------- Settings: networks, Bluetooth, sound, displays, storage, time ----------
    def wifi_list(self, rescan=False):
        out = self._sys(["nmcli", "-t", "-f", "IN-USE,SSID,SIGNAL,SECURITY", "dev", "wifi", "list", "--rescan", "yes" if rescan else "auto"], 30)
        nets, seen = [], set()
        for line in out.splitlines():
            parts = re.split(r"(?<!\\):", line)
            if len(parts) < 4:
                continue
            ssid = parts[1].replace("\\:", ":")
            if not ssid or ssid in seen:
                continue
            seen.add(ssid)
            nets.append({"on": parts[0] == "*", "ssid": ssid, "signal": int(parts[2] or 0), "sec": parts[3]})
        nets.sort(key=lambda n: (not n["on"], -n["signal"]))
        return nets

    def wifi_connect(self, ssid, pw=None):
        cmd = ["nmcli", "dev", "wifi", "connect", ssid]
        if pw:
            cmd += ["password", pw]
        return self._sys(cmd, 45).strip()

    def net_forget(self, conn):
        return self._sys(["nmcli", "connection", "delete", conn]).strip()

    def bt_list(self, scan=False):
        if scan:
            self._try(["bluetoothctl", "--timeout", "8", "scan", "on"], 15)
        out = []
        r = self._try(["bluetoothctl", "devices"]) or ""
        for line in r.splitlines():
            m = re.match(r"Device ([0-9A-F:]{17}) (.*)", line)
            if not m:
                continue
            info = self._try(["bluetoothctl", "info", m.group(1)]) or ""
            out.append({"mac": m.group(1), "name": m.group(2), "paired": "Paired: yes" in info, "connected": "Connected: yes" in info,
                        "icon": (re.search(r"Icon: (\S+)", info) or [None, ""])[1]})
        out.sort(key=lambda d: (not d["connected"], not d["paired"], d["name"].lower()))
        return out

    def bt_do(self, action, mac):
        if action not in ("connect", "disconnect", "pair", "remove", "trust") or not re.fullmatch(r"[0-9A-F:]{17}", mac):
            raise ValueError("bad Bluetooth request")
        if action == "connect":
            self._try(["bluetoothctl", "--timeout", "20", "pair", mac], 25)
            self._try(["bluetoothctl", "trust", mac])
        r = run(["bluetoothctl", "--timeout", "20", action, mac], timeout=25)
        return r.strip().splitlines()[-1] if r.strip() else "Done"

    def audio(self):
        """Outputs and inputs from PipeWire (wpctl status)."""
        r = self._try(["wpctl", "status"]) or ""
        res, sec = {"sinks": [], "sources": []}, None
        for line in r.splitlines():
            t = line.strip(" │├└─")
            if t.startswith("Sinks:"):
                sec = "sinks"
                continue
            if t.startswith("Sources:"):
                sec = "sources"
                continue
            if t.endswith(":") or t.startswith(("Filters", "Streams", "Devices", "Clients")) or not t:
                if not t or t.endswith(":"):
                    sec = None if t.endswith(":") else sec
                continue
            m = re.match(r"(\*)?\s*(\d+)\.\s+(.*?)(?:\s+\[vol: ([\d.]+)(?: MUTED)?\])?$", t)
            if m and sec:
                res[sec].append({"id": int(m.group(2)), "name": m.group(3).strip(), "default": bool(m.group(1)), "vol": float(m.group(4) or 0)})
        return res

    def audio_default(self, nid):
        run(["wpctl", "set-default", str(int(nid))])
        return True

    def displays(self):
        r = self._try(["wlr-randr", "--json"])
        if r:
            try:
                return json.loads(r)
            except ValueError:
                pass
        outs, cur = [], None
        for line in (self._try(["wlr-randr"]) or "").splitlines():
            if line and not line.startswith(" "):
                cur = {"name": line.split()[0], "description": line[len(line.split()[0]):].strip(' "'), "modes": [], "enabled": True, "scale": 1.0}
                outs.append(cur)
            elif cur is not None:
                m = re.match(r"\s+(\d+)x(\d+) px, ([\d.]+) Hz(.*)", line)
                if m:
                    cur["modes"].append({"width": int(m.group(1)), "height": int(m.group(2)), "refresh": float(m.group(3)), "current": "current" in m.group(4), "preferred": "preferred" in m.group(4)})
                m = re.match(r"\s+Scale: ([\d.]+)", line)
                if m:
                    cur["scale"] = float(m.group(1))
                m = re.match(r"\s+Enabled: (\w+)", line)
                if m:
                    cur["enabled"] = m.group(1) == "yes"
        return outs

    def display_set(self, name, mode=None, scale=None):
        cmd = ["wlr-randr", "--output", name]
        if mode:
            cmd += ["--mode", mode]
        if scale:
            cmd += ["--scale", str(float(scale))]
        run(cmd)
        return True

    def storage(self):
        out = []
        try:
            for d in json.loads(run(["lsblk", "-J", "-b", "-o", "NAME,SIZE,TYPE,MOUNTPOINT,MODEL,RM"]))["blockdevices"]:
                if d["type"] == "disk" and not d["name"].startswith(("loop", "zram", "sr")):
                    out.append({"name": d["name"], "size": d["size"], "model": (d.get("model") or "").strip(), "removable": d.get("rm")})
        except Exception:
            pass
        du = shutil.disk_usage(HOME)
        dirs = {}
        for n in ("Documents", "Downloads", "Pictures", "Music", "Videos", "Applications"):
            p = os.path.join(HOME, n)
            if os.path.isdir(p):
                r = self._try(["du", "-sb", p], 10)
                dirs[n] = int(r.split()[0]) if r else 0
        fp = self._try(["du", "-sb", os.path.join(HOME, ".local/share/flatpak")], 10)
        if fp:
            dirs["Flatpak apps"] = int(fp.split()[0])
        return {"disks": out, "total": du.total, "free": du.free, "used": du.total - du.free, "dirs": dirs, "live": os.path.exists("/cdrom")}

    def timeinfo(self):
        r = self._try(["timedatectl", "show"]) or ""
        kv = dict(line.split("=", 1) for line in r.splitlines() if "=" in line)
        zones = (self._try(["timedatectl", "list-timezones"]) or "").split()
        return {"tz": kv.get("Timezone", time.tzname[0]), "ntp": kv.get("NTP") == "yes", "synced": kv.get("NTPSynchronized") == "yes", "zones": zones}

    def set_timezone(self, tz):
        self._sys(["timedatectl", "set-timezone", tz])
        return True

    def set_password(self, old, new):
        p = subprocess.run(["passwd"], input=f"{old}\n{new}\n{new}\n", capture_output=True, text=True, timeout=20)
        if p.returncode != 0:
            raise RuntimeError((p.stderr or "Couldn't change the password").strip().splitlines()[-1])
        return True

    # ---------- Store: jobs that run a command and report progress ----------
    def _job(self, title, cmd, env=None, after=None):
        jid = f"j{int(time.time() * 1000) % 10 ** 9}"
        self.host.emit("job", jid, {"title": title, "state": "running", "pct": None, "line": "Starting…"})

        def work():
            line, pct = "", None
            try:
                p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env, bufsize=0)
                buf = b""
                while True:
                    ch = p.stdout.read(256)
                    if not ch:
                        break
                    buf += ch
                    parts = re.split(rb"[\r\n]", buf)
                    buf = parts.pop()
                    for raw in parts:
                        t = raw.decode(errors="ignore").strip()
                        t = re.sub(r"\x1b\[[0-9;?]*[A-Za-z]", "", t)
                        if not t:
                            continue
                        m = re.findall(r"(\d{1,3})%", t)
                        if m:
                            pct = min(100, int(m[-1]))
                        line = t[:160]
                        self.host.emit("job", jid, {"title": title, "state": "running", "pct": pct, "line": line})
                rc = p.wait()
                if rc == 0 and after:
                    after()
                self.host.emit("job", jid, {"title": title, "state": "done" if rc == 0 else "failed", "pct": 100 if rc == 0 else pct, "line": "Done" if rc == 0 else line})
            except Exception as e:
                self.host.emit("job", jid, {"title": title, "state": "failed", "pct": None, "line": str(e)})
            self.host.emit("appsChanged")
        threading.Thread(target=work, daemon=True).start()
        return jid

    # Flathub (Flatpak)
    def _fp_dir(self):
        return os.path.join(HOME, ".local/share/flatpak/appstream/flathub/x86_64/active")

    def fp_status(self):
        r = self._try(["flatpak", "remotes", "--user", "--columns=name"]) or ""
        return {"flatpak": shutil.which("flatpak") is not None, "flathub": "flathub" in r.split(), "catalog": os.path.exists(os.path.join(self._fp_dir(), "appstream.xml.gz")) or os.path.exists(os.path.join(self._fp_dir(), "appstream.xml"))}

    def fp_setup(self):
        return self._job("Set up Flathub", ["sh", "-c", "flatpak remote-add --user --if-not-exists flathub https://dl.flathub.org/repo/flathub.flatpakrepo && flatpak update --user --appstream flathub"])

    def fp_catalog(self):
        d = self._fp_dir()
        src = next((os.path.join(d, n) for n in ("appstream.xml.gz", "appstream.xml") if os.path.exists(os.path.join(d, n))), None)
        if not src:
            return None
        cache = os.path.join(HOME, ".cache/fluidos/flathub.json")
        mt = os.path.getmtime(src)
        try:
            c = json.load(open(cache))
            if c.get("mtime") == mt:
                return c["apps"]
        except (OSError, ValueError):
            pass
        apps = []
        fh = gzip.open(src) if src.endswith(".gz") else open(src, "rb")
        lang = "{http://www.w3.org/XML/1998/namespace}lang"
        for _ev, el in ET.iterparse(fh):
            if el.tag != "component":
                continue
            if el.get("type") in ("desktop", "desktop-application", "console-application"):
                aid = (el.findtext("id") or "").removesuffix(".desktop")
                name = next((x.text for x in el.findall("name") if x.get(lang) is None), aid)
                summ = next((x.text for x in el.findall("summary") if x.get(lang) is None), "")
                icon = None
                for ic in el.findall("icon"):
                    if ic.get("type") == "cached":
                        for size in ("128x128", "64x64"):
                            p = os.path.join(d, "icons", size, ic.text or "")
                            if os.path.exists(p):
                                icon = p
                                break
                    if icon:
                        break
                cats = [c.text for c in el.findall("categories/category")]
                dev = el.findtext("developer_name") or el.findtext("developer/name") or ""
                apps.append({"id": aid, "n": name, "s": summ or "", "icon": icon, "cats": cats, "dev": dev})
            el.clear()
        os.makedirs(os.path.dirname(cache), exist_ok=True)
        json.dump({"mtime": mt, "apps": apps}, open(cache, "w"))
        return apps

    def fp_installed(self):
        r = self._try(["flatpak", "list", "--app", "--columns=application,name,version,installation"], 15) or ""
        return [dict(zip(("id", "n", "ver", "inst"), line.split("\t"))) for line in r.splitlines() if line.strip()]

    def fp_updates(self):
        r = self._try(["flatpak", "remote-ls", "--user", "--updates", "--app", "--columns=application"], 60) or ""
        return [x.strip() for x in r.splitlines() if x.strip()]

    def fp_install(self, aid, name=None):
        if not re.fullmatch(r"[\w.-]+", aid):
            raise ValueError("bad app id")
        return self._job(f"Installing {name or aid}", ["flatpak", "install", "--user", "-y", "--noninteractive", "flathub", aid])

    def fp_remove(self, aid, name=None):
        if not re.fullmatch(r"[\w.-]+", aid):
            raise ValueError("bad app id")
        inst = next((a.get("inst") for a in self.fp_installed() if a["id"] == aid), "user")
        cmd = ["flatpak", "uninstall", "-y", "--noninteractive", "--user" if inst != "system" else "--system", aid]
        if inst == "system":
            cmd = ["sudo", "-n"] + cmd
        return self._job(f"Removing {name or aid}", cmd)

    def fp_update_all(self):
        return self._job("Updating Flatpak apps", ["flatpak", "update", "--user", "-y", "--noninteractive"])

    # GitHub releases (AppImage, .deb, .flatpak)
    def _gh(self, path):
        req = urllib.request.Request("https://api.github.com" + path, headers={"User-Agent": "FluidOS-Store", "Accept": "application/vnd.github+json"})
        try:
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 403:
                raise RuntimeError("GitHub's limit for searches without an account was reached. Try again in a minute.")
            if e.code == 404:
                raise RuntimeError("Not found on GitHub")
            raise RuntimeError(f"GitHub answered {e.code}")
        except urllib.error.URLError as e:
            raise RuntimeError("Can't reach GitHub: " + str(e.reason))

    def gh_search(self, q):
        r = self._gh("/search/repositories?" + urllib.parse.urlencode({"q": q + " archived:false", "sort": "stars", "per_page": 24}))
        return [{"repo": x["full_name"], "n": x["name"], "desc": x.get("description") or "", "stars": x.get("stargazers_count", 0),
                 "lang": x.get("language") or "", "avatar": x["owner"].get("avatar_url")} for x in r.get("items", [])]

    def gh_release(self, repo):
        if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo):
            raise ValueError("bad repository")
        rel = self._gh(f"/repos/{repo}/releases/latest")
        out = []
        for a in rel.get("assets", []):
            n = a["name"]
            low = n.lower()
            if re.search(r"arm64|aarch64|armv7|armhf|i386|i686|\.zsync$|\.sig$|\.sha\d+|\.asc$", low):
                continue
            kind = "appimage" if low.endswith(".appimage") else "deb" if low.endswith(".deb") else "flatpak" if low.endswith(".flatpak") else None
            if kind:
                out.append({"name": n, "url": a["browser_download_url"], "size": a.get("size", 0), "kind": kind})
        order = {"appimage": 0, "flatpak": 1, "deb": 2}
        out.sort(key=lambda a: (order[a["kind"]], "x86_64" not in a["name"] and "amd64" not in a["name"]))
        return {"tag": rel.get("tag_name", ""), "name": rel.get("name") or rel.get("tag_name", ""), "assets": out, "published": rel.get("published_at", "")}

    def gh_installed(self):
        try:
            return json.load(open(os.path.join(CONF, "github-apps.json")))
        except (OSError, ValueError):
            return {}

    def gh_install(self, repo, url, name, kind, tag=""):
        if not url.startswith("https://github.com/") or not re.fullmatch(r"[\w.-]+/[\w.-]+", repo):
            raise ValueError("Only GitHub release downloads are allowed")
        appdir = os.path.join(HOME, "Applications")
        os.makedirs(appdir, exist_ok=True)
        fname = os.path.basename(urllib.parse.urlparse(url).path)
        dest = os.path.join(appdir if kind == "appimage" else os.path.join(HOME, "Downloads"), fname)
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        slug = re.sub(r"[^a-z0-9]+", "-", repo.lower()).strip("-")
        dl = ["curl", "-fL", "--progress-bar", "-o", dest, url]

        def finish():
            rec = self.gh_installed()
            entry = {"tag": tag, "file": dest, "kind": kind, "name": name}
            if kind == "deb":
                pkg = subprocess.run(["dpkg-deb", "-f", dest, "Package"], capture_output=True, text=True).stdout.strip()
                if pkg:
                    entry["pkg"] = pkg
            if kind == "appimage":
                os.chmod(dest, 0o755)
                entry["desktop"] = self._appimage_desktop(dest, slug, name, repo)
            rec[repo] = entry
            os.makedirs(CONF, exist_ok=True)
            json.dump(rec, open(os.path.join(CONF, "github-apps.json"), "w"), indent=1)
        if kind == "appimage":
            cmd = dl
        elif kind == "deb":
            cmd = ["sh", "-c", 'curl -fL --progress-bar -o "$1" "$2" && sudo -n apt-get install -y "$1"', "sh", dest, url]
        elif kind == "flatpak":
            cmd = ["sh", "-c", 'curl -fL --progress-bar -o "$1" "$2" && flatpak install --user -y --noninteractive "$1"', "sh", dest, url]
        else:
            raise ValueError("unknown package kind")
        return self._job(f"Installing {name}", cmd, after=finish)

    def _appimage_desktop(self, path, slug, name, repo):
        """Pulls the icon and name out of the AppImage and adds it to the app list."""
        icons = os.path.join(HOME, ".local/share/icons")
        apps = os.path.join(HOME, ".local/share/applications")
        os.makedirs(icons, exist_ok=True)
        os.makedirs(apps, exist_ok=True)
        tmp = os.path.join(os.environ.get("XDG_RUNTIME_DIR", "/tmp"), "fluid-appimage-" + slug)
        shutil.rmtree(tmp, ignore_errors=True)
        os.makedirs(tmp)
        icon, dname, cats = "application-x-executable", name, "Utility;"
        try:
            subprocess.run([path, "--appimage-extract", "*.desktop"], cwd=tmp, capture_output=True, timeout=60)
            subprocess.run([path, "--appimage-extract", ".DirIcon"], cwd=tmp, capture_output=True, timeout=60)
            root = os.path.join(tmp, "squashfs-root")
            dk = next((os.path.join(root, f) for f in os.listdir(root) if f.endswith(".desktop")), None) if os.path.isdir(root) else None
            if dk:
                for line in open(dk, errors="ignore"):
                    if line.startswith("Name=") and dname == name:
                        dname = line[5:].strip() or name
                    if line.startswith("Categories="):
                        cats = line[11:].strip()
            di = os.path.join(root, ".DirIcon")
            real = os.path.realpath(di)
            if os.path.isfile(di) and not os.path.isfile(real):
                subprocess.run([path, "--appimage-extract", os.path.relpath(real, root)], cwd=tmp, capture_output=True, timeout=60)
            if os.path.isfile(real) or os.path.isfile(di):
                src = real if os.path.isfile(real) else di
                head = open(src, "rb").read(8)
                ext = ".svg" if head.startswith(b"<") else ".png"
                icon = os.path.join(icons, "appimage-" + slug + ext)
                shutil.copy(src, icon)
        except Exception:
            pass
        shutil.rmtree(tmp, ignore_errors=True)
        did = os.path.join(apps, f"appimage-{slug}.desktop")
        with open(did, "w") as f:
            f.write(f"[Desktop Entry]\nType=Application\nName={dname}\nExec=\"{path}\" %U\nIcon={icon}\nCategories={cats}\n"
                    f"Comment=From github.com/{repo}\nX-FluidOS-Source=github:{repo}\nTerminal=false\n")
        return did

    def gh_remove(self, repo):
        rec = self.gh_installed()
        e = rec.pop(repo, None)
        if not e:
            raise ValueError("Not installed from GitHub")
        for k in ("file", "desktop"):
            if e.get(k) and os.path.exists(e[k]) and e.get("kind") == "appimage":
                os.unlink(e[k])
        if e.get("kind") == "deb" and e.get("pkg") and re.fullmatch(r"[a-z0-9][a-z0-9.+-]*", e["pkg"]):
            r = subprocess.run(["sudo", "-n", "apt-get", "remove", "-y", e["pkg"]], capture_output=True, text=True, timeout=300)
            if r.returncode != 0:
                rec[repo] = e
                raise RuntimeError((r.stderr or "Could not remove the package").strip().splitlines()[-1])
        json.dump(rec, open(os.path.join(CONF, "github-apps.json"), "w"), indent=1)
        self.host.emit("appsChanged")
        return True

    # Ubuntu packages (apt)
    def apt_search(self, q):
        if not os.listdir("/var/lib/apt/lists") or len(os.listdir("/var/lib/apt/lists")) < 4:
            return None
        r = run(["apt-cache", "search", "--names-only", q], timeout=20)
        out = []
        for line in r.splitlines()[:60]:
            n, _, d = line.partition(" - ")
            out.append({"pkg": n.strip(), "desc": d.strip()})
        inst = set((self._try(["dpkg-query", "-W", "-f", "${Package}\n"] + [x["pkg"] for x in out]) or "").split())
        for x in out:
            x["installed"] = x["pkg"] in inst
        return out

    def apt_update(self):
        return self._job("Getting the Ubuntu package list", ["sudo", "-n", "apt-get", "update"])

    def apt_install(self, pkg, remove=False):
        if not re.fullmatch(r"[a-z0-9][a-z0-9+.-]+", pkg):
            raise ValueError("bad package name")
        return self._job(("Removing " if remove else "Installing ") + pkg, ["sudo", "-n", "env", "DEBIAN_FRONTEND=noninteractive", "apt-get", "remove" if remove else "install", "-y", pkg])

    def apt_upgrade(self):
        return self._job("Updating system packages", ["sudo", "-n", "sh", "-c", "apt-get update && DEBIAN_FRONTEND=noninteractive apt-get -y upgrade"])

    # Android apps (Waydroid)
    def android_status(self):
        return {"installed": shutil.which("waydroid") is not None, "ready": os.path.exists("/var/lib/waydroid/images") or os.path.exists("/var/lib/waydroid/waydroid.cfg"),
                "binder": os.path.exists("/dev/binder") or os.path.exists("/dev/binderfs") or os.path.exists("/lib/modules/" + platform.release() + "/kernel/drivers/android")}

    def android_setup(self):
        return self._job("Setting up Android apps", ["sudo", "-n", "/usr/lib/fluidos/setup-android"])

    def android_install_apk(self, url, name):
        if not url.startswith("https://"):
            raise ValueError("bad url")
        dest = os.path.join(HOME, "Downloads", os.path.basename(urllib.parse.urlparse(url).path) or "app.apk")
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        return self._job(f"Installing {name}", ["sh", "-c", '(waydroid status | grep -q "RUNNING") || (waydroid session start >/dev/null 2>&1 & sleep 25); curl -fL --progress-bar -o "$1" "$2" && waydroid app install "$1"', "sh", dest, url])

    def android_open(self):
        subprocess.Popen(["sh", "-c", "waydroid session start >/dev/null 2>&1 & sleep 2; waydroid show-full-ui"], start_new_session=True)
        return True

    def uninstall(self, appid):
        """Removes an app the right way for where it came from."""
        info = Gio.DesktopAppInfo.new(appid + ".desktop")
        if not info:
            raise ValueError("App not found")
        fn = info.get_filename() or ""
        if "/flatpak/" in fn:
            return self.fp_remove(appid, info.get_display_name())
        src = info.get_string("X-FluidOS-Source") or ""
        if src.startswith("github:"):
            return self.gh_remove(src[7:])
        if appid.startswith("waydroid."):
            return self._job("Removing " + info.get_display_name(), ["waydroid", "app", "remove", appid[9:]])
        pkg = (self._try(["dpkg", "-S", fn]) or "").split(":")[0].strip()
        if pkg:
            return self.apt_install(pkg, remove=True)
        raise ValueError("FluidOS doesn't know how this app was installed")

    def app_source(self, appid):
        info = Gio.DesktopAppInfo.new(appid + ".desktop")
        if not info:
            return None
        fn = info.get_filename() or ""
        src = info.get_string("X-FluidOS-Source") or ""
        return "Flatpak" if "/flatpak/" in fn else "GitHub" if src.startswith("github:") else "Android" if appid.startswith("waydroid.") else "System"

    def screenshot(self):
        d = os.path.join(HOME, "Pictures", "Screenshots")
        os.makedirs(d, exist_ok=True)
        out = os.path.join(d, time.strftime("Screenshot %Y-%m-%d %H-%M-%S.png"))
        run(["grim", out], timeout=10)
        return out

    def check_password(self, pw):
        """Checks the user's own password with PAM's helper (no root needed)."""
        import pwd
        user = pwd.getpwuid(os.getuid()).pw_name
        try:
            p = subprocess.run(["/usr/sbin/unix_chkpwd", user, "nullok"], input=pw.encode() + b"\0", capture_output=True, timeout=15)
        except OSError:
            return False
        return p.returncode == 0

    def ctl_send(self, cmd):
        """Sends a command to the panel (for example lock) from an app window."""
        s = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
        s.connect(CTL)
        s.sendall(cmd.encode())
        s.close()
        return True

    def notes_load(self):
        p = os.path.join(HOME, "Documents", "Notes.md")
        try:
            return open(p).read()
        except OSError:
            return ""

    def notes_save(self, text):
        p = os.path.join(HOME, "Documents", "Notes.md")
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p + ".tmp", "w") as f:
            f.write(text)
        os.replace(p + ".tmp", p)
        return True

    def notif_action(self, nid, action):
        if getattr(self.host, "notifd", None):
            self.host.notifd.action(int(nid), action)
        return True

    def notif_closed(self, nid, reason=2):
        if getattr(self.host, "notifd", None):
            self.host.notifd.closed(int(nid), int(reason))
        return True

    # ---------- terminal ----------
    def pty_open(self, rows, cols, cwd=None, cmd=None):
        pid, fd = pty.fork()
        if pid == 0:
            os.environ["TERM"] = "xterm-256color"
            os.environ["COLORTERM"] = "truecolor"
            try:
                os.chdir(cwd or HOME)
            except OSError:
                os.chdir(HOME)
            shell = os.environ.get("SHELL", "/bin/bash")
            if cmd:
                os.execvp(cmd, [cmd])
            os.execvp(shell, [shell, "-l"])
        self._winsz(fd, rows, cols)
        tid = str(fd)
        self.ptys[tid] = (pid, fd)
        GLib.io_add_watch(fd, GLib.PRIORITY_DEFAULT, GLib.IO_IN | GLib.IO_HUP | GLib.IO_ERR, self._pty_read, tid)
        return tid

    def _winsz(self, fd, rows, cols):
        fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack("HHHH", int(rows), int(cols), 0, 0))

    def _pty_read(self, fd, cond, tid):
        try:
            data = os.read(fd, 65536)
        except OSError:
            data = b""
        if not data:
            self.host.emit("ptyExit", tid)
            pid, _ = self.ptys.pop(tid, (None, None))
            try:
                os.close(fd)
                if pid:
                    os.waitpid(pid, os.WNOHANG)
            except OSError:
                pass
            return False
        self.host.emit("ptyData", tid, base64.b64encode(data).decode())
        return True

    def pty_write(self, tid, data):
        os.write(self.ptys[tid][1], data.encode())
        return True

    def pty_resize(self, tid, rows, cols):
        if tid in self.ptys:
            self._winsz(self.ptys[tid][1], rows, cols)
        return True


class Host:
    def __init__(self, mode="kiosk", form=None, app=None, arg=None, cmd=None):
        self.mode, self.app = mode, app
        self.api = Api(self)
        self.top_proc = None
        self.reserve_win = None
        self.settings_written = 0
        ucm = WebKit2.UserContentManager()
        ucm.register_script_message_handler("fluid")
        ucm.connect("script-message-received::fluid", self.on_msg)
        self.view = WebKit2.WebView.new_with_user_content_manager(ucm)
        s = self.view.get_settings()
        s.set_allow_file_access_from_file_urls(True)
        s.set_allow_universal_access_from_file_urls(True)
        s.set_enable_developer_extras(True)
        s.set_enable_back_forward_navigation_gestures(False)
        # Page messages go to the session log (~/.cache/fluidos/)
        s.set_enable_write_console_messages_to_stdout(True)
        if os.environ.get("FLUID_GPU", "1" if os.path.exists("/dev/dri/renderD128") else "0") != "1":
            s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.NEVER)
        self.view.connect("context-menu", lambda *a: os.environ.get("FLUID_DEBUG") != "1")
        shell = next((d for d in SHELL_DIRS if os.path.exists(os.path.join(d, "index.html"))), None)
        if not shell:
            sys.exit("FluidShell UI not found")
        q = {"native": "1", "mode": mode}
        if form:
            q["form"] = form
        if os.environ.get("FLUID_DEBUG") == "1":
            q["debug"] = "1"
        if app:
            q["app"] = app
        if arg:
            q["arg"] = arg
        if cmd:
            q["cmd"] = cmd
        from urllib.parse import urlencode
        self.view.load_uri("file://" + os.path.abspath(os.path.join(shell, "index.html")) + "?" + urlencode(q))

        self.win = Gtk.Window(title="FluidOS")
        self.win.connect("destroy", Gtk.main_quit)
        if mode in ("panel", "background"):
            self.layer(mode)
        elif mode == "app":
            self.win.set_title("PowerShell" if cmd == "pwsh" else app_title(app))
            self.win.set_default_size(*APP_SIZES.get(app, (980, 640)))
        else:
            self.win.set_default_size(1440, 900)
            if mode == "kiosk" and "--windowed" not in sys.argv:
                self.win.fullscreen()
        self.win.add(self.view)
        if mode in ("background", "panel"):
            # On a slow machine WebKit can hand the page a finger-up long after it happened, so a quick tap
            # looked like a long press. GTK sees the real press and release times: pass them on, and the page
            # decides long presses by how long the finger was really down.
            self._press_t = 0
            self.view.connect("button-press-event", lambda w, e: self._press(e.time))
            self.view.connect("button-release-event", lambda w, e: self._release(e.time))
            self.view.connect("touch-event", lambda w, e: (self._press(e.time) if e.type == Gdk.EventType.TOUCH_BEGIN
                                                           else self._release(e.time) if e.type == Gdk.EventType.TOUCH_END else False))
            # When the pointer leaves the panel's clickable parts (the dock, the bars), WebKit keeps the last
            # thing it was over marked as hovered. Tell the page, which clears its own hover marks.
            self.view.add_events(Gdk.EventMask.LEAVE_NOTIFY_MASK)
            self.view.connect("leave-notify-event", lambda w, e: self.view.evaluate_javascript(
                "window.__fluidLeave && __fluidLeave()", -1, None, None, None, None, None) and False)
        self.win.show_all()
        self.view.grab_focus()

        mon = Gio.File.new_for_path(SETTINGS).monitor_file(Gio.FileMonitorFlags.NONE, None)
        mon.connect("changed", self.on_settings_changed)
        self._mon = mon
        if mode in ("panel", "background"):
            self.start_toplevels()
        if mode == "panel":
            self.start_ctl()
            self.notifd = Notifications(self)
        if mode in ("panel", "background"):
            self._appmon = Gio.AppInfoMonitor.get()
            self._appmon.connect("changed", lambda *a: GLib.timeout_add(400, self.emit, "appsChanged"))

    # ----- layer-shell surfaces for the desktop session -----
    def layer(self, mode):
        if not GtkLayerShell or not GtkLayerShell.is_supported():
            sys.exit("This mode needs a Wayland compositor with layer-shell (labwc)")
        w = self.win
        GtkLayerShell.init_for_window(w)
        GtkLayerShell.set_namespace(w, "fluidos-" + mode)
        GtkLayerShell.set_layer(w, GtkLayerShell.Layer.BACKGROUND if mode == "background" else GtkLayerShell.Layer.TOP)
        for e in (GtkLayerShell.Edge.LEFT, GtkLayerShell.Edge.RIGHT, GtkLayerShell.Edge.TOP, GtkLayerShell.Edge.BOTTOM):
            GtkLayerShell.set_anchor(w, e, True)
        GtkLayerShell.set_exclusive_zone(w, -1)
        if mode == "panel":
            screen = w.get_screen()
            vis = screen.get_rgba_visual()
            if vis:
                w.set_visual(vis)
            w.set_app_paintable(True)
            self.view.set_background_color(Gdk.RGBA(0, 0, 0, 0))
            GtkLayerShell.set_keyboard_mode(w, GtkLayerShell.KeyboardMode.EXCLUSIVE)
            # Empty strips that reserve room for the dock (bottom) and, on phones and tablets,
            # the status bar (top), so maximized windows stop short of them.
            self.reserve_win = self._reserve(GtkLayerShell.Edge.BOTTOM, 64, vis)
            self.reserve_top = self._reserve(GtkLayerShell.Edge.TOP, 0, vis)
        else:
            GtkLayerShell.set_keyboard_mode(w, GtkLayerShell.KeyboardMode.ON_DEMAND)

    def _reserve(self, edge, px, vis):
        r = Gtk.Window()
        GtkLayerShell.init_for_window(r)
        GtkLayerShell.set_namespace(r, "fluidos-reserve")
        GtkLayerShell.set_layer(r, GtkLayerShell.Layer.BOTTOM)
        for e in (GtkLayerShell.Edge.LEFT, GtkLayerShell.Edge.RIGHT, edge):
            GtkLayerShell.set_anchor(r, e, True)
        r.set_size_request(-1, 1)
        if vis:
            r.set_visual(vis)
        r.set_app_paintable(True)
        r.connect("draw", lambda wd, cr: True)
        GtkLayerShell.set_exclusive_zone(r, px)
        r.show_all()
        r.input_shape_combine_region(__import__("cairo").Region())
        return r

    def set_input(self, rects, full):
        import cairo
        gw = self.win.get_window()
        if not gw:
            return
        if full:
            a = self.win.get_allocation()
            gw.input_shape_combine_region(cairo.Region(cairo.RectangleInt(0, 0, max(a.width, 8000), max(a.height, 8000))), 0, 0)
            return
        reg = cairo.Region()
        for x, y, w, h in rects:
            reg.union(cairo.RectangleInt(int(x), int(y), max(1, int(w)), max(1, int(h))))
        gw.input_shape_combine_region(reg, 0, 0)

    def _press(self, t):
        self._press_t = t
        self.view.evaluate_javascript("window.__fluidPress && __fluidPress()", -1, None, None, None, None, None)
        return False

    def _release(self, t):
        held = max(0, int(t) - int(self._press_t)) if self._press_t else 0
        self.view.evaluate_javascript(f"window.__fluidUp && __fluidUp({held})", -1, None, None, None, None, None)
        return False

    def set_keyboard(self, on):
        if GtkLayerShell and self.mode == "panel":
            GtkLayerShell.set_keyboard_mode(self.win, GtkLayerShell.KeyboardMode.EXCLUSIVE if on else GtkLayerShell.KeyboardMode.NONE)

    def set_reserve(self, bottom, top=0):
        if self.reserve_win:
            GtkLayerShell.set_exclusive_zone(self.reserve_win, bottom)
            GtkLayerShell.set_exclusive_zone(self.reserve_top, top)

    # ----- window list -----
    def start_toplevels(self):
        if not TOPLEVELS:
            return
        try:
            self.top_proc = subprocess.Popen([TOPLEVELS], stdin=subprocess.PIPE, stdout=subprocess.PIPE, bufsize=0)
        except OSError:
            return
        ch = GLib.IOChannel.unix_new(self.top_proc.stdout.fileno())
        self._top_buf = b""
        GLib.io_add_watch(ch, GLib.PRIORITY_DEFAULT, GLib.IO_IN | GLib.IO_HUP, self.on_top)

    def on_top(self, ch, cond):
        data = os.read(self.top_proc.stdout.fileno(), 65536)
        if not data:
            return False
        self._top_buf += data
        while b"\n" in self._top_buf:
            line, self._top_buf = self._top_buf.split(b"\n", 1)
            try:
                self.emit("toplevel", json.loads(line))
            except ValueError:
                pass
        return True

    def top_send(self, line):
        if self.top_proc and self.top_proc.poll() is None:
            self.top_proc.stdin.write((line + "\n").encode())

    # ----- fluidctl socket: keyboard shortcuts from the window manager -----
    def start_ctl(self):
        try:
            os.unlink(CTL)
        except OSError:
            pass
        svc = Gio.SocketService()
        svc.add_address(Gio.UnixSocketAddress.new(CTL), Gio.SocketType.STREAM, Gio.SocketProtocol.DEFAULT, None)
        svc.connect("incoming", self.on_ctl)
        svc.start()
        self._ctl = svc

    def on_ctl(self, svc, conn, src):
        data = conn.get_input_stream().read_bytes(256, None).get_data().decode(errors="ignore").strip()
        if data:
            self.emit("ctl", data)
        conn.close(None)
        return True

    def on_settings_changed(self, mon, f, other, ev):
        if ev not in (Gio.FileMonitorEvent.CHANGES_DONE_HINT, Gio.FileMonitorEvent.CREATED, Gio.FileMonitorEvent.RENAMED, Gio.FileMonitorEvent.MOVED_IN):
            return
        if time.monotonic() - self.settings_written < 0.5:
            return
        data = self.api.settings_load()
        if data:
            self.emit("settings", data)

    def js(self, code):
        self.view.evaluate_javascript(code, -1, None, None, None, None, None)

    def emit(self, name, *args):
        if threading.current_thread() is not threading.main_thread():
            GLib.idle_add(self.emit, name, *args)
            return False
        self.js(f"window.fluidEvent&&fluidEvent({json.dumps(name)},{json.dumps(list(args))})")
        return False

    def on_msg(self, _m, res):
        try:
            msg = json.loads(res.get_js_value().to_string())
        except Exception:
            return
        mid, fn, args = msg.get("id"), msg.get("fn", ""), msg.get("args", [])
        try:
            if fn.startswith("_") or not hasattr(self.api, fn):
                raise AttributeError(f"no such call: {fn}")
            f = getattr(self.api, fn)
            if fn in THREADED:  # slow calls run off the UI thread and answer later
                threading.Thread(target=self._call_bg, args=(mid, f, args), daemon=True).start()
                return
            out, ok = f(*args), True
        except Exception as e:  # report every failure back to the page
            out, ok = str(e) or e.__class__.__name__, False
            if os.environ.get("FLUID_DEBUG") == "1":
                print(f"call {fn} failed: {out}", file=sys.stderr)
        self.reply(mid, ok, out)

    def _call_bg(self, mid, f, args):
        try:
            out, ok = f(*args), True
        except Exception as e:
            out, ok = str(e) or e.__class__.__name__, False
        GLib.idle_add(self.reply, mid, ok, out)

    def reply(self, mid, ok, out):
        self.js(f"fluidReply({json.dumps(mid)},{json.dumps(ok)},{json.dumps(out)})")
        return False


THREADED = {"controls", "set_control", "wifi_list", "wifi_connect", "net_forget", "bt_list", "bt_do", "audio", "displays", "storage", "timeinfo",
            "set_timezone", "set_password", "fp_status", "fp_catalog", "fp_installed", "fp_updates", "gh_search", "gh_release", "apt_search", "thumb", "key",
            "inputs", "sysinfo", "wm_form", "uninstall", "screenshot", "check_password", "gh_remove",
            "recent_files", "media", "batteries", "weather", "wsource"}

NOTIF_XML = """<node><interface name="org.freedesktop.Notifications">
<method name="GetCapabilities"><arg type="as" direction="out"/></method>
<method name="Notify"><arg type="s" direction="in"/><arg type="u" direction="in"/><arg type="s" direction="in"/><arg type="s" direction="in"/>
<arg type="s" direction="in"/><arg type="as" direction="in"/><arg type="a{sv}" direction="in"/><arg type="i" direction="in"/><arg type="u" direction="out"/></method>
<method name="CloseNotification"><arg type="u" direction="in"/></method>
<method name="GetServerInformation"><arg type="s" direction="out"/><arg type="s" direction="out"/><arg type="s" direction="out"/><arg type="s" direction="out"/></method>
<signal name="NotificationClosed"><arg type="u"/><arg type="u"/></signal>
<signal name="ActionInvoked"><arg type="u"/><arg type="s"/></signal>
</interface></node>"""


class Notifications:
    """The desktop notification server (org.freedesktop.Notifications): real app notifications show in FluidShell."""

    def __init__(self, host):
        self.host, self.next, self.conn = host, 1, None
        self.node = Gio.DBusNodeInfo.new_for_xml(NOTIF_XML)
        Gio.bus_own_name(Gio.BusType.SESSION, "org.freedesktop.Notifications", Gio.BusNameOwnerFlags.REPLACE | Gio.BusNameOwnerFlags.ALLOW_REPLACEMENT,
                         self.on_bus, None, None)

    def on_bus(self, conn, name):
        self.conn = conn
        conn.register_object("/org/freedesktop/Notifications", self.node.interfaces[0], self.on_call, None, None)

    def on_call(self, conn, sender, path, iface, method, params, inv):
        if method == "GetCapabilities":
            inv.return_value(GLib.Variant("(as)", (["body", "actions", "icon-static", "persistence"],)))
        elif method == "GetServerInformation":
            inv.return_value(GLib.Variant("(ssss)", ("FluidShell", "FluidOS", "0.3", "1.2")))
        elif method == "CloseNotification":
            nid = params.unpack()[0]
            self.host.emit("notifClose", nid)
            self.closed(nid, 3)
            inv.return_value(None)
        elif method == "Notify":
            app, rid, icon, summary, body, actions, hints, timeout = params.unpack()
            nid = rid or self.next
            if not rid:
                self.next += 1
            acts = [{"key": actions[i], "label": actions[i + 1]} for i in range(0, len(actions) - 1, 2)]
            img = icon if icon.startswith("/") else None
            if icon.startswith("file://"):
                img = urllib.parse.unquote(icon[7:])
            if not img and icon:
                info = Gtk.IconTheme.get_default().lookup_icon(icon, 64, 0)
                img = info.get_filename() if info else None
            body = re.sub(r"<[^>]+>", "", body)
            self.host.emit("notif", {"id": nid, "app": app, "desktop": hints.get("desktop-entry", ""), "icon": img, "t": summary, "b": body,
                                     "acts": acts, "urgency": hints.get("urgency", 1)})
            inv.return_value(GLib.Variant("(u)", (nid,)))

    def action(self, nid, key):
        if self.conn:
            self.conn.emit_signal(None, "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "ActionInvoked", GLib.Variant("(us)", (nid, key)))
        self.closed(nid, 2)

    def closed(self, nid, reason):
        if self.conn:
            self.conn.emit_signal(None, "/org/freedesktop/Notifications", "org.freedesktop.Notifications", "NotificationClosed", GLib.Variant("(uu)", (nid, reason)))


APP_NAMES = {"files": "Files", "settings": "Settings", "terminal": "Terminal", "monitor": "System Monitor", "store": "Store", "notes": "Notes"}
APP_SIZES = {"terminal": (820, 520), "monitor": (860, 600), "settings": (1040, 700), "files": (1040, 660), "calculator": (380, 560)}


def app_title(app):
    return APP_NAMES.get(app, (app or "FluidOS").replace("-", " ").title())


def screen_size():
    """The first connected screen's preferred mode, read before the window manager starts."""
    import glob
    for c in sorted(glob.glob("/sys/class/drm/card*-*")):
        try:
            if open(os.path.join(c, "status")).read().strip() != "connected":
                continue
            m = open(os.path.join(c, "modes")).readline().strip()
            w, h = m.split("x")[:2]
            return int(w), int(re.match(r"\d+", h).group(0))
        except (OSError, ValueError, AttributeError):
            continue
    return None


def prepare_session():
    """fluid-session runs this before labwc: picks the layout the shell will pick and writes the matching
    window-manager settings, so the session starts in the right layout with no reconfigure."""
    api = Api.__new__(Api)
    form = os.environ.get("FLUID_FORM") or cmdline_opt("fluidos.form")
    if form not in ("phone", "tablet", "desktop"):
        try:
            layout = json.load(open(SETTINGS)).get("layout")
        except (OSError, ValueError, AttributeError):
            layout = None
        form = layout if layout in ("phone", "tablet", "desktop") else None
    if not form:
        size = screen_size()
        inp = api.inputs()
        if size and min(size) < 600:
            form = "phone"
        elif inp["touch"] and not inp["pointer"]:
            form = "tablet"
        else:
            form = "desktop"
    os.environ.pop("LABWC_PID", None)
    api.wm_form(form)
    print(form)


def main():
    if "--prepare-session" in sys.argv:
        prepare_session()
        return
    opts = dict(a[2:].split("=", 1) for a in sys.argv[1:] if a.startswith("--") and "=" in a)
    mode = opts.get("mode", "kiosk")
    form = opts.get("form") or os.environ.get("FLUID_FORM") or cmdline_opt("fluidos.form")
    if form not in (None, "phone", "tablet", "desktop"):
        form = None
    if mode == "app":
        GLib.set_prgname(opts.get("prg") or "fluidos-" + opts.get("app", "app"))
    elif mode in ("panel", "background"):
        GLib.set_prgname("fluidos-" + mode)
    signal.signal(signal.SIGCHLD, signal.SIG_DFL)
    Host(mode, form, opts.get("app"), opts.get("arg"), opts.get("cmd"))
    Gtk.main()


if __name__ == "__main__":
    main()
