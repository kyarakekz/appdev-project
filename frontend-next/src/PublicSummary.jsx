"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function PublicSummary() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadSummary() {
      try {
        const response = await fetch(`${API_URL}/public-summary`, {
          headers: { Accept: "application/json" },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error("Could not load the home page summary.");
        }

        setSummary(result.data);
      } catch {
        setError("Summary is temporarily unavailable.");
      }
    }

    loadSummary();
  }, []);

  return (
    <section className="home-panel public-summary-panel" aria-labelledby="summary-title">
      <div className="panel-heading">
        <h2 id="summary-title">Bulan today</h2>
        <span>Community activity at a glance</span>
      </div>

      {error ? (
        <p role="status">{error}</p>
      ) : (
        <div className="report-summary">
          <article className="summary-card">
            <span>Visitor arrivals today</span>
            <strong>{summary?.visits_today ?? "…"}</strong>
          </article>

          <article className="summary-card">
            <span>Items currently borrowed</span>
            <strong>{summary?.active_borrowings ?? "…"}</strong>
          </article>
        </div>
      )}
    </section>
  );
}