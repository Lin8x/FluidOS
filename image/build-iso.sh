#!/bin/bash
# Builds fluidos-0.3-amd64.iso. Needs: Ubuntu 24.04 build machine, root, gcc, libwayland-dev, debootstrap, squashfs-tools, xorriso, grub-pc-bin, grub-efi-amd64-bin, mtools.
# Usage: sudo image/build-iso.sh MOCKUP_DIR [OUT_DIR]
set -euo pipefail
SRC=$(cd "$(dirname "$0")/.." && pwd); MOCK=$1; OUT=${2:-$SRC/out}; W=${WORK:-/tmp/fluidos-build}
R=$W/rootfs; I=$W/iso
python3 $SRC/tools/build-shell.py "$MOCK" $SRC/shell
sh $SRC/toplevels/build.sh
if [ ! -x $R/usr/bin/cage ]; then
  debootstrap --variant=minbase --components=main,universe noble $R http://archive.ubuntu.com/ubuntu
  printf 'deb http://archive.ubuntu.com/ubuntu noble main universe\ndeb http://archive.ubuntu.com/ubuntu noble-updates main universe\ndeb http://security.ubuntu.com/ubuntu noble-security main universe\n' > $R/etc/apt/sources.list
  rm -f $R/etc/resolv.conf; cp /etc/resolv.conf $R/etc/resolv.conf
  mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
  chroot $R bash -c 'export DEBIAN_FRONTEND=noninteractive; apt-get update && apt-get install -y --no-install-recommends linux-image-virtual casper initramfs-tools systemd-sysv dbus dbus-user-session udev kmod sudo locales tzdata network-manager iproute2 iputils-ping cage labwc gir1.2-gtklayershell-0.1 python3-gi-cairo epiphany-browser gnome-calculator gnome-text-editor eog evince adwaita-icon-theme librsvg2-common xdg-utils libglib2.0-bin python3 python3-gi gir1.2-gtk-3.0 gir1.2-webkit2-4.1 libgl1-mesa-dri fonts-inter fonts-dejavu-core libpam-systemd polkitd pciutils usbutils nano less procps psmisc ca-certificates curl console-setup keyboard-configuration xkb-data && apt-get clean'
  umount $R/dev $R/proc $R/sys
fi
# Packages added since the rootfs was first made
if [ ! -x $R/usr/bin/labwc ]; then
  rm -f $R/etc/resolv.conf; cp /etc/resolv.conf $R/etc/resolv.conf
  mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
  chroot $R bash -c 'export DEBIAN_FRONTEND=noninteractive; apt-get update && apt-get install -y --no-install-recommends labwc gir1.2-gtklayershell-0.1 python3-gi-cairo epiphany-browser gnome-calculator gnome-text-editor eog evince adwaita-icon-theme librsvg2-common xdg-utils libglib2.0-bin && apt-get clean'
  umount $R/dev $R/proc $R/sys
fi
# 0.3: real apps for every built-in app, the Store's back ends (Flatpak, AppImage, Waydroid), system controls, PowerShell
if [ ! -x $R/usr/bin/flatpak ] || [ ! -x $R/usr/bin/pwsh ]; then
  rm -f $R/etc/resolv.conf; cp /etc/resolv.conf $R/etc/resolv.conf
  curl -fsSL -o $R/tmp/msprod.deb https://packages.microsoft.com/config/ubuntu/24.04/packages-microsoft-prod.deb
  mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
  chroot $R bash -c 'export DEBIAN_FRONTEND=noninteractive; KV=$(ls /lib/modules | head -1); apt-get update && apt-get install -y --no-install-recommends \
    gnome-calendar gnome-clocks gnome-weather gnome-maps geary gnome-contacts gnome-snapshot loupe shotwell lollypop celluloid \
    foliate drawing endeavour gnome-sound-recorder file-roller gnome-disk-utility gnome-mines aisleriot gnome-2048 gnome-characters \
    gnome-calls chatty abiword flatpak libfuse2t64 pipewire-audio wireplumber xdg-desktop-portal xdg-desktop-portal-gtk xdg-desktop-portal-wlr \
    playerctl upower bluez wtype grim wlr-randr brightnessctl gstreamer1.0-plugins-good gstreamer1.0-pipewire linux-modules-extra-$KV unzip wget gnupg lsb-release iw wireless-regdb \
    && dpkg -i /tmp/msprod.deb && apt-get update && apt-get install -y --no-install-recommends powershell && apt-get clean'
  umount $R/dev $R/proc $R/sys
fi
# Dan's own Fluid apps (github.com/Lin8x): the newest Linux .deb of each, from its GitHub releases.
# Every build installs the newest release, so new versions and new apps get in (apt upgrades older ones).
FLUIDAPPS="FluidMessages:Web-[0-9.]*-Linux-amd64.deb FluidGallery:_amd64.deb FluidLibrary:linux-amd64.deb FluidBudgeting:linux-amd64.deb
  FluidTransfer:_amd64.deb FluidNettest:^FluidNettest-Linux-x86_64.deb FluidMusic:Linux-x86_64.deb FluidLink:Linux-amd64.deb FluidCamera:Linux-amd64.deb"
mkdir -p $R/tmp/fluidapps; rm -f $R/tmp/fluidapps/*.deb
for a in $FLUIDAPPS; do
  repo=${a%%:*}; pat=${a#*:}
  # (FluidFiles was called FluidTransfer: GitHub forwards the old name)
  url=$( (curl -fsSL "https://api.github.com/repos/Lin8x/$repo/releases/latest" || true) | python3 -c "
import json, re, sys
try:
    d = json.load(sys.stdin)
except ValueError:
    d = {}
a = [x['browser_download_url'] for x in d.get('assets', []) if re.search(sys.argv[1], x['name'])]
print(a[0] if a else '')" "$pat")
  [ -n "$url" ] && curl -fsSL -o "$R/tmp/fluidapps/$repo.deb" "$url" || echo "warning: no Linux .deb for $repo"
done
mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
chroot $R bash -c 'export DEBIAN_FRONTEND=noninteractive; ls /tmp/fluidapps/*.deb >/dev/null 2>&1 && apt-get update -q && apt-get install -y -q --no-install-recommends /tmp/fluidapps/*.deb; apt-get clean' | tail -2
umount $R/dev $R/proc $R/sys
rm -f $R/tmp/fluidapps/*.deb; rmdir $R/tmp/fluidapps
# Batteries of Bluetooth devices for the batteries widget
if [ ! -x $R/usr/bin/upower ]; then
  mount --bind /dev $R/dev; mount -t proc proc $R/proc; mount -t sysfs sys $R/sys
  chroot $R bash -c 'export DEBIAN_FRONTEND=noninteractive; apt-get update -q && apt-get install -y -q --no-install-recommends upower && apt-get clean' | tail -1
  umount $R/dev $R/proc $R/sys
fi
# labwc 0.7.1 with one FluidOS patch: a reconfigure applies the title bar rule to windows that are
# already open, so switching between the phone/tablet and desktop layouts gives title bars back (or takes them away)
LW=$W/labwc-0.7.1
if [ ! -x $LW/build/labwc ]; then
  apt-get install -y -q meson ninja-build pkgconf libwlroots-dev libxml2-dev libcairo2-dev libpango1.0-dev libglib2.0-dev \
    libinput-dev libxkbcommon-dev libpng-dev librsvg2-dev wayland-protocols libwayland-dev libxcb1-dev libxcb-icccm4-dev libdrm-dev >/dev/null
  rm -rf $LW; git clone -q --depth 1 -b 0.7.1 https://github.com/labwc/labwc.git $LW
  (cd $LW && git apply $SRC/image/labwc-0.7.1-reapply-rules.patch && meson setup build -Dbuildtype=release -Dman-pages=disabled -Dxwayland=enabled >/dev/null && ninja -C build >/dev/null)
fi
install -m755 $LW/build/labwc $R/usr/bin/labwc
chroot $R apt-mark hold labwc >/dev/null
bash $SRC/image/configure-rootfs.sh $R
rm -rf $I; mkdir -p $I/casper $I/boot/grub $OUT
cp $R/boot/vmlinuz $I/casper/vmlinuz; cp $R/boot/initrd.img $I/casper/initrd
mksquashfs $R $I/casper/filesystem.squashfs -noappend -comp xz -Xbcj x86 -b 1M -e boot -quiet
cp $SRC/image/grub.cfg $I/boot/grub/grub.cfg
mkdir -p $I/.disk; echo "FluidOS 0.3 preview amd64" > $I/.disk/info
grub-mkrescue -o $OUT/fluidos-0.3-amd64.iso $I -- -volid FLUIDOS_03 2>&1 | tail -2
ls -lh $OUT/fluidos-0.3-amd64.iso
