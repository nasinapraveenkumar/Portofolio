import { useEffect, useState } from "react";
import { Archive, Mail, MailOpen, Search, Trash2, User } from "lucide-react";
import { adminApi } from "@/services/api";
import { useToast } from "../components/ToastContext";
import { ConfirmDialog } from "../components/ConfirmDialog";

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">
            Messages Inbox{" "}
            {unreadCount > 0 && (
              <span className="ml-2 px-2.5 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">
                {unreadCount} unread
              </span>
            )}
          </h2>
          <p className="text-xs text-muted-foreground">
            Read, search, filter, and manage contact form submissions saved in MongoDB.
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="glass rounded-2xl p-4 border border-border flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by sender name, email, subject, or message..."
            className="w-full pl-9 pr-3 py-2 bg-surface rounded-xl border border-border text-sm outline-none focus:border-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 bg-surface rounded-xl border border-border text-sm outline-none"
        >
          <option value="all">All Messages</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Message List */}
        <div className="lg:col-span-2 space-y-2.5">
          {loading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="glass rounded-2xl p-4 h-20 animate-pulse" />
            ))
          ) : messages.length === 0 ? (
            <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground border border-dashed border-border">
              No messages found.
            </div>
          ) : (
            messages.map((msg) => (
              <button
                key={msg._id}
                type="button"
                onClick={() => openMessage(msg)}
                className={`w-full text-left glass rounded-2xl p-4 border transition-all ${
                  selected?._id === msg._id
                    ? "border-primary bg-primary/5"
                    : msg.status === "unread"
                    ? "border-primary/40"
                    : "border-border hover:border-primary/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {msg.status === "unread" && (
                      <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                    )}
                    <span className="font-semibold text-sm truncate">{msg.name}</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground flex-shrink-0">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-primary truncate mt-0.5">{msg.email}</p>
                <p className="text-xs text-muted-foreground truncate mt-1">
                  {msg.subject ? `${msg.subject}: ` : ""}
                  {msg.message}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="glass rounded-2xl p-6 border border-border space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-primary/15 flex items-center justify-center">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{selected.name}</h3>
                    <a
                      href={`mailto:${selected.email}`}
                      className="text-xs text-primary hover:underline"
                    >
                      {selected.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {selected.status !== "read" ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(selected, "read")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass text-xs hover:text-primary"
                    >
                      <MailOpen className="w-3.5 h-3.5" /> Mark Read
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => changeStatus(selected, "unread")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass text-xs hover:text-primary"
                    >
                      <Mail className="w-3.5 h-3.5" /> Mark Unread
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => changeStatus(selected, "archived")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass text-xs hover:text-amber-300"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget(selected)}
                    className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20"
                    title="Delete message"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    Subject:{" "}
                    <strong className="text-foreground">
                      {selected.subject || "Portfolio Contact"}
                    </strong>
                  </span>
                  <span>{new Date(selected.createdAt).toLocaleString()}</span>
                </div>
                <div className="p-4 rounded-xl bg-surface border border-border text-sm whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </div>
              </div>

              <div className="flex justify-end">
                <a
                  href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                    selected.subject || "Portfolio Contact"
                  )}`}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-medium hover:bg-primary/90"
                >
                  Reply via Email
                </a>
              </div>
            </div>
          ) : (
            <div className="glass rounded-2xl p-12 border border-dashed border-border text-center text-sm text-muted-foreground">
              Select a message from the list to inspect sender details and content.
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
