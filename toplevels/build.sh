#!/bin/sh
# Builds fluid-toplevels. Needs: gcc, libwayland-dev (wayland-scanner).
set -e
cd "$(dirname "$0")"
X=wlr-foreign-toplevel-management-unstable-v1
wayland-scanner client-header $X.xml $X-client-protocol.h
wayland-scanner private-code $X.xml $X-protocol.c
gcc -O2 -Wall -o fluid-toplevels fluid-toplevels.c $X-protocol.c $(pkg-config --cflags --libs wayland-client) -I.
