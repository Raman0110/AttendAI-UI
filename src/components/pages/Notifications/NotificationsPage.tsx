import { useState } from "react";
import { useNotifications, useMarkRead, useMarkAllRead, useUnreadCount } from "@/hooks/queries/useNotifications";
import PageHeader from "@/components/atoms/common/PageHeader";
import EmptyState from "@/components/atoms/common/EmptyState";
import { notifySuccess, notifyError } from "@/components/atoms/common/Toast";
import { getErrorMessage } from "@/utils/helpers";
import { Button, Tag, Segmented, Input } from "antd";
import { Check, CheckCheck, Bell, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

const NotificationsPage = () => {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: unreadRes } = useUnreadCount(true);
  const unreadCount = (unreadRes as any)?.data?.count ?? 0;

  const { data: notifRes, isLoading } = useNotifications({ limit: 100, unread_only: filter === "unread" }, true);
  const allNotifications = (notifRes as any)?.data ?? [];

  const filtered = allNotifications.filter((n: any) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || (n.body && n.body.toLowerCase().includes(q)) || n.type.toLowerCase().includes(q);
  });

  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const handleMarkAll = async () => {
    try {
      await markAllRead.mutateAsync();
      notifySuccess("All notifications marked as read");
    } catch (e) {
      notifyError(getErrorMessage(e));
    }
  };

  const handleClick = async (item: any) => {
    if (!item.is_read) {
      try { await markRead.mutateAsync(item.id); } catch {}
    }
    queryClient.invalidateQueries();
    if (item.link) navigate(item.link);
  };

  const typeColor: Record<string, string> = { absent: "red", late: "orange", leave_request: "blue", leave_approved: "green", leave_rejected: "red", notice: "purple" };
  const typeIcon: Record<string, string> = { absent: "❗", late: "⏰", leave_request: "📝", leave_approved: "✅", leave_rejected: "❌", notice: "📢" };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread • Absent/late, leave updates & notices`}
        extra={
          unreadCount > 0 ? (
            <Button icon={<CheckCheck size={16} />} onClick={handleMarkAll} loading={markAllRead.isPending}>
              Mark all read
            </Button>
          ) : undefined
        }
      />

      <div className="bg-surface rounded-2xl border border-border-main p-4 mb-6 shadow-sm flex flex-wrap gap-3 items-center">
        <Segmented
          value={filter}
          onChange={(v) => setFilter(v as any)}
          options={[
            { label: `All (${allNotifications.length})`, value: "all" },
            { label: `Unread (${unreadCount})`, value: "unread" },
          ]}
        />
        <Input
          placeholder="Search title, body, type..."
          prefix={<Search size={14} className="text-text-muted" />}
          allowClear
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ maxWidth: 300, marginLeft: "auto" }}
        />
      </div>

      <div className="bg-surface rounded-2xl border border-border-main shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-16 text-center text-text-muted">Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12">
            <EmptyState title={filter === "unread" ? "No unread notifications" : search ? "No matches" : "No notifications yet"} description={filter === "unread" ? "All caught up!" : "Absent/late, leave and notices will appear here."} />
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {filtered.map((item: any) => (
              <div
                key={item.id}
                onClick={() => handleClick(item)}
                className={`flex gap-4 px-5 py-4 hover:bg-bg-app cursor-pointer transition-colors ${!item.is_read ? "bg-indigo-50/30" : ""}`}
              >
                <div className="w-10 h-10 rounded-full bg-bg-app border border-border-main flex items-center justify-center shrink-0 text-base">
                  {typeIcon[item.type] || "🔔"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`text-sm ${!item.is_read ? "font-semibold text-text-main" : "font-medium text-text-main"}`}>{item.title}</p>
                    {!item.is_read && <span className="w-2 h-2 bg-indigo-600 rounded-full shrink-0" />}
                  </div>
                  {item.body && <p className="text-sm text-text-muted mt-1 line-clamp-2">{item.body}</p>}
                  <div className="flex items-center gap-3 mt-2">
                    <Tag color={typeColor[item.type] || "default"} className="!text-xs !m-0">{item.type}</Tag>
                    <span className="text-xs text-text-muted">{new Date(item.created_date).toLocaleString()}</span>
                    {item.link && <span className="text-xs text-indigo-600">→ {item.link}</span>}
                  </div>
                </div>
                <div className="shrink-0 flex flex-col items-end gap-2">
                  {!item.is_read ? (
                    <Button size="small" type="text" icon={<Check size={14} />} onClick={(e) => { e.stopPropagation(); markRead.mutate(item.id); }}>
                      Mark read
                    </Button>
                  ) : (
                    <span className="text-xs text-text-muted flex items-center gap-1"><Check size={12} /> Read</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-text-muted mt-4 text-center">Hybrid real-time: WebSocket for instant push + 30s polling fallback. Navigate via Bell → View all notifications.</p>
    </div>
  );
};

export default NotificationsPage;
