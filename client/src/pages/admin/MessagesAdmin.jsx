import { createElement, useEffect, useMemo, useState } from "react";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-hot-toast";
import { Mail, Search, Inbox, CircleCheck, Clock3 } from "lucide-react";

export default function MessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstance.get("/admin/contact-messages");
      setMessages(Array.isArray(data) ? data : []);
    } catch {
      toast.error("Failed to load contact messages");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const markAsRead = async (id) => {
    try {
      await axiosInstance.patch(`/admin/contact-messages/${id}/read`);
      setMessages((prev) => prev.map((m) => (m._id === id ? { ...m, isRead: true } : m)));
      toast.success("Message marked as read");
    } catch {
      toast.error("Failed to update message");
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const readCount = messages.length - unreadCount;

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();

    return messages.filter((msg) => {
      const matchesSearch =
        !q ||
        msg.subject?.toLowerCase().includes(q) ||
        msg.name?.toLowerCase().includes(q) ||
        msg.email?.toLowerCase().includes(q) ||
        msg.message?.toLowerCase().includes(q);

      const matchesFilter =
        filter === "all" || (filter === "unread" ? !msg.isRead : msg.isRead);

      return matchesSearch && matchesFilter;
    });
  }, [messages, search, filter]);

  return (
    <div className="min-h-screen bg-[#f6f5f3]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .msg-admin, .msg-admin * { font-family: 'Plus Jakarta Sans', sans-serif; }
      `}</style>

      <div className="msg-admin max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="rounded-3xl bg-gradient-to-r from-blue-700 via-blue-600 to-teal-600 p-6 md:p-8 text-white shadow-[0_18px_50px_rgba(15,23,42,0.25)]">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-white/80 mb-2">Admin inbox</p>
              <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Messages Center</h1>
              <p className="text-sm text-white/85 mt-2">Review, search, and process all contact requests quickly.</p>
            </div>
            <div className="grid grid-cols-3 gap-3 min-w-[280px]">
              <StatChip icon={Mail} label="Total" value={messages.length} />
              <StatChip icon={Clock3} label="Unread" value={unreadCount} />
              <StatChip icon={CircleCheck} label="Read" value={readCount} />
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
          <div className="flex flex-col md:flex-row gap-3 md:items-center">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by subject, sender, email, or message..."
                className="w-full h-11 rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm font-medium text-slate-700 outline-none focus:border-blue-400 focus:bg-white"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-11 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="all">All messages</option>
              <option value="unread">Unread only</option>
              <option value="read">Read only</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-slate-500 shadow-sm">
              Loading messages...
            </div>
          ) : filteredMessages.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Inbox className="text-slate-500" size={24} />
              </div>
              <p className="text-base font-bold text-slate-800">No messages found</p>
              <p className="mt-1 text-sm text-slate-500">Try changing the search text or status filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredMessages.map((msg) => (
                <article
                  key={msg._id}
                  className={`rounded-2xl border p-5 shadow-sm transition-all hover:shadow-md ${
                    msg.isRead
                      ? "border-slate-200 bg-white"
                      : "border-blue-200 bg-gradient-to-r from-blue-50/60 via-white to-teal-50/50"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            msg.isRead ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {msg.isRead ? "Read" : "Unread"}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-slate-900 tracking-tight mb-1 break-words">
                        {msg.subject}
                      </h2>
                      <p className="text-sm text-slate-600 font-medium break-words">
                        {msg.name} <span className="text-slate-400">({msg.email})</span>
                      </p>
                    </div>

                    {!msg.isRead && (
                      <button
                        onClick={() => markAsRead(msg._id)}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-bold text-white hover:bg-slate-700"
                      >
                        Mark as read
                      </button>
                    )}
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-100 bg-white/90 p-4">
                    <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                      {msg.message}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatChip({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm border border-white/20">
      <div className="flex items-center gap-2">
        {createElement(Icon, { size: 14, className: "text-white/90" })}
        <span className="text-[10px] uppercase tracking-wider text-white/80">{label}</span>
      </div>
      <p className="text-xl font-extrabold leading-none mt-1">{value}</p>
    </div>
  );
}
