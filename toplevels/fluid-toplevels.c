/* fluid-toplevels: lists and controls the compositor's windows for FluidShell's dock and switcher.
 * Uses wlr-foreign-toplevel-management. Prints one JSON object per line on stdout:
 *   {"ev":"update","id":3,"app_id":"org.gnome.Calculator","title":"Calculator","activated":true,"minimized":false,"maximized":false}
 *   {"ev":"closed","id":3}
 * Reads commands on stdin, one per line: activate|minimize|unminimize|maximize|unmaximize|close ID */
#include <poll.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
#include <wayland-client.h>
#include "wlr-foreign-toplevel-management-unstable-v1-client-protocol.h"

struct top { struct zwlr_foreign_toplevel_handle_v1 *h; int id; char *title, *app_id; int act, min, max; struct top *next; };
static struct top *tops; static int next_id = 1;
static struct wl_seat *seat; static struct zwlr_foreign_toplevel_manager_v1 *mgr;

static void jstr(const char *s) {
  putchar('"');
  for (; s && *s; s++) {
    unsigned char c = *s;
    if (c == '"' || c == '\\') printf("\\%c", c);
    else if (c < 0x20) printf("\\u%04x", c);
    else putchar(c);
  }
  putchar('"');
}
static void h_title(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, const char *t) { struct top *x = d; free(x->title); x->title = strdup(t); }
static void h_app(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, const char *a) { struct top *x = d; free(x->app_id); x->app_id = strdup(a); }
static void h_out_enter(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, struct wl_output *o) {}
static void h_out_leave(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, struct wl_output *o) {}
static void h_state(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, struct wl_array *st) {
  struct top *x = d; uint32_t *s; x->act = x->min = x->max = 0;
  wl_array_for_each(s, st) {
    if (*s == ZWLR_FOREIGN_TOPLEVEL_HANDLE_V1_STATE_ACTIVATED) x->act = 1;
    if (*s == ZWLR_FOREIGN_TOPLEVEL_HANDLE_V1_STATE_MINIMIZED) x->min = 1;
    if (*s == ZWLR_FOREIGN_TOPLEVEL_HANDLE_V1_STATE_MAXIMIZED) x->max = 1;
  }
}
static void h_done(void *d, struct zwlr_foreign_toplevel_handle_v1 *h) {
  struct top *x = d;
  printf("{\"ev\":\"update\",\"id\":%d,\"app_id\":", x->id); jstr(x->app_id);
  printf(",\"title\":"); jstr(x->title);
  printf(",\"activated\":%s,\"minimized\":%s,\"maximized\":%s}\n", x->act ? "true" : "false", x->min ? "true" : "false", x->max ? "true" : "false");
  fflush(stdout);
}
static void h_closed(void *d, struct zwlr_foreign_toplevel_handle_v1 *h) {
  struct top *x = d, **p;
  printf("{\"ev\":\"closed\",\"id\":%d}\n", x->id); fflush(stdout);
  for (p = &tops; *p; p = &(*p)->next) if (*p == x) { *p = x->next; break; }
  zwlr_foreign_toplevel_handle_v1_destroy(h); free(x->title); free(x->app_id); free(x);
}
static void h_parent(void *d, struct zwlr_foreign_toplevel_handle_v1 *h, struct zwlr_foreign_toplevel_handle_v1 *p) {}
static const struct zwlr_foreign_toplevel_handle_v1_listener hl = { h_title, h_app, h_out_enter, h_out_leave, h_state, h_done, h_closed, h_parent };

static void m_top(void *d, struct zwlr_foreign_toplevel_manager_v1 *m, struct zwlr_foreign_toplevel_handle_v1 *h) {
  struct top *x = calloc(1, sizeof *x); x->h = h; x->id = next_id++; x->next = tops; tops = x;
  zwlr_foreign_toplevel_handle_v1_add_listener(h, &hl, x);
}
static void m_fin(void *d, struct zwlr_foreign_toplevel_manager_v1 *m) { exit(0); }
static const struct zwlr_foreign_toplevel_manager_v1_listener ml = { m_top, m_fin };

static void g_add(void *d, struct wl_registry *r, uint32_t name, const char *iface, uint32_t ver) {
  if (!strcmp(iface, zwlr_foreign_toplevel_manager_v1_interface.name)) {
    mgr = wl_registry_bind(r, name, &zwlr_foreign_toplevel_manager_v1_interface, ver < 3 ? ver : 3);
    zwlr_foreign_toplevel_manager_v1_add_listener(mgr, &ml, NULL);
  } else if (!strcmp(iface, wl_seat_interface.name) && !seat) seat = wl_registry_bind(r, name, &wl_seat_interface, 1);
}
static void g_rm(void *d, struct wl_registry *r, uint32_t name) {}
static const struct wl_registry_listener rl = { g_add, g_rm };

static void command(char *line) {
  char cmd[32]; int id; struct top *x;
  if (sscanf(line, "%31s %d", cmd, &id) != 2) return;
  for (x = tops; x && x->id != id; x = x->next);
  if (!x) return;
  if (!strcmp(cmd, "activate")) { if (x->min) zwlr_foreign_toplevel_handle_v1_unset_minimized(x->h); zwlr_foreign_toplevel_handle_v1_activate(x->h, seat); }
  else if (!strcmp(cmd, "minimize")) zwlr_foreign_toplevel_handle_v1_set_minimized(x->h);
  else if (!strcmp(cmd, "unminimize")) zwlr_foreign_toplevel_handle_v1_unset_minimized(x->h);
  else if (!strcmp(cmd, "maximize")) zwlr_foreign_toplevel_handle_v1_set_maximized(x->h);
  else if (!strcmp(cmd, "unmaximize")) zwlr_foreign_toplevel_handle_v1_unset_maximized(x->h);
  else if (!strcmp(cmd, "close")) zwlr_foreign_toplevel_handle_v1_close(x->h);
}

int main(void) {
  struct wl_display *dpy = wl_display_connect(NULL);
  if (!dpy) { fprintf(stderr, "fluid-toplevels: no Wayland display\n"); return 1; }
  wl_registry_add_listener(wl_display_get_registry(dpy), &rl, NULL);
  wl_display_roundtrip(dpy);
  if (!mgr) { fprintf(stderr, "fluid-toplevels: compositor has no foreign-toplevel support\n"); return 1; }
  char buf[256]; size_t len = 0;
  for (;;) {
    while (wl_display_prepare_read(dpy) != 0) wl_display_dispatch_pending(dpy);
    wl_display_flush(dpy);
    struct pollfd p[2] = {{wl_display_get_fd(dpy), POLLIN, 0}, {0, POLLIN, 0}};
    if (poll(p, 2, -1) < 0) { wl_display_cancel_read(dpy); continue; }
    if (p[0].revents & POLLIN) wl_display_read_events(dpy); else wl_display_cancel_read(dpy);
    if (p[0].revents & (POLLHUP | POLLERR)) return 0;
    wl_display_dispatch_pending(dpy);
    if (p[1].revents & (POLLIN | POLLHUP)) {
      ssize_t n = read(0, buf + len, sizeof buf - 1 - len);
      if (n <= 0) return 0;
      len += n; buf[len] = 0; char *nl;
      while ((nl = strchr(buf, '\n'))) { *nl = 0; command(buf); len -= nl + 1 - buf; memmove(buf, nl + 1, len + 1); }
      if (len >= sizeof buf - 1) len = 0;
      wl_display_flush(dpy);
    }
  }
}
