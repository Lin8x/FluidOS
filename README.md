<div align="center">

# FluidOS

**One system for your phone, your tablet and your PC.**

A Linux system that looks at the screen it's on and picks the right layout for it.<br>Try it from a USB stick or in a virtual machine. It doesn't touch your disks.

<a href="https://github.com/Lin8x/FluidOS/releases"><img alt="Latest preview" src="https://img.shields.io/github/v/release/Lin8x/FluidOS?include_prereleases&label=preview&color=3bb85f&style=for-the-badge"></a> <img alt="Status: early preview" src="https://img.shields.io/badge/status-early%20preview-ff9f0a?style=for-the-badge"><br><a href="https://github.com/Lin8x/FluidOS/releases"><img alt="Downloads" src="https://img.shields.io/github/downloads-pre/Lin8x/FluidOS/total?label=downloads&style=flat-square"></a>

<br>

<a href="#installation"><img src="docs/images/get-iso.svg" height="56" alt="Download the ISO file"></a><br><a href="https://github.com/Lin8x/FluidOS/releases"><img src="docs/images/get-releases.svg" height="56" alt="All releases and downloads"></a>

</div>

<br>

<p align="center">
  <img src="docs/images/card-1.webp" width="32%" alt="A desktop on a PC. Windows, a dock and all your files.">
  <img src="docs/images/card-2.webp" width="32%" alt="A phone on a phone screen. The same system, with a home screen and swipes.">
  <img src="docs/images/card-3.webp" width="32%" alt="Your apps come along. Real Linux apps, and nine Fluid apps built in.">
  <br><sub>FluidOS running in a virtual machine.</sub>
</p>

**Contents:** [Overview](#what-is-fluidos) · [Features](#features) · [Known limits](#known-limits) · [Installation](#installation) ([Virtual machine](#in-a-virtual-machine) · [Real PC](#on-a-real-pc)) · [Keyboard shortcuts](#keyboard-shortcuts) · [Coming later](#coming-later) · [Why I made this](#why-i-made-this) · [Building from source](#building-from-source) · [How it fits together](#how-it-fits-together)

> [!WARNING]
> **This is an early preview for trying out.** It runs from memory, so nothing you do is saved after a restart, and there's no installer yet.

<br>

# What is FluidOS?

Your phone, your tablet and your computer do mostly the same things now, and yet each one has its own system, its own store and its own way of going back a page. When you buy one, you also buy the opinions of whoever made it.

FluidOS is a try at having one system for all of them. On a PC you get windows, a dock and a desktop. On a phone-sized screen, the same system gives you a home screen and swipes, and on a tablet, something in between. If you change the size of the screen, it switches while you watch, with your apps still open.

Underneath it's Ubuntu 24.04, so the apps are real Linux apps, and all nine Fluid apps for Linux come with it.

<br>

# Features


<p align="center">
  <img src="docs/images/how-it-works.svg" width="600" alt="The same system changes shape: a desktop with windows and a dock becomes a tablet, then a phone. The open note stays the same.">
</p>

<table>
<tr>
<td width="50%" valign="top"><h3>📐 It fits your screen</h3>PC, tablet or phone.</td>
<td width="50%" valign="top"><h3>👆 Swipes you know</h3>Up for home, in from the side to go back.</td>
</tr>
<tr>
<td width="50%" valign="top"><h3>🛍️ One store</h3>Many places to get apps, in one list.</td>
<td width="50%" valign="top"><h3>🧩 Widgets for every app</h3>Or make your own.</td>
</tr>
<tr>
<td width="50%" valign="top"><h3>🎨 Matching icons</h3>Every app gets the same neat shape.</td>
<td width="50%" valign="top"><h3>⚙️ Settings that work</h3>Wi-Fi, sound, screens and more.</td>
</tr>
</table>

<details>
<summary><b>See every feature</b></summary>
<br>

- **The layout picks itself,** and you can choose another in **Settings → Layout and gestures** or in the boot menu.
- **Gestures you already know.** Swipe up to go home, swipe up and hold for recent apps, swipe along the bottom to switch apps, and swipe in from the edge to go back. If you don't like gestures, there's a three-button bar.
- **A store with several sources:** Flathub, GitHub releases, Android apps from F-Droid (through Waydroid), and Ubuntu packages. It lists every app with where it came from, and updates them.
- **Widgets for every app.** Weather, calendar, now playing, batteries and system use are built in. An app that has none gets one made from its shortcuts, notifications and recent files. You can also make your own from a web address, a command or a feed.
- **Icons that match.** Every app's icon gets the same rounded shape, and you can turn that off.
- **Working settings** for Wi-Fi, Bluetooth, sound, displays, storage, power and accounts, with notifications, quick controls and a lock screen that asks for your password.

</details>

<details>
<summary><b>Which apps come with it</b></summary>
<br>

| What you get | The app behind it |
| --- | --- |
| Settings, Store, Notes, Terminal, System Monitor | Fluid apps (FluidShell) |
| Files, Messages, Gallery, Library, Budget, Music, Camera, Security Center, Link | FluidFiles, FluidMessages, FluidGallery, FluidLibrary, FluidBudgeting, FluidMusic, FluidCamera, FluidNettest, FluidLink |
| Browser | GNOME Web |
| Mail, Calendar, Clock, Weather, Maps | Geary, GNOME Calendar, Clocks, Weather, Maps |
| Videos, plus a second camera and music app | Celluloid, Snapshot, Lollypop |
| Phone | GNOME Calls (needs a modem) |
| To Do, Drawing, Writer, Voice memos | Endeavour, Drawing, AbiWord, Sound Recorder |
| PowerShell | PowerShell 7 in the Fluid Terminal |

PowerShell isn't on Flathub, so FluidOS includes Microsoft's own package.

</details>

<br>

# Known limits

- The Store's online parts were built against the real services but have hardly been tested with them.
- Android apps need a setup of about 1 GB the first time. This isn't tested yet, and needs a real PC or a virtual machine with KVM.
- Without a graphics card, as in most virtual machines, the glass blur is off and panels are solid. If FluidFiles can't start there, the built-in Files opens.
- PowerShell needs a processor with SSE4.2.

<br>

# Installation

Download the `.iso` file and the `.sha256` file from the newest preview on the [Releases page](https://github.com/Lin8x/FluidOS/releases). The ISO is about 780 MB. Then check that it arrived in one piece:

```sh
sha256sum -c fluidos-*-amd64.iso.sha256
```

## In a virtual machine

This is the easiest way to look around. On Ubuntu or Kubuntu:

1. Install QEMU once: `sudo apt install qemu-system-x86`
2. Get this repository: `git clone https://github.com/Lin8x/FluidOS && cd FluidOS`
3. Start it with the ISO you downloaded. Change the version if yours is newer:

   ```sh
   bash run-vm.sh desktop ~/Downloads/fluidos-0.3.1-amd64.iso
   ```

   Put `phone` or `tablet` where it says `desktop` to see the other layouts.
4. After about 20 seconds the lock screen appears. It takes longer without KVM. Click or swipe up to unlock.

In the phone layout your mouse is the finger, so click and drag for the gestures. Press **Ctrl+Alt+G** to get the mouse back.

GNOME Boxes and virt-manager work too. Give the machine 4 to 6 GB of memory and the "host-passthrough" CPU.

## On a real PC

1. Write the ISO to a USB stick with [balenaEtcher](https://etcher.balena.io) or [Ventoy](https://www.ventoy.net). This erases the stick.
2. Turn off Secure Boot, then start the PC from the stick.

Your own disks aren't touched. When you're done, take the stick out and restart.

<br>

# Keyboard shortcuts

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

<br>

# Coming later

1. An installer, so your apps, settings and files are kept.
2. Testing the Store's online parts on a real connection.
3. ARM64 and the Pixel 7, through Halium.

<br>

# Why I made this

An app can only do what the system under it allows, and every system has an opinion about that. I wanted to see what it would be like if the whole thing was yours, from the home screen down.

In 2022 a man told Tim Cook that he couldn't send his mum certain videos, because he had an iPhone and she didn't, and asked if Apple would fix it. Cook's answer was ["Buy your mom an iPhone."](https://www.npr.org/2022/09/08/1121756012/iphone-android-text-message-green-blue-tim-cook) Apple had already talked about this in private. Years before, one of its executives [wrote in an email](https://www.theverge.com/2021/4/9/22375128/apple-imessage-android-eddy-cue-emails-epic-deposition) that putting iMessage on Android would make it easier for iPhone families to give their kids Android phones. The green bubble was a decision, and it sells iPhones.

Samsung does its own version of this. It ran ads making fun of Apple for taking away the headphone jack, and when it took away its own, it [quietly took the ads down](https://appleinsider.com/articles/19/08/08/samsung-removes-ads-mocking-apple-after-removing-headphone-jack).

After a while you see it everywhere. Your phone or your app won't do some ordinary thing, and you assume it must be hard. Usually it isn't. Somebody worked out that they'd make more money if you couldn't. That bothers me, because tech is the one place where a person with an idea can make almost anything, and most people only ever get to see the fences. You should have some of that freedom too.

So I want there to be free, open source versions of the apps we use every day. They should be safe, with all the code out in the open so anyone can check it. You should be able to back them up, and they should feel good enough that you'd put them on your mum's phone. I build them with AI because that's the quickest way for me to get an app to that point, keep it free, and still add the things people ask for. If something is missing or broken, [tell me](https://github.com/Lin8x/FluidOS/issues).

If you'd like to help me keep going, you can [support me on PayPal](https://paypal.me/parprogrammer) (@parprogrammer). The apps stay free either way.

<br>

# Building from source

On Ubuntu 24.04 or Kubuntu:

```sh
sudo apt install debootstrap squashfs-tools xorriso grub-pc-bin grub-efi-amd64-bin mtools gcc libwayland-dev
sudo image/build-iso.sh PATH_TO_SHELL_MOCKUP out
```

It downloads Ubuntu and the apps, builds the system in `/tmp/fluidos-build` and writes the ISO to `out/`. The first path is the folder with the shell mockup the interface is made from, which isn't in this repository yet.

# How it fits together

- `fluidshell/fluidshell.py`: the shell host, a WebKitGTK window with a local bridge to the system: files, apps, windows, Wi-Fi (NetworkManager), Bluetooth, sound (PipeWire), displays, the Store back ends (flatpak, the GitHub API, apt, Waydroid) and a notification server. It runs in one of four modes:
  - `background`: the wallpaper and Home Screen, below every window.
  - `panel`: the status bar, dock, gestures, panel and pop-ups, above every window. Only the bars, the screen edges and open pop-ups take touches; the rest falls through to the windows.
  - `app`: one Fluid app (Files, Settings, Store, Notes, Terminal, System Monitor) in its own window.
  - `kiosk`: the whole shell full screen (the old preview mode).
- `toplevels/`: `fluid-toplevels`, a small C helper that tells the shell which windows are open and lets it focus, minimize or close them.
- `session/`: labwc settings, the FluidOS window theme and `fluidctl`, which keyboard shortcuts use to reach the shell.
- `shell/`: the shell UI. `tools/build-shell.py` copies the mockup in, patches a few lines and adds `native.js` (the real system), `native-apps.js` (real apps, Store, Settings, controls, notifications) and `native-touch.js` (layouts, gestures, app switcher).
- `image/`: the ISO. Ubuntu 24.04 base, labwc, casper live boot and GRUB.
