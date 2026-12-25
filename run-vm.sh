#!/bin/bash
# Boots the FluidOS ISO in a QEMU virtual machine window.
# Usage: ./run-vm.sh [phone|tablet|desktop] [path/to/fluidos-0.3-amd64.iso]
#   desktop (default): a 1440 x 900 screen, so FluidOS picks the desktop layout
#   phone: a 480 x 960 screen, so FluidOS picks the phone layout by itself
#   tablet: a 1180 x 820 screen with the tablet layout
# First time only: sudo apt install qemu-system-x86
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
FORM=desktop
case "$1" in phone|tablet|desktop) FORM=$1; shift;; esac
ISO=${1:-$HERE/fluidos-0.3-amd64.iso}
# The ISO arrives in 24 MB parts. Join them when there is no ISO yet, or when the ISO here is an
# older build than the parts (its checksum doesn't match the newest one), so a new build is always used.
PARTS=$(ls "$HERE"/iso-parts/fluidos-0.3-amd64.iso.part-* 2>/dev/null | head -1)
if [ -z "$1" ] && [ -n "$PARTS" ] && [ -f "$HERE/fluidos-0.3-amd64.iso.sha256" ]; then
  if [ ! -f "$ISO" ] || ! (cd "$HERE" && sha256sum --status -c fluidos-0.3-amd64.iso.sha256); then
    [ -f "$ISO" ] && echo "There is a newer FluidOS build: replacing the old ISO."
    echo "Joining the ISO parts..."
    cat "$HERE"/iso-parts/fluidos-0.3-amd64.iso.part-* > "$HERE/fluidos-0.3-amd64.iso.tmp"
    mv "$HERE/fluidos-0.3-amd64.iso.tmp" "$HERE/fluidos-0.3-amd64.iso"
    (cd "$HERE" && sha256sum -c fluidos-0.3-amd64.iso.sha256) || { echo "The joined ISO doesn't match its checksum: some parts are missing or old."; exit 1; }
  fi
fi
[ -f "$ISO" ] || { echo "Can't find $ISO"; exit 1; }
command -v qemu-system-x86_64 >/dev/null || { echo "QEMU isn't installed. Run: sudo apt install qemu-system-x86"; exit 1; }
# PowerShell and many apps need a modern CPU: pass the real one through with KVM
ACCEL="-cpu max"
if [ -w /dev/kvm ]; then ACCEL="-enable-kvm -cpu host"; else echo "Note: KVM isn't available, so it will be slow. (sudo usermod -aG kvm \$USER, then log out and in)"; fi
case $FORM in
  phone) SCREEN="xres=480,yres=960" ;;
  tablet) SCREEN="xres=1180,yres=820" ;;
  *) SCREEN="xres=1440,yres=900" ;;
esac
EXTRA=""
[ "$FORM" = tablet ] && EXTRA="fluidos.form=tablet"
# Boot straight into FluidOS with the kernel from the ISO, so the screen size and layout apply
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
if command -v xorriso >/dev/null; then
  xorriso -osirrox on -indev "$ISO" -extract /casper/vmlinuz "$TMP/vmlinuz" -extract /casper/initrd "$TMP/initrd" >/dev/null 2>&1 || true
fi
if [ -f "$TMP/vmlinuz" ]; then
  BOOT=(-kernel "$TMP/vmlinuz" -initrd "$TMP/initrd" -append "boot=casper quiet $EXTRA")
else
  BOOT=(-boot d)   # no xorriso: use the boot menu (sudo apt install xorriso to skip it)
fi
vm() {  # $1 = graphics device, $2 = gtk display options
  qemu-system-x86_64 $ACCEL -m 6144 -smp 4 -cdrom "$ISO" "${BOOT[@]}" \
    -device "$1,$SCREEN" -device qemu-xhci -device usb-tablet -display "gtk,zoom-to-fit=on$2" \
    -nic user,model=virtio-net-pci -name "FluidOS ($FORM)"
}
# Use your graphics card inside the VM when QEMU can (apps drawn with the GPU, like FluidFiles, need it).
# If that doesn't start, run without it. FLUIDOS_GL=0 skips the try.
START=$(date +%s)
if [ "${FLUIDOS_GL:-1}" = 1 ] && ! vm virtio-vga-gl ",gl=on" && [ $(( $(date +%s) - START )) -lt 15 ]; then
  echo "Graphics acceleration isn't available here, starting without it."
  vm virtio-vga ""
elif [ "${FLUIDOS_GL:-1}" != 1 ]; then
  vm virtio-vga ""
fi
