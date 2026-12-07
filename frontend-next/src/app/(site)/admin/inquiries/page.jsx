"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

function getToken() {
  if (typeof window === "undefined") return "";

  return (
    localStorage.getItem("auth_token") ||
    localStorage.getItem("token") ||
    localStorage.getItem("access_token") ||
    ""
  );
}

function getInquiryList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.inquiries)) return payload.inquiries;
  return [];
}

async function apiRequest(path, options = {}) {
  const token = getToken();

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validationMessage = payload?.errors
      ? Object.values(payload.errors).flat().join(" ")
      : "";

    throw new Error(
      validationMessage ||
        payload?.message ||
        `Request failed with status ${response.status}.`
    );
  }

  return payload;
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState([]);
  const [archivedInquiries, setArchivedInquiries] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadInquiries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [activeResult, archivedResult] = await Promise.all([
        apiRequest("/admin/inquiries"),
        apiRequest("/admin/inquiries/archived"),
      ]);

      setInquiries(getInquiryList(activeResult));
      setArchivedInquiries(getInquiryList(archivedResult));
    } catch (requestError) {
      setError(requestError.message || "Could not load inquiries.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInquiries();
  }, [loadInquiries]);

  async function updateStatus(inquiry, status) {
    setWorkingId(inquiry.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/inquiries/${inquiry.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setNotice(`Inquiry marked as ${status}.`);
      await loadInquiries();
    } catch (requestError) {
      setError(requestError.message || "Could not update the inquiry.");
    } finally {
      setWorkingId(null);
    }
  }

  async function archiveInquiry(inquiry) {
    setWorkingId(inquiry.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/inquiries/${inquiry.id}/archive`, {
        method: "PATCH",
      });

      setNotice("Inquiry archived.");
      await loadInquiries();
    } catch (requestError) {
      setError(requestError.message || "Could not archive the inquiry.");
    } finally {
      setWorkingId(null);
    }
  }

  async function restoreInquiry(inquiry) {
    setWorkingId(inquiry.id);
    setError("");
    setNotice("");

    try {
      await apiRequest(`/admin/inquiries/${inquiry.id}/restore`, {
        method: "PATCH",
      });

      setNotice("Inquiry restored.");
      await loadInquiries();
    } catch (requestError) {
      setError(requestError.message || "Could not restore the inquiry.");
    } finally {
      setWorkingId(null);
    }
  }

  const visibleInquiries = showArchived ? archivedInquiries : inquiries;

  return (
    <main style={styles.page}>
      <section style={styles.heading}>
        <div>
          <p style={styles.eyebrow}>STAFF PORTAL · BULAN, SORSOGON</p>
          <h1 style={styles.title}>Visitor inquiries</h1>
          <p style={styles.subtitle}>
            Read and manage messages sent through the public contact page.
          </p>
        </div>

        <div style={styles.headingActions}>
          <button
            type="button"
            onClick={loadInquiries}
            disabled={loading}
            style={styles.secondaryButton}
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => setShowArchived((current) => !current)}
            style={styles.secondaryButton}
          >
            {showArchived ? "Show inbox" : "Show archived"}
          </button>
        </div>
      </section>

      {error && <p role="alert" style={styles.error}>{error}</p>}
      {notice && <p role="status" style={styles.success}>{notice}</p>}

      <section style={styles.panel}>
        <div style={styles.panelHeading}>
          <div>
            <p style={styles.eyebrow}>MESSAGE CENTER</p>
            <h2 style={styles.panelTitle}>
              {showArchived ? "Archived inquiries" : "Inbox"}
            </h2>
          </div>
          <span style={styles.count}>
            {visibleInquiries.length}{" "}
            {visibleInquiries.length === 1 ? "message" : "messages"}
          </span>
        </div>

        {loading ? (
          <p style={styles.empty}>Loading inquiries…</p>
        ) : visibleInquiries.length === 0 ? (
          <div style={styles.emptyState}>
            <span style={styles.emptyIcon}>✉</span>
            <h3 style={styles.emptyTitle}>
              {showArchived ? "No archived inquiries" : "Your inbox is empty"}
            </h3>
            <p style={styles.empty}>
              Messages submitted through the public contact page will appear
              here.
            </p>
          </div>
        ) : (
          <div style={styles.list}>
            {visibleInquiries.map((inquiry) => (
              <article key={inquiry.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div>
                    <h3 style={styles.subject}>
                      {inquiry.subject || "No subject"}
                    </h3>
                    <p style={styles.sender}>
                      {inquiry.name || "Name not provided"}
                      {inquiry.email ? (
                        <>
                          {" · "}
                          <a
                            href={`mailto:${inquiry.email}`}
                            style={styles.email}
                          >
                            {inquiry.email}
                          </a>
                        </>
                      ) : null}
                    </p>
                  </div>

                  <span style={styles.badge(inquiry.status)}>
                    {inquiry.status || "New"}
                  </span>
                </div>

                <p style={styles.message}>
                  {inquiry.message || "No message provided."}
                </p>

                <div style={styles.cardBottom}>
                  <time style={styles.date}>
                    {inquiry.created_at
                      ? new Date(inquiry.created_at).toLocaleString()
                      : ""}
                  </time>

                  <div style={styles.cardActions}>
                    {showArchived ? (
                      <button
                        type="button"
                        onClick={() => restoreInquiry(inquiry)}
                        disabled={workingId === inquiry.id}
                        style={styles.primaryButton}
                      >
                        {workingId === inquiry.id ? "Working…" : "Restore"}
                      </button>
                    ) : (
                      <>
                        <label style={styles.statusControl}>
                          <span style={styles.statusLabel}>Status</span>
                          <select
                            value={inquiry.status || "New"}
                            onChange={(event) =>
                              updateStatus(inquiry, event.target.value)
                            }
                            disabled={workingId === inquiry.id}
                            style={styles.select}
                          >
                            <option value="New">New</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                          </select>
                        </label>

                        <button
                          type="button"
                          onClick={() => archiveInquiry(inquiry)}
                          disabled={workingId === inquiry.id}
                          style={styles.secondaryButton}
                        >
                          {workingId === inquiry.id ? "Working…" : "Archive"}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

const styles = {
  page: {
    width: "min(100% - 48px, 1120px)",
    margin: "0 auto",
    padding: "36px 0 64px",
    color: "#123b46",
  },
  heading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 24,
    marginBottom: 28,
  },
  headingActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#08736d",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: "0.16em",
  },
  title: {
    margin: 0,
    fontSize: "clamp(30px, 4vw, 42px)",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#71858b",
    fontSize: 15,
  },
  panel: {
    padding: 24,
    border: "1px solid #e4dcc8",
    borderRadius: 22,
    background: "#fffefa",
    boxShadow: "0 14px 36px rgba(30, 58, 54, 0.06)",
  },
  panelHeading: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingBottom: 20,
    borderBottom: "1px solid #eee8d9",
  },
  panelTitle: {
    margin: 0,
    fontSize: 23,
    fontWeight: 600,
  },
  count: {
    padding: "8px 12px",
    borderRadius: 999,
    background: "#eaf3ef",
    color: "#08736d",
    fontSize: 13,
    fontWeight: 700,
  },
  list: {
    display: "grid",
    gap: 14,
    paddingTop: 18,
  },
  card: {
    padding: 20,
    border: "1px solid #e8e0ce",
    borderRadius: 16,
    background: "#fff",
  },
  cardTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  subject: {
    margin: 0,
    fontSize: 18,
    fontWeight: 700,
  },
  sender: {
    margin: "6px 0 0",
    color: "#71858b",
    fontSize: 14,
  },
  email: {
    color: "#08736d",
    textDecoration: "none",
  },
  badge: (status) => ({
    flexShrink: 0,
    padding: "7px 11px",
    borderRadius: 999,
    background: status === "Resolved" ? "#e8f5ed" : "#f5f0df",
    color: status === "Resolved" ? "#26744a" : "#7d6825",
    fontSize: 12,
    fontWeight: 700,
  }),
  message: {
    margin: "18px 0",
    color: "#304c54",
    fontSize: 15,
    lineHeight: 1.7,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
  },
  cardBottom: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    paddingTop: 14,
    borderTop: "1px solid #f0ecdf",
  },
  date: {
    color: "#839399",
    fontSize: 12,
  },
  cardActions: {
    display: "flex",
    alignItems: "flex-end",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 10,
  },
  statusControl: {
    display: "grid",
    gap: 5,
  },
  statusLabel: {
    color: "#71858b",
    fontSize: 11,
    fontWeight: 700,
  },
  select: {
    minHeight: 38,
    padding: "0 30px 0 11px",
    border: "1px solid #d8dfd8",
    borderRadius: 9,
    background: "#fff",
    color: "#123b46",
    font: "inherit",
  },
  primaryButton: {
    minHeight: 40,
    padding: "0 15px",
    border: 0,
    borderRadius: 10,
    background: "#096b65",
    color: "#fff",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    minHeight: 40,
    padding: "0 15px",
    border: "1px solid #ddd6c5",
    borderRadius: 10,
    background: "#fffefa",
    color: "#164650",
    fontWeight: 700,
    cursor: "pointer",
  },
  emptyState: {
    display: "grid",
    justifyItems: "center",
    padding: "58px 20px",
    textAlign: "center",
  },
  emptyIcon: {
    display: "grid",
    width: 48,
    height: 48,
    placeItems: "center",
    marginBottom: 12,
    borderRadius: 16,
    background: "#eaf3ef",
    color: "#08736d",
    fontSize: 24,
  },
  emptyTitle: {
    margin: 0,
    fontSize: 18,
  },
  empty: {
    margin: "10px 0 0",
    color: "#71858b",
    fontSize: 14,
    lineHeight: 1.6,
  },
  error: {
    margin: "0 0 16px",
    padding: 14,
    borderRadius: 12,
    background: "#fff0ef",
    color: "#a52821",
  },
  success: {
    margin: "0 0 16px",
    padding: 14,
    borderRadius: 12,
    background: "#edf9f1",
    color: "#26744a",
  },
};