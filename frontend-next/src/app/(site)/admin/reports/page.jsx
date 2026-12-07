"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const reportOptions = [
 { label: "Borrowing", key: "borrowing", endpoint: "/reports/borrowings" },
  { label: "History", key: "history", endpoint: "/reports/history" },
  { label: "Overdue", key: "overdue", endpoint: "/reports/overdue" },
  {
    label: "Repeat tourists",
    key: "repeat-tourists",
    endpoint: "/reports/repeat-tourists",
  },
];

const summaryCards = [
  { label: "Active items", keys: ["active_items", "items_count"] },
  { label: "Tourist spots", keys: ["tourist_spots", "spots_count"] },
  {
    label: "Pending borrowings",
    keys: ["pending_borrowings", "pending_requests"],
  },
  {
    label: "Overdue borrowings",
    keys: ["overdue_borrowings", "overdue_count"],
  },
  { label: "Visits today", keys: ["visits_today", "tourist_visits_today"] },
];

function unwrapData(result) {
  return result?.data ?? result;
}

function extractRows(result) {
  const data = unwrapData(result);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;

  for (const key of ["records", "borrowings", "visits", "tourists", "results"]) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
}

function displayValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (typeof value === "object") {
    return (
      value.name ||
      value.title ||
      value.item_name ||
      value.reference ||
      JSON.stringify(value)
    );
  }

  return String(value);
}

function formatHeader(key) {
  return key
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function AdminReportsPage() {
  const [activeReport, setActiveReport] = useState(reportOptions[0]);
  const [summary, setSummary] = useState(null);
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  const [reportError, setReportError] = useState("");

  const loadSummary = useCallback(async () => {
    setSummaryError("");

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("Sign in to load report summaries.");

      const response = await fetch(`${API_URL}/dashboard`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Could not load summary figures.");
      }

      setSummary(unwrapData(result));
    } catch (error) {
      setSummaryError(error.message || "Could not load summary figures.");
    }
  }, []);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setReportError("");

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("Sign in with an admin account to view reports.");

      const response = await fetch(`${API_URL}${activeReport.endpoint}`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.message || "Could not load this report.");
      }

      setRows(extractRows(result));
    } catch (error) {
      setRows([]);
      setReportError(error.message || "Could not load this report.");
    } finally {
      setLoading(false);
    }
  }, [activeReport]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const columns = useMemo(() => {
    if (!rows.length) return [];

    return Object.keys(rows[0])
      .filter((key) => {
        const value = rows[0][key];
        return (
          value === null ||
          value === undefined ||
          ["string", "number", "boolean"].includes(typeof value) ||
          (typeof value === "object" &&
            ["name", "title", "item_name", "reference"].some(
              (nestedKey) => value?.[nestedKey]
            ))
        );
      })
      .slice(0, 7);
  }, [rows]);

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();

    return rows.filter((row) => {
      const text = Object.values(row)
        .map(displayValue)
        .join(" ")
        .toLowerCase();

      if (query && !text.includes(query)) return false;

      const dateValue =
        row.date ||
        row.visit_date ||
        row.borrow_date ||
        row.created_at ||
        row.transaction_date;

      if (dateValue && fromDate) {
        const rowDate = String(dateValue).slice(0, 10);
        if (rowDate < fromDate) return false;
      }

      if (dateValue && toDate) {
        const rowDate = String(dateValue).slice(0, 10);
        if (rowDate > toDate) return false;
      }

      return true;
    });
  }, [rows, search, fromDate, toDate]);

  function exportCsv() {
    if (!filteredRows.length) return;

    const headers = columns;
    const lines = [
      headers.map(formatHeader),
      ...filteredRows.map((row) =>
        headers.map((key) => displayValue(row[key]))
      ),
    ];

    const csv = lines
      .map((line) =>
        line
          .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `mtcao-${activeReport.key}-report.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="reportsPage">
      <header className="pageHeader">
        <div>
          <p className="eyebrow">STAFF PORTAL · BULAN, SORSOGON</p>
          <h1>Records &amp; reports</h1>
          <p className="subtitle">
            Review visitor activity and facility borrowing records.
          </p>
        </div>

        <button
          className="refreshButton"
          onClick={() => {
            loadSummary();
            loadReport();
          }}
          type="button"
          disabled={loading}
        >
          {loading ? "Loading…" : "Refresh reports"}
        </button>
      </header>

      <section className="summarySection" aria-labelledby="summary-title">
        <div className="sectionHeading">
          <div>
            <p className="eyebrow">PORTAL OVERVIEW</p>
            <h2 id="summary-title">At a glance</h2>
          </div>
          <span className="liveLabel">Live figures</span>
        </div>

        {summaryError && (
          <p className="message errorMessage" role="status">
            {summaryError}
          </p>
        )}

        <div className="summaryGrid">
          {summaryCards.map((card) => {
            const value = card.keys.find(
              (key) => summary?.[key] !== undefined && summary?.[key] !== null
            );

            return (
              <article className="summaryCard" key={card.label}>
                <span>{card.label}</span>
                <strong>{value ? summary[value] : "—"}</strong>
              </article>
            );
          })}
        </div>
      </section>

      <section className="reportPanel" aria-labelledby="report-title">
        <div className="sectionHeading reportHeading">
          <div>
            <p className="eyebrow">REPORTS</p>
            <h2 id="report-title">{activeReport.label} records</h2>
          </div>
          <button
            className="exportButton"
            type="button"
            onClick={exportCsv}
            disabled={!filteredRows.length}
          >
            Export CSV
          </button>
        </div>

        <div className="reportTabs" aria-label="Choose report">
          {reportOptions.map((option) => (
            <button
              className={
                activeReport.key === option.key ? "tab activeTab" : "tab"
              }
              key={option.key}
              onClick={() => setActiveReport(option)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="filters">
          <label>
            Search
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search records"
            />
          </label>
          <label>
            From
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </label>
          <label>
            To
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
            />
          </label>
        </div>

        {reportError && (
          <p className="message errorMessage" role="alert">
            {reportError}
          </p>
        )}

        {loading ? (
          <div className="emptyState">Loading report…</div>
        ) : filteredRows.length === 0 ? (
          <div className="emptyState">
            {reportError
              ? "This report could not be loaded."
              : "No records match the selected filters."}
          </div>
        ) : (
          <div className="tableWrap">
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column}>{formatHeader(column)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row, index) => (
                  <tr key={row.id || row.reference || row.reference_no || index}>
                    {columns.map((column) => (
                      <td key={column}>{displayValue(row[column])}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <style jsx>{`
        .reportsPage {
          width: min(100% - 40px, 1120px);
          margin: 0 auto;
          padding: 34px 0 48px;
          color: #17383d;
        }

        .pageHeader,
        .sectionHeading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .pageHeader {
          margin-bottom: 24px;
        }

        .eyebrow {
          margin: 0 0 8px;
          color: #17736d;
          font-size: 0.72rem;
          font-weight: 800;
          letter-spacing: 0.15em;
        }

        h1 {
          margin: 0;
          font-size: clamp(1.8rem, 4vw, 2.35rem);
          line-height: 1.15;
        }

        .subtitle {
          margin: 9px 0 0;
          color: #718386;
          line-height: 1.55;
        }

        .summarySection,
        .reportPanel {
          margin-bottom: 22px;
          padding: 23px;
          border: 1px solid #e5dfce;
          border-radius: 20px;
          background: #fffefa;
          box-shadow: 0 10px 26px rgb(40 58 49 / 4%);
        }

        .sectionHeading {
          margin-bottom: 18px;
        }

        .sectionHeading .eyebrow {
          margin-bottom: 6px;
        }

        .sectionHeading h2 {
          margin: 0;
          font-size: 1.35rem;
        }

        .liveLabel {
          color: #718386;
          font-size: 0.82rem;
        }

        .summaryGrid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 11px;
        }

        .summaryCard {
          min-height: 105px;
          padding: 15px;
          border: 1px solid #e8e1cf;
          border-radius: 14px;
          background: #f8f4e6;
        }

        .summaryCard span {
          display: block;
          color: #718386;
          font-size: 0.76rem;
          line-height: 1.4;
        }

        .summaryCard strong {
          display: block;
          margin-top: 12px;
          color: #12343a;
          font-size: 1.6rem;
        }

        .refreshButton,
        .exportButton {
          min-height: 40px;
          padding: 0 14px;
          border: 1px solid #d8dfd7;
          border-radius: 10px;
          background: #fffefa;
          color: #155f5a;
          cursor: pointer;
          font: inherit;
          font-size: 0.83rem;
          font-weight: 700;
        }

        .exportButton {
          border-color: transparent;
          background: #0b625d;
          color: white;
        }

        button:disabled {
          cursor: not-allowed;
          opacity: 0.55;
        }

        .reportTabs {
          display: flex;
          gap: 7px;
          overflow-x: auto;
          margin-bottom: 17px;
          padding-bottom: 4px;
        }

        .tab {
          min-height: 37px;
          flex: 0 0 auto;
          padding: 0 13px;
          border: 0;
          border-radius: 9px;
          background: #f4f1e6;
          color: #536d70;
          cursor: pointer;
          font: inherit;
          font-size: 0.82rem;
          font-weight: 700;
        }

        .activeTab {
          background: #e5f1ed;
          color: #075d58;
        }

        .filters {
          display: grid;
          grid-template-columns: minmax(200px, 1fr) repeat(2, minmax(140px, 190px));
          gap: 12px;
          margin-bottom: 16px;
        }

        .filters label {
          display: grid;
          gap: 6px;
          color: #536d70;
          font-size: 0.78rem;
          font-weight: 700;
        }

        .filters input {
          width: 100%;
          min-height: 41px;
          padding: 0 11px;
          border: 1px solid #d8dfd7;
          border-radius: 9px;
          background: white;
          color: #17383d;
          font: inherit;
        }

        .message {
          padding: 11px 13px;
          border-radius: 9px;
          font-size: 0.88rem;
        }

        .errorMessage {
          background: #fff0ee;
          color: #a32d24;
        }

        .emptyState {
          display: grid;
          min-height: 140px;
          place-items: center;
          color: #718386;
          text-align: center;
        }

        .tableWrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.83rem;
          text-align: left;
        }

        th {
          padding: 11px;
          background: #176f69;
          color: white;
          font-size: 0.75rem;
          white-space: nowrap;
        }

        td {
          padding: 12px 11px;
          border-bottom: 1px solid #ece6d7;
          color: #405a5e;
          vertical-align: top;
        }

        @media (max-width: 850px) {
          .summaryGrid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 620px) {
          .reportsPage {
            width: min(100% - 24px, 1120px);
            padding: 24px 0 36px;
          }

          .pageHeader,
          .reportHeading {
            align-items: flex-start;
            flex-direction: column;
          }

          .summarySection,
          .reportPanel {
            padding: 18px 15px;
          }

          .summaryGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .filters {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </main>
  );
}