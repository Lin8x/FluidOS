# FluidOS 0.3 preview

FluidOS starts from a USB stick or a virtual machine and logs in by itself. The shell is FluidShell on top of the labwc window manager, so real apps open in real windows. It picks its layout from the screen: the phone layout on a small screen, the tablet layout on a touchscreen with no mouse, and the desktop layout on a PC. You can override it in Settings › Layout and gestures, or in the boot menu.

## What's new in 0.3

- **The layout picks itself.** A PC screen gets the desktop; a phone-sized screen gets the phone layout. No more phone layout on a PC. It also switches live when you change the resolution, scale or window size: open apps go full screen in the phone and tablet layouts, and get their normal windows and title bar buttons back on the desktop. (labwc carries a small FluidOS patch for this: `image/labwc-0.7.1-reapply-rules.patch`.)
- **Phone and tablet gestures, like iPhone and Android:**
  - Swipe up from the bottom bar: go home. Swipe up and hold: recent apps (swipe a card up to close it, or Clear all).
  - Swipe sideways along the bottom bar: switch to the previous or next app.
  - Drag down from the top: the controls and notifications panel follows your finger. Drag it back up to close it.
  - Swipe in from the left or right edge: back (Android style). At an app's first screen, it goes home. The edge width is in Settings › Layout and gestures.
  - Settings › Layout and gestures can also switch to a three-button bar.
- **No fake apps.** Every app on the Home Screen, dock and launcher is a real installed app. Where the mockup had a sample app, FluidOS uses a real Linux app:

| Mockup app | Real app in 0.3 |
| --- | --- |
| Settings, Store, Notes, Terminal, System Monitor | Fluid apps (FluidShell) |
| Files, Messages, Gallery, Library, Budget, Music, Camera, Security Center, Link | Your own Fluid apps from GitHub: FluidFiles, FluidMessages, FluidGallery, FluidLibrary, FluidBudgeting, FluidMusic, FluidCamera, FluidNettest, FluidLink |
| Browser | GNOME Web |
| Mail, Calendar, Clock, Weather, Maps | Geary, GNOME Calendar, Clocks, Weather, Maps |
| Camera, Music, Videos | Snapshot, Lollypop, Celluloid |
| Phone | GNOME Calls (needs a modem) |
| To Do, Drawing, Writer, Voice memos | Endeavour, Drawing, AbiWord, Sound Recorder |
| PowerShell | PowerShell 7 in the Fluid Terminal |

  Sample apps with no good Linux match (the made-up chats and so on) were removed.
- **Your Fluid apps are built in.** The newest Linux release of all nine (FluidFiles, FluidMessages, FluidGallery, FluidLibrary, FluidBudgeting, FluidMusic, FluidCamera, FluidNettest and FluidLink) is installed from your GitHub releases at every build, and the Store updates them from there (Store › Installed › Apps from GitHub). FluidFiles is the file manager; if it can't start (no working graphics, as in a VM without GPU acceleration) the built-in Files opens instead. Shotwell, Foliate and Chatty stay installed as fallbacks.
- **A Store with real sources:** Flathub (Flatpak), GitHub releases (AppImage, .deb or Flatpak bundles), Android apps from F-Droid through Waydroid, and Ubuntu packages. Installed lists every app with where it came from, and has updates for Flatpak apps, GitHub apps and system packages.
- **iPhone-style icons for every app.** Every icon sits in the same rounded square, even Linux apps whose icon is round or another shape: square icons fill it, others sit on a tile tinted with their own colour. Turn it off in Settings › Wallpaper and style › Same shape for every icon.
- **Real widgets** on the Home Screen and the desktop (right-click the desktop › Add widgets, or the + Widget button in Home Screen edit mode). Each one is labelled Native, Generated or Custom:
  - Native: Weather (Open-Meteo, your city found from your connection or set in Customize), Calendar, Now playing (any media player, with controls), Batteries (this device and Bluetooth devices), This device (CPU, memory, storage).
  - Generated: any app with no widgets gets them, made from what it really shares: its own shortcuts (.desktop actions), its newest notification, its media player and the files it opened last. "Make one for any app" lets you pick what it shows.
  - Custom: "From the web or a command" reads a web API (JSON), a command's output or an RSS feed, refreshed every 5, 15 or 60 minutes. Export saves a .fwidget file in Documents.
  - Every widget can be customized (background, corners, text size, title), and the Home Screen and desktop layout are saved across restarts.
  - Android apps' own widgets can't be shown yet: Waydroid has no way to hand an Android widget to the Linux side. Android apps get generated widgets instead.
- **Settings is real:** Wi-Fi (scan, join, forget), Bluetooth (pair, connect), Network, Sound (volume, outputs), Display (resolution, scale), Wallpaper and style, Layout and gestures, Apps (uninstall from any source), Storage, Power, Date and time, Account and password, About.
- **Real controls and notifications:** Wi-Fi, Bluetooth, airplane mode, dark mode, volume, brightness, now playing (any media player), screenshot. Apps' notifications show as banners and in the panel, with their buttons. Tiles for hardware the machine doesn't have are hidden.
- **A real lock screen:** if the user has a password, the lock screen asks for it.
- **Notes** saves to `~/Documents/Notes.md`.

About PowerShell: there is no PowerShell on Flathub (only a request for one), so FluidOS includes Microsoft's own PowerShell package. It updates from Store › Installed › System packages. PowerShell needs a CPU with SSE4.2, so `run-vm.sh` starts QEMU with a modern CPU model.

Nothing you do is saved after a restart: it is a live system that runs from memory.

## Known limits

- The Store's online parts (Flathub, GitHub, Android apps, Ubuntu packages) need the internet. They are built against the real services, but the machine that built 0.3 couldn't reach those sites, so your test is their first real one.
- Android apps: the first time, the Store sets up Waydroid (about 1 GB download). Not tested yet, and Waydroid needs a VM with KVM or a real PC.
- In a VM without a GPU, the glass blur is off (panels are solid instead).

## Keys (desktop)

| Keys | Does |
| --- | --- |
| Super+Space | Launcher (all apps) |
| Ctrl+Space | Search |
| Super+Return / Super+E | Terminal / Files |
| Alt+Tab | Switch windows |
| Super+Left, Right, Up, Down | Snap left, snap right, maximize, minimize |
| Ctrl+Super+Left, Right | Previous or next desktop |
| Super+L | Lock |
| Super+N | Controls and notifications |

## Try it in a virtual machine (Kubuntu)

1. Install QEMU once: `sudo apt install qemu-system-x86`
2. In this folder, run one of:
   - `bash run-vm.sh` for a PC-sized screen (desktop layout)
   - `bash run-vm.sh phone` for a phone-sized screen (phone layout, with gestures)
   - `bash run-vm.sh tablet` for a tablet-sized screen

   The first time, it joins the ISO from `iso-parts/` into `fluidos-0.3-amd64.iso` and checks it.
3. After about 20 seconds (longer without KVM), the lock screen appears. Click or swipe up to unlock.

In the phone VM the mouse is your finger: click and drag for the gestures. Press Ctrl+Alt+G to get the mouse back.

GNOME Boxes and virt-manager also work: make a new VM from the ISO with 4 to 6 GB of memory and the "host-passthrough" CPU.

## Try it on a real PC

Write the ISO to a USB stick with `sudo dd if=fluidos-0.3-amd64.iso of=/dev/sdX bs=4M status=progress` (check the device name with `lsblk` first: this erases the stick), or with Ventoy or balenaEtcher. Turn Secure Boot off, then boot from the stick. Your own disks are not touched. The boot menu has automatic layout (default), always phone, always tablet, and safe graphics.

## Build it yourself

On Ubuntu 24.04 or Kubuntu, as root:

```
sudo apt install debootstrap squashfs-tools xorriso grub-pc-bin grub-efi-amd64-bin mtools gcc libwayland-dev
sudo image/build-iso.sh ../mockups/shell out
```

It downloads Ubuntu 24.04 packages and the apps, builds the system in `/tmp/fluidos-build` and writes `out/fluidos-0.3-amd64.iso` (about 630 MB).

## How it fits together

- `fluidshell/fluidshell.py`: the shell host, a WebKitGTK window with a local bridge to the system: files, apps, windows, Wi-Fi (NetworkManager), Bluetooth, sound (PipeWire), displays, the Store back ends (flatpak, the GitHub API, apt, Waydroid) and a notification server. It runs in one of four modes:
  - `background`: the wallpaper and Home Screen, below every window.
  - `panel`: the status bar, dock, gestures, panel and pop-ups, above every window. Only the bars, the screen edges and open pop-ups take touches; the rest falls through to the windows.
  - `app`: one Fluid app (Files, Settings, Store, Notes, Terminal, System Monitor) in its own window.
  - `kiosk`: the whole shell full screen (the old preview mode).
- `toplevels/`: `fluid-toplevels`, a small C helper that tells the shell which windows are open and lets it focus, minimize or close them.
- `session/`: labwc settings, the FluidOS window theme and `fluidctl`, which keyboard shortcuts use to reach the shell.
- `shell/`: the shell UI. `tools/build-shell.py` copies the mockup in, patches a few lines and adds `native.js` (the real system), `native-apps.js` (real apps, Store, Settings, controls, notifications) and `native-touch.js` (layouts, gestures, app switcher).
- `image/`: the ISO. Ubuntu 24.04 base, labwc, casper live boot and GRUB.

## Next steps

1. An installer, so apps, settings and files are kept.
2. Test the online parts (Flathub, GitHub, Waydroid) on a real connection and fix what turns up.
3. ARM64 and the Pixel 7 through Halium.
