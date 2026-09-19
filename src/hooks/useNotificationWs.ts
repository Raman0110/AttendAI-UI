import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { notificationsKeys } from "./queries/useNotifications";
import { useAuthStore } from "@/stores/authStore";

export function useNotificationWs(enabled = true) {
  const qc = useQueryClient();
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef<number>(0);
  const token = useAuthStore((s) => s.token);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    // Close previous connection when user/token changes
    if (wsRef.current) {
      try { wsRef.current.close(); } catch {}
      wsRef.current = null;
    }
    // Clear stale notification cache immediately on user switch to avoid showing previous user's data
    if (userId) {
      qc.removeQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
    }
    if (!enabled || !token || !userId) return;

    let closedByUs = false;
    let pingTimer: ReturnType<typeof setInterval> | null = null;

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        const { sessionExpired, isAuthenticated } = useAuthStore.getState();
        if (!isAuthenticated || sessionExpired) return;
        // One safety GET after tab hidden (covers missed WS while throttled)
        qc.invalidateQueries({ queryKey: notificationsKeys.all });
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const connect = () => {
      try {
        const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
        const host = window.location.host.includes("5173") || window.location.host.includes("3000") || window.location.host.includes("4444")
          ? `${window.location.hostname}:8000`
          : window.location.host;
        const url = `${protocol}//${host}/ws/notifications?token=${encodeURIComponent(token)}`;
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          retryRef.current = 0;
          // heartbeat ping every 25s
          pingTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              try { ws.send("ping"); } catch {}
            }
          }, 25000);
        };

        ws.onmessage = (event) => {
          if (event.data === "pong") return;
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === "connected") {
              // Server sends initial unread_count + latest payload; force fresh fetch for new user
              qc.invalidateQueries({ queryKey: notificationsKeys.all });
              // Also apply initial count directly if provided
              if (msg.unread_count !== undefined && msg.notifications) {
                qc.setQueryData(notificationsKeys.unread(userId), { success: true, message: "ok", data: { count: msg.unread_count } } as any);
              }
              return;
            }
            // Pure WS push: directly update cache without HTTP GET (zero polling)
            if (msg.id && msg.title) {
              // Optimistic: prepend to list cache and bump unread
              try {
                qc.setQueryData(notificationsKeys.list(userId, { limit: 10 } as any), (old: any) => {
                  const prev = (old as any)?.data ?? old ?? [];
                  const arr = Array.isArray(prev) ? prev : [];
                  // Avoid duplicate
                  if (arr.some((n: any) => n.id === msg.id)) return old;
                  const updated = [msg, ...arr].slice(0, 20);
                  // Wrap as ApiResponse if needed
                  if (old && typeof old === "object" && "data" in old) return { ...old, data: updated };
                  return updated;
                });
                qc.setQueryData(notificationsKeys.list(userId, { limit: 100 } as any), (old: any) => {
                  if (!old) return old;
                  const prev = (old as any)?.data ?? old ?? [];
                  if (!Array.isArray(prev)) return old;
                  if (prev.some((n: any) => n.id === msg.id)) return old;
                  const updated = [msg, ...prev].slice(0, 100);
                  if (old && typeof old === "object" && "data" in old) return { ...old, data: updated };
                  return updated;
                });
                qc.setQueryData(notificationsKeys.unread(userId), (old: any) => {
                  if (old && typeof old === "object" && "data" in old && typeof old.data?.count === "number") {
                    return { ...old, data: { count: old.data.count + 1 } };
                  }
                  return old;
                });
                // Also invalidate to ensure consistency if setQueryData missed keys
                qc.invalidateQueries({ queryKey: notificationsKeys.all });
              } catch {
                qc.invalidateQueries({ queryKey: notificationsKeys.all });
              }
              return;
            } else if (msg.type === "echo") {
              // ignore
            } else {
              qc.invalidateQueries({ queryKey: notificationsKeys.all });
            }
          } catch {
            // raw text message marks as new notification
            qc.invalidateQueries({ queryKey: notificationsKeys.all });
          }
        };

        ws.onclose = (event: CloseEvent) => {
          if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
          if (closedByUs) return;
          // Auth failure (invalid/expired token) -> stop reconnect, flag session expired for banner + click redirect
          if (event.code === 1008) {
            import("@/stores/authStore").then(({ useAuthStore }) => {
              const st = useAuthStore.getState();
              if (!st.sessionExpired) st.setSessionExpired(true);
            }).catch(() => {});
            return;
          }
          // Exponential backoff capped at 30s so a down backend doesn't
          // spam reconnects (and console errors) every few seconds.
          const delay = Math.min(1000 * Math.pow(2, retryRef.current), 30000);
          retryRef.current += 1;
          const { sessionExpired: expired, isAuthenticated: authed } = useAuthStore.getState();
          if (expired || !authed) return;
          setTimeout(() => {
            const s = useAuthStore.getState();
            if (!s.isAuthenticated || s.sessionExpired) return;
            connect();
          }, delay);
        };

        ws.onerror = () => {
          try { ws.close(); } catch {}
        };
      } catch {
        // fallback to polling only
      }
    };

    connect();

    return () => {
      closedByUs = true;
      if (pingTimer) clearInterval(pingTimer);
      document.removeEventListener("visibilitychange", handleVisibility);
      try { wsRef.current?.close(); } catch {}
    };
  }, [enabled, token, userId, qc]);
}
