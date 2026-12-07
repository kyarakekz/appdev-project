"use client";

import { useEffect, useMemo, useState } from 'react';

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

function formatDate(value) {
  if (!value) return '—';

  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString('en-PH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
}

function getRecordType(record) {
  return record.tourist_id || record.tourist
    ? 'Tourist visit'
    : 'Borrowing';
}

function getPersonName(record) {
  return (
    record.tourist?.full_name ||
    record.borrower?.full_name ||
    record.full_name ||
    'Unknown'
  );
}

function getReference(record) {
  const prefix = getRecordType(record) === 'Tourist visit' ? 'TR' : 'BR';
  return `${prefix}-${String(record.id).padStart(5, '0')}`;
}

function escapeCsv(value) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [recordType, setRecordType] = useState('All types');
  const [status, setStatus] = useState('All statuses');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    async function loadReports() {
      const token = localStorage.getItem('auth_token');

      if (!token) {
        setError('Sign in to view records and reports.');
        setLoading(false);
        return;
      }

      try {
        const headers = {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        };

        const [dashboardResponse, historyResponse] = await Promise.all([
          fetch(`${API_URL}/dashboard`, { headers }),
          fetch(`${API_URL}/reports/history`, { headers }),
        ]);

        const dashboardResult = await dashboardResponse.json();
        const historyResult = await historyResponse.json();

        if (dashboardResponse.status === 401 || historyResponse.status === 401) {
          throw new Error('Your sign-in session is invalid or expired. Sign in again.');
        }

        if (dashboardResponse.status === 403 || historyResponse.status === 403) {
          throw new Error('Your account does not have permission to view these reports.');
        }

        if (!dashboardResponse.ok) {
          throw new Error(dashboardResult.message || 'Could not load dashboard data.');
        }

        if (!historyResponse.ok) {
          throw new Error(historyResult.message || 'Could not load transaction history.');
        }

        setSummary(dashboardResult.data || {});
        setRecords(Array.isArray(historyResult.data) ? historyResult.data : []);
      } catch (err) {
        setError(err.message || 'Could not connect to the reports API.');
      } finally {
        setLoading(false);
      }
    }

    loadReports();
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const type = getRecordType(record);
      const dateValue =
        record.date_borrowed_or_visited || record.created_at || '';
      const dateOnly = dateValue.slice(0, 10);
      const recordStatus = record.status || 'Unknown';

      const matchesSearch =
        getPersonName(record).toLowerCase().includes(search.toLowerCase()) ||
        getReference(record).toLowerCase().includes(search.toLowerCase());

      const matchesType = recordType === 'All types' || type === recordType;
      const matchesStatus = status === 'All statuses' || recordStatus === status;
      const matchesStart = !startDate || dateOnly >= startDate;
      const matchesEnd = !endDate || dateOnly <= endDate;

      return (
        matchesSearch &&
        matchesType &&
        matchesStatus &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [records, search, recordType, status, startDate, endDate]);

  function exportCsv() {
    const rows = [
      ['Reference', 'Visitor / Borrower', 'Record type', 'Date', 'Status'],
      ...filteredRecords.map((record) => [
        getReference(record),
        getPersonName(record),
        getRecordType(record),
        formatDate(record.date_borrowed_or_visited || record.created_at),
        record.status || 'Unknown',
      ]),
    ];

    const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
    const file = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'mtcao-records-report.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <section className="reports-page">
      <header className="reports-heading">
        <p>BULAN · SORSOGON</p>
        <h1>Records &amp; Reports</h1>
        <span>Review visitor activity and facility borrowing records.</span>
      </header>

      <section className="report-summary" aria-label="Summary">
        <article className="summary-card">
          <span>Active items</span>
          <strong>{summary?.active_items ?? '—'}</strong>
        </article>
        <article className="summary-card">
          <span>Tourist spots</span>
          <strong>{summary?.active_tourist_spots ?? '—'}</strong>
        </article>
        <article className="summary-card">
          <span>Pending borrowings</span>
          <strong>{summary?.pending_borrowings ?? '—'}</strong>
        </article>
        <article className="summary-card">
          <span>Overdue borrowings</span>
          <strong>{summary?.overdue_borrowings ?? '—'}</strong>
        </article>
        <article className="summary-card">
          <span>Visits today</span>
          <strong>{summary?.visits_today ?? '—'}</strong>
        </article>
      </section>

      <section className="records-panel">
        <div className="records-toolbar">
          <label>
            From
            <input
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>

          <label>
            Record type
            <select
              value={recordType}
              onChange={(event) => setRecordType(event.target.value)}
            >
              <option>All types</option>
              <option>Tourist visit</option>
              <option>Borrowing</option>
            </select>
          </label>

          <label className="records-search">
            Search
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Name or reference"
            />
          </label>

          <label>
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option>All statuses</option>
              {[...new Set(records.map((record) => record.status).filter(Boolean))]
                .sort()
                .map((recordStatus) => (
                  <option key={recordStatus}>{recordStatus}</option>
                ))}
            </select>
          </label>

          <button
            className="export-report-button"
            type="button"
            onClick={exportCsv}
            disabled={filteredRecords.length === 0}
          >
            Export CSV
          </button>
        </div>

        {loading && <p className="reports-message">Loading reports…</p>}
        {error && <p className="reports-error">{error}</p>}

        {!loading && !error && (
          <div className="records-table-wrap">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Visitor / Borrower</th>
                  <th>Record type</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{getReference(record)}</td>
                    <td>{getPersonName(record)}</td>
                    <td>{getRecordType(record)}</td>
                    <td>
                      {formatDate(
                        record.date_borrowed_or_visited || record.created_at
                      )}
                    </td>
                    <td>
                      <span className="record-status">
                        {record.status || 'Unknown'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredRecords.length === 0 && (
              <p className="reports-message">No records match these filters.</p>
            )}
          </div>
        )}
      </section>
    </section>
  );
}
