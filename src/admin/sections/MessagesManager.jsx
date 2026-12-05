import { useEffect, useState } from "react";
import { Archive, Mail, MailOpen, Search, Trash2, User } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { PageHeader } from "../components/SettingsLayout";

export const MessagesManager = () => {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await adminApi.listMessages({
        status: statusFilter,
        search: search.trim(),
      });
      setMessages(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (err) {
      toast.error(err.message || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadMessages, 200);
    return () => clearTimeout(timer);
  }, [statusFilter, search]);

  const changeStatus = async (msg, nextStatus) => {
    try {
      const res = await adminApi.updateMessageStatus(msg._id, nextStatus);
      setMessages((prev) => prev.map((m) => (m._id === msg._id ? res.data : m)));
      if (selected?._id === msg._id) setSelected(res.data);
      setUnreadCount((prev) => {
        if (msg.status === "unread" && nextStatus !== "unread") return Math.max(0, prev - 1);
        if (msg.status !== "unread" && nextStatus === "unread") return prev + 1;
        return prev;
      });
      toast.success(`Marked as ${nextStatus}`);
    } catch (err) {
      toast.error(err.message || "Failed to update message status");
    }
  };

  const openMessage = async (msg) => {
    setSelected(msg);
    if (msg.status === "unread") {
      changeStatus(msg, "read");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteMessage(deleteTarget._id);
      setMessages((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      if (selected?._id === deleteTarget._id) setSelected(null);
      if (deleteTarget.status === "unread") {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      setDeleteTarget(null);
      toast.success("Message deleted");
    } catch (err) {
      toast.error(err.message || "Failed to delete message");
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Messages Inbox"
        description="Review contact form submissions, manage read state, and respond to inquiries."
        actions={
          unreadCount > 0 && (
            <span className="px-2.5 py-1 rounded bg-[var(--adm-accent-soft)] text-[var(--adm-accent)] text-xs font-medium tabular-nums">
              {unreadCount} unread
            </span>
          )
        }
      />

      {/* Split Mail Client Container */}
      <div className="admin-panel overflow-hidden grid lg:grid-cols-[340px_1fr] min-h-[540px]">
        {/* Left Pane: Filters + List */}
        <div className="border-b lg:border-b-0 lg:border-r border-[var(--adm-border)] flex flex-col">
          <div className="p-3 border-b border-[var(--adm-border)] bg-[var(--adm-surface)] space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[var(--adm-text-subtle)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search sender, email, subject…"
                className="admin-input pl-8 py-1.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-4 gap-1 rounded-md border border-[var(--adm-border)] bg-[var(--adm-bg)] p-0.5">
              {["all", "unread", "read", "archived"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`py-1 rounded text-[11px] capitalize transition-colors ${
                    statusFilter === st
                      ? "bg-[var(--adm-surface-hover)] text-[var(--adm-text)] font-medium"
                      : "text-[var(--adm-text-muted)] hover:text-[var(--adm-text)]"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto admin-scroll divide-y divide-[var(--adm-border)] max-h-[460px] lg:max-h-[520px]">
            {loading ? (
              <div className="p-4 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-14 bg-[var(--adm-surface)] rounded animate-pulse" />
                ))}
              </div>
            ) : messages.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--adm-text-muted)]">
                No messages match your filter.
              </div>
            ) : (
              messages.map((msg) => {
                const isActive = selected?._id === msg._id;
                return (
                  <button
                    key={msg._id}
                    type="button"
                    onClick={() => openMessage(msg)}
                    className={`w-full text-left px-4 py-3 transition-colors ${
                      isActive
                        ? "bg-[var(--adm-surface-hover)] border-l-2 border-[var(--adm-accent)]"
                        : "hover:bg-[var(--adm-surface)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        {msg.status === "unread" && (
                          <span className="w-2 h-2 rounded-full bg-[var(--adm-accent)] flex-shrink-0" />
                        )}
                        <span
                          className={`text-xs truncate ${
                            msg.status === "unread"
                              ? "font-semibold text-[var(--adm-text)]"
                              : "font-medium text-[var(--adm-text)]"
                          }`}
                        >
                          {msg.name}
                        </span>
                      </div>
                      <span className="text-[11px] tabular-nums text-[var(--adm-text-subtle)] flex-shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--adm-accent)] truncate mt-0.5">
                      {msg.email}
                    </div>
                    <div className="text-xs text-[var(--adm-text-muted)] truncate mt-1">
                      {msg.subject ? `${msg.subject} — ` : ""}
                      {msg.message}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Reader */}
        <div className="flex flex-col">
          {selected ? (
            <>
              <div className="px-6 py-4 border-b border-[var(--adm-border)] bg-[var(--adm-surface)]/50 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--adm-surface)] border border-[var(--adm-border)] flex items-center justify-center">
                    <User className="w-4 h-4 text-[var(--adm-accent)]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--adm-text)]">
                      {selected.name}
                    </h3>
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-xs text-[var(--adm-accent)] hover:underline"
                    >
                      {selected.email}
                    </a>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {selected.status !== "read" ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(selected, "read")}
                      className="admin-btn-secondary text-xs py-1.5 px-2.5"
                    >
                      <MailOpen className="w-3.5 h-3.5" /> Mark read
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeStatus(selected, "unread")}
                      className="admin-btn-secondary text-xs py-1.5 px-2.5"
                    >
                      <Mail className="w-3.5 h-3.5" /> Mark unread
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => changeStatus(selected, "archived")}
                    className="admin-btn-secondary text-xs py-1.5 px-2.5"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="admin-btn-danger text-xs py-1.5 px-2.5"
                    title="Delete message"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-6 flex-1 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--adm-border)] text-xs">
                  <div>
                    <span className="text-[var(--adm-text-muted)]">Subject: </span>
                    <span className="font-medium text-[var(--adm-text)]">
                      {selected.subject || "Portfolio Contact"}
                    </span>
                  </div>
                  <span className="text-[var(--adm-text-subtle)] tabular-nums">
                    {new Date(selected.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="text-sm text-[var(--adm-text)] whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </div>
              </div>

              <div className="px-6 py-4 border-t border-[var(--adm-border)] bg-[var(--adm-surface)]/40 flex justify-end">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                    selected.subject || "Portfolio Contact"
                  )}`}
                  className="admin-btn-primary"
                >
                  Reply via Email
                </a>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-xs text-[var(--adm-text-muted)]">
              <Mail className="w-7 h-7 text-[var(--adm-text-subtle)] mb-2" />
              Select a message from the left list to inspect sender details and content.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Message?"
        message={`Delete message from "${deleteTarget?.name || ""}" permanently?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
