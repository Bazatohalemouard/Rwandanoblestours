import { useEffect, useState } from "react";
import { Check, Mail, Phone, Trash2 } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { Select } from "../components/FormControls";
import { Loader } from "../components/Loader";
import { Pagination } from "../components/Pagination";
import { StatusBadge } from "../components/StatusBadge";
import { api, apiError } from "../api";
import { formatDateTime } from "../utils/format";

export default function MessagesPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 1 });
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/api/admin/messages", {
        params: { page, limit: 10, isRead: filter || undefined },
      });
      setItems(data.items);
      setMeta({ total: data.total, page: data.page, pages: data.pages });
    } catch (requestError) {
      setError(apiError(requestError, "Could not load messages"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filter]);

  const toggleRead = async (message) => {
    setError("");
    try {
      const { data } = await api.patch(`/api/admin/messages/${message.id}`, {
        isRead: !message.isRead,
      });
      setItems((current) => current.map((item) => (item.id === data.id ? data : item)));
    } catch (requestError) {
      setError(apiError(requestError, "Could not update message"));
    }
  };

  const remove = async (message) => {
    if (!window.confirm(`Delete message from ${message.name}?`)) return;
    setError("");
    try {
      await api.delete(`/api/admin/messages/${message.id}`);
      if (items.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        load();
      }
    } catch (requestError) {
      setError(apiError(requestError, "Could not delete message"));
    }
  };

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Enquiries sent from the public contact form."
        action={
          <Select
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="">All messages</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </Select>
        }
      />

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="mt-4 overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
        {loading ? (
          <Loader label="Loading messages…" />
        ) : items.length === 0 ? (
          <p className="px-5 py-12 text-center text-sm text-muted">No messages found.</p>
        ) : (
          <>
            <div className="divide-y divide-sand">
              {items.map((message) => {
                const isOpen = expanded === message.id;
                return (
                  <article key={message.id} className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                            message.isRead ? "bg-sand" : "bg-gold"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-brand">
                            {message.name}
                            {!message.isRead ? (
                              <span className="ml-2 align-middle text-[10px] font-bold uppercase tracking-wide text-gold">
                                New
                              </span>
                            ) : null}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                            <a href={`mailto:${message.email}`} className="inline-flex items-center gap-1 hover:text-gold">
                              <Mail size={12} /> {message.email}
                            </a>
                            {message.phone ? (
                              <a href={`tel:${message.phone}`} className="inline-flex items-center gap-1 hover:text-gold">
                                <Phone size={12} /> {message.phone}
                              </a>
                            ) : null}
                            <span>{formatDateTime(message.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={message.isRead ? "inactive" : "PENDING"}>
                        {message.isRead ? "Read" : "Unread"}
                      </StatusBadge>
                    </div>

                    <p
                      className={`mt-3 whitespace-pre-wrap text-sm leading-relaxed text-charcoal ${
                        isOpen ? "" : "line-clamp-3"
                      }`}
                    >
                      {message.message}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : message.id)}
                        className="text-xs font-semibold text-gold hover:underline"
                      >
                        {isOpen ? "Show less" : "Read full message"}
                      </button>
                      <span className="text-sand">|</span>
                      <Button variant="ghost" size="sm" onClick={() => toggleRead(message)}>
                        <Check size={13} /> {message.isRead ? "Mark unread" : "Mark read"}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => remove(message)}>
                        <Trash2 size={13} /> Delete
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination page={meta.page} pages={meta.pages} total={meta.total} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
