#!/bin/bash
# Configures an Ubuntu 24.04 rootfs (made by build-iso.sh) into FluidOS. Runs on the build machine.
set -euo pipefail
R=$1; SRC=$(cd "$(dirname "$0")/.." && pwd)

# FluidShell
install -d $R/usr/share/fluidos
cp -r $SRC/shell $R/usr/share/fluidos/
install -m755 $SRC/fluidshell/fluidshell.py $R/usr/share/fluidos/fluidshell.py
cat > $R/usr/bin/fluidshell <<'S'
#!/bin/sh
exec python3 /usr/share/fluidos/fluidshell.py "$@"
S
cat > $R/usr/bin/fluid-session <<'S'
#!/bin/sh
# Starts FluidOS: the labwc window manager with FluidShell's home screen, bars, dock and gestures, and real app windows.
# The layout (phone, tablet or desktop) follows the screen size and what is plugged in; fluidos.form=phone|tablet|desktop
# on the kernel command line, or Settings > Layout, fixes it. fluid-session --kiosk runs the old all-in-one preview under cage.
export XDG_SESSION_TYPE=wayland XDG_CURRENT_DESKTOP=FluidOS:wlroots WLR_NO_HARDWARE_CURSORS=1
# Real GPU: use it. Virtual or no GPU: render in software with pixman, which is lighter than emulated OpenGL.
GPU=0
for d in /sys/class/drm/card*/device/driver; do
  case "$(basename "$(readlink -f "$d")")" in i915|xe|amdgpu|radeon|nouveau) GPU=1;; esac
done
[ -n "$FLUID_GPU" ] && GPU=$FLUID_GPU
export FLUID_GPU=$GPU
# Without a GPU, WebKit apps (FluidOS's own apps, GNOME Web, Tauri apps) must not use GPU buffers or they open blank
[ "$GPU" = 1 ] || export WLR_RENDERER=pixman LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1 WEBKIT_DISABLE_COMPOSITING_MODE=1
if [ "$1" = --kiosk ]; then
  GDK_BACKEND=wayland cage -d -s -- /usr/bin/fluidshell > "$HOME/.fluid-session.log" 2>&1
else
  # Pick the layout now and set up the window manager for it, so labwc starts in it with no reconfigure
  /usr/bin/fluidshell --prepare-session > "$HOME/.fluid-session.log" 2>&1
  labwc >> "$HOME/.fluid-session.log" 2>&1
fi
echo "FluidOS stopped. Log: ~/.fluid-session.log. Type fluid-session to start it again."
S
chmod 755 $R/usr/bin/fluidshell $R/usr/bin/fluid-session

# Desktop session: labwc window manager, FluidShell background and panel, window list helper
install -d $R/usr/lib/fluidos $R/etc/xdg/labwc $R/usr/share/themes
install -m755 $SRC/toplevels/fluid-toplevels $R/usr/lib/fluidos/fluid-toplevels
install -m755 $SRC/session/fluidctl $R/usr/bin/fluidctl
rm -f $R/etc/xdg/labwc/themerc
cp $SRC/session/labwc/* $R/etc/xdg/labwc/
cp -r $SRC/session/theme/FluidOS $R/usr/share/themes/

# PowerShell (Microsoft's package; there is no PowerShell on Flathub) opens in FluidOS Terminal
cat > $R/usr/share/applications/fluidos-powershell.desktop <<'S'
[Desktop Entry]
Type=Application
Name=PowerShell
Comment=Microsoft PowerShell 7 in a terminal window
Exec=fluidshell --mode=app --app=terminal --cmd=pwsh --prg=fluidos-powershell
Icon=utilities-terminal
Categories=Development;System;
StartupWMClass=fluidos-powershell
X-FluidOS-Icon=powershell
S
# Android apps: Store > Android runs this once (needs the internet): Waydroid from its official repository
cat > $R/usr/lib/fluidos/setup-android <<'S'
#!/bin/sh
set -e
echo "Loading the Android kernel driver (binder)"
modprobe binder_linux devices=binder,hwbinder,vndbinder 2>/dev/null || modprobe binder_linux || true
echo "Adding the Waydroid repository"
export DEBIAN_FRONTEND=noninteractive
# The repository by hand (what repo.waydro.id's script does), so a failed distro check can't skip it
mkdir -p /usr/share/keyrings
curl -fsSL https://repo.waydro.id/waydroid.gpg -o /usr/share/keyrings/waydroid.gpg
echo "deb [signed-by=/usr/share/keyrings/waydroid.gpg] https://repo.waydro.id/ noble main" > /etc/apt/sources.list.d/waydroid.list
apt-get update
if ! apt-cache policy waydroid | grep -q 'Candidate: [0-9]'; then
  echo "Trying Waydroid's own setup script"
  curl -fsSL https://repo.waydro.id | bash -s -- -s noble
  apt-get update
fi
echo "Installing Waydroid"
apt-get install -y waydroid
echo "Downloading Android (LineageOS with Google apps). This is about 1 GB."
waydroid init -s GAPPS -f
GPU=0
for d in /sys/class/drm/card*/device/driver; do
  case "$(basename "$(readlink -f "$d")")" in i915|xe|amdgpu|radeon) GPU=1;; esac
done
if [ "$GPU" = 0 ]; then
  echo "No supported GPU: Android draws in software"
  printf 'ro.hardware.gralloc=default\nro.hardware.egl=swiftshader\n' >> /var/lib/waydroid/waydroid_base.prop
fi
systemctl enable --now waydroid-container
echo "Android apps are ready"
S
chmod 755 $R/usr/lib/fluidos/setup-android
# The live user may run it without a password prompt (sudo works without one in the live session anyway)
echo 'fluid ALL=(root) NOPASSWD: /usr/lib/fluidos/setup-android' > $R/etc/sudoers.d/fluidos-android
chmod 440 $R/etc/sudoers.d/fluidos-android
# AppImages from GitHub: Electron apps need user namespaces for their sandbox
echo 'kernel.apparmor_restrict_unprivileged_userns=0' > $R/etc/sysctl.d/60-fluidos-appimage.conf
# App defaults: Web is the browser and doesn't ask; text files open in Text Editor
cat > $R/usr/share/glib-2.0/schemas/90_fluidos.gschema.override <<'S'
[org.gnome.Epiphany]
ask-for-default=false
S
# No core dump files in the home folder when an app crashes
mkdir -p $R/etc/systemd/system.conf.d $R/etc/systemd/user.conf.d
printf '[Manager]\nDefaultLimitCORE=0\n' | tee $R/etc/systemd/system.conf.d/fluidos-nocore.conf > $R/etc/systemd/user.conf.d/fluidos-nocore.conf
cat > $R/etc/xdg/mimeapps.list <<'S'
[Default Applications]
inode/directory=io.github.lin8x.fluidtransfer.desktop
x-scheme-handler/http=org.gnome.Epiphany.desktop
x-scheme-handler/https=org.gnome.Epiphany.desktop
text/html=org.gnome.Epiphany.desktop
text/plain=org.gnome.TextEditor.desktop
application/pdf=org.gnome.Evince.desktop
image/png=org.gnome.Loupe.desktop
image/jpeg=org.gnome.Loupe.desktop
image/webp=org.gnome.Loupe.desktop
audio/mpeg=org.gnome.Lollypop.desktop
audio/flac=org.gnome.Lollypop.desktop
video/mp4=io.github.celluloid_player.Celluloid.desktop
video/x-matroska=io.github.celluloid_player.Celluloid.desktop
application/epub+zip=com.github.johnfactotum.Foliate.desktop
application/zip=org.gnome.FileRoller.desktop
x-scheme-handler/mailto=org.gnome.Geary.desktop
S

# Identity
echo fluidos > $R/etc/hostname
printf '127.0.0.1 localhost\n127.0.1.1 fluidos\n' > $R/etc/hosts
cat > $R/usr/lib/os-release <<'S'
PRETTY_NAME="FluidOS 0.3 preview"
NAME="FluidOS"
VERSION_ID="0.3"
VERSION="0.3 preview (based on Ubuntu 24.04)"
VERSION_CODENAME=noble
ID=fluidos
ID_LIKE="ubuntu debian"
UBUNTU_CODENAME=noble
HOME_URL="https://example.invalid/fluidos"
S
ln -sf ../usr/lib/os-release $R/etc/os-release
printf 'DISTRIB_ID=FluidOS\nDISTRIB_RELEASE=0.3\nDISTRIB_CODENAME=noble\nDISTRIB_DESCRIPTION="FluidOS 0.3 preview"\n' > $R/etc/lsb-release
printf 'FluidOS 0.3 preview \\l\n\n' > $R/etc/issue
rm -f $R/etc/update-motd.d/* $R/etc/legal
date -u +'%Y-%m-%d %H:%M UTC' > $R/etc/fluidos-build
echo "Welcome to FluidOS 0.3 preview (build $(cat $R/etc/fluidos-build)). Type fluid-session to start the shell." > $R/etc/motd
cat > $R/etc/casper.conf <<'S'
export USERNAME="fluid"
export USERFULLNAME="FluidOS user"
export HOST="fluidos"
export BUILD_SYSTEM="Ubuntu"
export FLAVOUR="FluidOS"
S

# Log straight in on tty1 and start the session
# The image ships without package lists, so "apt install" said "Unable to locate package" until an
# "apt update". Fetch them once the computer is online (and retry until it is).
cat > $R/etc/systemd/system/fluidos-apt-lists.service <<'S'
[Unit]
Description=Fetch package lists (FluidOS ships without them)
Wants=network-online.target
After=network-online.target

[Service]
Type=oneshot
ExecStart=/bin/sh -c 'ls /var/lib/apt/lists/*_Packages >/dev/null 2>&1 || apt-get update'
Restart=on-failure
RestartSec=60

[Install]
WantedBy=multi-user.target
S
ln -sf /etc/systemd/system/fluidos-apt-lists.service $R/etc/systemd/system/multi-user.target.wants/fluidos-apt-lists.service
# Waydroid's repository is set up already, so "sudo apt install waydroid" works too
install -d $R/usr/share/keyrings
curl -fsSL https://repo.waydro.id/waydroid.gpg -o $R/usr/share/keyrings/waydroid.gpg
echo "deb [signed-by=/usr/share/keyrings/waydroid.gpg] https://repo.waydro.id/ noble main" > $R/etc/apt/sources.list.d/waydroid.list
install -d $R/etc/systemd/system/getty@tty1.service.d
cat > $R/etc/systemd/system/getty@tty1.service.d/autologin.conf <<'S'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin fluid --noclear %I $TERM
S
grep -q fluid-session $R/etc/skel/.profile || cat >> $R/etc/skel/.profile <<'S'

# FluidOS: start the shell on the first console
if [ -z "$WAYLAND_DISPLAY" ] && [ "$(tty)" = /dev/tty1 ]; then fluid-session; fi
S
mkdir -p $R/etc/skel/{Documents,Downloads,Pictures,Music,Android}
# The Store keeps Dan's Fluid apps up to date from their GitHub releases (Store > Installed > Apps from GitHub)
mkdir -p $R/etc/skel/.config/fluidos
python3 - "$R" > $R/etc/skel/.config/fluidos/github-apps.json <<'PY'
import json, subprocess, sys
apps = [("Lin8x/FluidMessages", "fluidmessages-web", "FluidMessages"), ("Lin8x/FluidGallery", "fluid-gallery", "FluidGallery"),
        ("Lin8x/FluidLibrary", "fluid-library", "FluidLibrary"), ("Lin8x/FluidBudgeting", "fluid-budgeting", "FluidBudgeting"),
        ("Lin8x/FluidFiles", "fluidtransfer", "FluidFiles"), ("Lin8x/FluidNettest", "fluid-nettest", "FluidNettest"),
        ("Lin8x/FluidMusic", "fluid-music", "FluidMusic"), ("Lin8x/FluidLink", "fluidlink", "FluidLink"), ("Lin8x/FluidCamera", "fluidcamera", "FluidCamera")]
rec = {}
for repo, pkg, name in apps:
    v = subprocess.run(["chroot", sys.argv[1], "dpkg-query", "-W", "-f", "${Version}", pkg], capture_output=True, text=True).stdout.strip()
    if v:
        rec[repo] = {"tag": "v" + v, "file": "", "kind": "deb", "name": name, "pkg": pkg}
print(json.dumps(rec, indent=1))
PY
cat > $R/etc/skel/Documents/Welcome.txt <<'S'
Welcome to FluidOS 0.3 preview.

FluidOS changes shape with the screen: a phone layout on a small screen, a tablet
layout on a touchscreen with no mouse, and a desktop with windows otherwise.
Settings > Layout can fix one. Every app in it is a real app.

Phone and tablet: swipe down from the top for notifications and controls, swipe
up from the bottom edge to go home, swipe up and hold for recent apps, swipe
along the bottom edge to switch apps, swipe in from the left or right edge to
go back.

Store: Flathub (Flatpak), GitHub releases (AppImage), Ubuntu packages and
Android apps (Waydroid, set up from the Store). It needs the internet.

Keys: Super+Space launcher, Ctrl+Space search, Super+Return terminal,
Super+E files, Alt+Tab switch windows, Super+Left/Right snap, Super+Up maximize,
Super+L lock. Ctrl+Alt+F2 opens a text console (user fluid, no password).

S

install -d $R/var/crash

# Ethernet managed by NetworkManager
install -d $R/etc/NetworkManager/conf.d
touch $R/etc/NetworkManager/conf.d/10-globally-managed-devices.conf

# Locale, timezone
echo 'en_US.UTF-8 UTF-8' > $R/etc/locale.gen
echo 'LANG=en_US.UTF-8' > $R/etc/default/locale
mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
trap 'umount $R/dev $R/proc $R/sys 2>/dev/null || true' EXIT
chroot $R bash -c 'glib-compile-schemas /usr/share/glib-2.0/schemas; locale-gen >/dev/null; ln -sf /usr/share/zoneinfo/UTC /etc/localtime; update-initramfs -u -k all'

# Slim down
rm -rf $R/usr/share/doc/* $R/usr/share/man/* $R/usr/share/info/* $R/var/cache/apt/* $R/var/lib/apt/lists/* $R/tmp/* $R/etc/resolv.conf
find $R/usr/share/locale -mindepth 1 -maxdepth 1 ! -name 'en*' ! -name locale.alias -exec rm -rf {} +
ln -sf ../run/systemd/resolve/stub-resolv.conf $R/etc/resolv.conf
