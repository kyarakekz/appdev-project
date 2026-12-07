"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

function getToken() {
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("auth_token") ||
    localStorage.getItem("access_token")
  );
}

function getResponseMessage(body, fallback) {
  if (body?.message) return body.message;

  if (body?.errors) {
    return Object.values(body.errors).flat().join(" ");
  }

  return fallback;
}

function getRequests(body) {
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.data)) return body.data;
  if (Array.isArray(body?.data?.data)) return body.data.data;
  if (Array.isArray(body?.transactions)) return body.transactions;

  return [];
}

function getStatus(request) {
  return String(request.status || "Pending").toLowerCase();
}

function getStatusLabel(request) {
  const status = getStatus(request);

  if (status === "borrowed") return "In Progress";
  if (status === "pending") return "Pending";
  if (status === "overdue") return "Overdue";
  if (status === "returned") return "Returned";
  if (status === "rejected") return "Rejected";
  if (status === "approved") return "Approved";

  return request.status || "Unknown";
}

function getItemNames(request) {
  if (Array.isArray(request.items) && request.items.length > 0) {
    return request.items
      .map((item) => item.name || item.item_name)
      .filter(Boolean)
      .join(", ");
  }

  return request.item?.name || request.item_name || "Item details unavailable";
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString();
}

export default function AdminBorrowingPage() {
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/borrowings`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getResponseMessage(body, `Could not load requests (${response.status}).`)
        );
      }

      setRequests(getRequests(body));
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function updateRequest(request, action) {
    const id = request.id;

    if (!id) {
      setError("This borrowing request is missing its transaction ID.");
      return;
    }

    setBusyId(id);
    setError("");

    try {
      const token = getToken();

      const response = await fetch(`${API_URL}/borrowings/${id}/${action}`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const body = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          getResponseMessage(body, `Could not ${action} this request.`)
        );
      }

      await loadRequests();
    } catch (err) {
      setError(err.message || "Could not update this request.");
    } finally {
      setBusyId(null);
    }
  }

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const borrower = request.borrower || {};
      const itemNames = getItemNames(request);
      const searchableText = [
        borrower.full_name,
        borrower.email,
        borrower.contact_number,
        borrower.address,
        itemNames,
        request.id,
        request.reference,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "all" || getStatus(request) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  return (
    <main style={styles.page}>
      <div style={styles.headingRow}>
        <div>
          <p style={styles.eyebrow}>STAFF PORTAL · BULAN, SORSOGON</p>
          <h1 style={styles.title}>Borrowing requests</h1>
          <p style={styles.subtitle}>
            Review visitor requests and update their status.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          disabled={loading}
          style={styles.refreshButton}
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      <section style={styles.panel}>
        <div style={styles.filters}>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search borrower, item, email, or contact"
            aria-label="Search borrowing requests"
            style={styles.input}
          />

          <label style={styles.statusLabel}>
            <span>Status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              style={styles.select}
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="borrowed">In progress</option>
              <option value="overdue">Overdue</option>
              <option value="rejected">Rejected</option>
              <option value="returned">Returned</option>
            </select>
          </label>
        </div>

        {error && (
          <p role="alert" style={styles.error}>
            {error}
          </p>
        )}

        {loading ? (
          <p style={styles.empty}>Loading borrowing requests…</p>
        ) : filteredRequests.length === 0 ? (
          <p style={styles.empty}>
            {requests.length === 0
              ? "No borrowing requests have been submitted yet."
              : "No requests match your search or status filter."}
          </p>
        ) : (
          <div style={styles.list}>
            {filteredRequests.map((request) => {
              const borrower = request.borrower || {};
              const status = getStatus(request);
              const isPending = status === "pending";
              const canMarkReturned =
                status === "borrowed" || status === "overdue";

              return (
                <article key={request.id} style={styles.requestCard}>
                  <div style={styles.requestInfo}>
                    <div style={styles.requestTop}>
                      <h2 style={styles.borrowerName}>
                        {borrower.full_name || "Borrower name unavailable"}
                      </h2>
                      <span style={styles.badge}>{getStatusLabel(request)}</span>
                    </div>

                    <p style={styles.itemName}>{getItemNames(request)}</p>

                    <div style={styles.details}>
                      <span>Request ID: {request.id}</span>
                      <span>
                        Borrow date:{" "}
                        {formatDate(request.date_borrowed_or_visited)}
                      </span>
                      <span>Return date: {formatDate(request.return_date)}</span>
                    </div>

                    <div style={styles.borrowerDetails}>
                      {borrower.email && <span>Email: {borrower.email}</span>}
                      {borrower.contact_number && (
                        <span>Contact: {borrower.contact_number}</span>
                      )}
                      {borrower.address && (
                        <span>Address: {borrower.address}</span>
                      )}
                      {borrower.id_presented !== undefined && (
                        <span>
                          Valid ID presented:{" "}
                          {borrower.id_presented ? "Yes" : "No"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={styles.actions}>
                    {isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateRequest(request, "approve")}
                          disabled={busyId === request.id}
                          style={styles.approveButton}
                        >
                          {busyId === request.id ? "Updating…" : "Approve"}
                        </button>

                        <button
                          type="button"
                          onClick={() => updateRequest(request, "reject")}
                          disabled={busyId === request.id}
                          style={styles.rejectButton}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {canMarkReturned && (
                      <button
                        type="button"
                        onClick={() => updateRequest(request, "return")}
                        disabled={busyId === request.id}
                        style={styles.approveButton}
                      >
                        {busyId === request.id ? "Updating…" : "Mark returned"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

const styles = {
  page: {
    width: "100%",
    maxWidth: 1120,
    margin: "0 auto",
    padding: "36px 28px 56px",
    color: "#12343a",
  },
  headingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    marginBottom: 24,
  },
  eyebrow: {
    margin: "0 0 8px",
    color: "#08766e",
    fontSize: 12,
    fontWeight: 800,
    letterSpacing: "0.16em",
  },
  title: {
    margin: 0,
    fontSize: "clamp(28px, 4vw, 38px)",
    lineHeight: 1.15,
  },
  subtitle: {
    margin: "8px 0 0",
    color: "#687f83",
  },
  refreshButton: {
    border: "1px solid #d9d4c4",
    borderRadius: 12,
    background: "#fffefa",
    color: "#12343a",
    padding: "11px 17px",
    fontWeight: 700,
    cursor: "pointer",
  },
  panel: {
    border: "1px solid #e3dcc8",
    borderRadius: 20,
    background: "#fffefa",
    padding: 22,
    boxShadow: "0 12px 30px rgba(31, 55, 52, 0.06)",
  },
  filters: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 190px",
    alignItems: "end",
    gap: 16,
    marginBottom: 18,
  },
  statusLabel: {
    display: "grid",
    gap: 7,
    color: "#31545a",
    fontSize: 13,
    fontWeight: 700,
  },
  input: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 44,
    border: "1px solid #d5ded7",
    borderRadius: 11,
    padding: "0 14px",
    background: "#fff",
    color: "#12343a",
    fontSize: 14,
  },
  select: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 44,
    border: "1px solid #d5ded7",
    borderRadius: 11,
    padding: "0 12px",
    background: "#fff",
    color: "#12343a",
    fontSize: 14,
  },
  error: {
    borderRadius: 11,
    background: "#fff0ee",
    color: "#b42318",
    padding: "13px 15px",
    margin: "0 0 16px",
  },
  empty: {
    margin: 0,
    padding: "42px 12px",
    color: "#687f83",
    textAlign: "center",
  },
  list: {
    display: "grid",
    gap: 12,
  },
  requestCard: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 20,
    border: "1px solid #e8e2d3",
    borderRadius: 14,
    padding: 17,
    background: "#fff",
  },
  requestInfo: {
    minWidth: 0,
  },
  requestTop: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  borrowerName: {
    margin: 0,
    fontSize: 17,
  },
  badge: {
    borderRadius: 999,
    background: "#f4f0df",
    color: "#176c66",
    padding: "5px 10px",
    fontSize: 12,
    fontWeight: 800,
  },
  itemName: {
    margin: "7px 0",
    color: "#31545a",
    fontWeight: 650,
  },
  details: {
    display: "flex",
    flexWrap: "wrap",
    gap: "7px 18px",
    color: "#718286",
    fontSize: 13,
  },
  borrowerDetails: {
    display: "grid",
    gap: 4,
    marginTop: 10,
    color: "#526b70",
    fontSize: 13,
  },
  actions: {
    display: "flex",
    flexShrink: 0,
    flexWrap: "wrap",
    gap: 8,
  },
  approveButton: {
    border: 0,
    borderRadius: 10,
    background: "#0b6a62",
    color: "#fff",
    padding: "10px 13px",
    fontWeight: 700,
    cursor: "pointer",
  },
  rejectButton: {
    border: "1px solid #e7c9c4",
    borderRadius: 10,
    background: "#fff7f5",
    color: "#a33b32",
    padding: "10px 13px",
    fontWeight: 700,
    cursor: "pointer",
  },
};