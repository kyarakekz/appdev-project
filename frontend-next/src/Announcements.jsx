"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnnouncements() {
      try {
        const response = await fetch(`${API_URL}/announcements`, {
          headers: { Accept: "application/json" },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error("Announcements are temporarily unavailable.");
        }

        setAnnouncements(Array.isArray(result.data) ? result.data : []);
        setError("");
      } catch (loadError) {
        setError(loadError.message || "Announcements are temporarily unavailable.");
      } finally {
        setLoading(false);
      }
    }

    loadAnnouncements();
    const refreshTimer = window.setInterval(loadAnnouncements, 60000);

    return () => window.clearInterval(refreshTimer);
  }, []);

  return (
    <section
      className="home-panel"
      id="announcements"
      aria-labelledby="announcements-title"
    >
      <div className="panel-heading">
        <h2 id="announcements-title">Announcements</h2>
        <span>Updates from the MTCAO</span>
      </div>

      {loading && <p className="mt-4 text-sm text-slate-600">Loading updates…</p>}

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800" role="status">
          {error}
        </p>
      )}

      {!loading && !error && announcements.length === 0 && (
        <p className="mt-4 rounded-xl bg-stone-50 p-5 text-sm text-slate-600">
          There are no current announcements. Please check back for MTCAO updates.
        </p>
      )}

      {!loading && !error && announcements.length > 0 && (
        <div className="mt-5 grid gap-4">
          {announcements.map((announcement) => (
            <article
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
              key={announcement.id}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-slate-900">
                  {announcement.title}
                </h3>
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">
                  MTCAO Update
                </span>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                {announcement.body}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                <span>Posted {formatDate(announcement.published_at)}</span>
                <span>Expires {formatDate(announcement.expires_on)}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}