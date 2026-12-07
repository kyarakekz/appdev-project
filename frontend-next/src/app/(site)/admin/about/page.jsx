"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

export default function AdminAboutPage() {
  const [token, setToken] = useState("");
  const [title, setTitle] = useState("About Us");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const savedToken =
      localStorage.getItem("auth_token") ||
      localStorage.getItem("token") ||
      localStorage.getItem("access_token");

    if (!savedToken) {
      setError("Sign in with an admin account to edit this page.");
      setLoading(false);
      return;
    }

    setToken(savedToken);
    loadAbout(savedToken);
  }, []);

  async function loadAbout(activeToken) {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/about`, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not load About Us content.");
      }

      setTitle(result.data?.title || "About Us");
      setContent(result.data?.content || "");
    } catch (err) {
      setError(err.message || "Could not connect to Laravel.");
    } finally {
      setLoading(false);
    }
  }

  async function saveAbout(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/admin/about`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, content }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : result.message;

        throw new Error(validationMessage || "Could not save the page.");
      }

      setTitle(result.data?.title || title);
      setContent(result.data?.content || content);
      setMessage(result.message || "About Us page updated.");
    } catch (err) {
      setError(err.message || "Could not save the page.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto my-8 w-full max-w-4xl px-5 pb-12">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-teal-700">
            MTCAO STAFF
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Edit About Us
          </h1>
          <p className="mt-2 text-slate-600">
            Update the information visitors see on the public About Us page.
          </p>
        </div>

        <Link
          className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-semibold text-teal-900"
          href="/admin"
        >
          Back to admin page
        </Link>
      </header>

      <section className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        {loading ? (
          <p className="text-slate-600">Loading About Us content…</p>
        ) : (
          <form className="grid gap-5" onSubmit={saveAbout}>
            <label className="grid gap-2 font-semibold text-slate-800">
              Page title
              <input
                className="min-h-12 rounded-xl border border-slate-300 px-4 font-normal"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={160}
                required
              />
            </label>

            <label className="grid gap-2 font-semibold text-slate-800">
              About Us information
              <textarea
                className="min-h-64 rounded-xl border border-slate-300 p-4 font-normal leading-7"
                value={content}
                onChange={(event) => setContent(event.target.value)}
                maxLength={20000}
                required
              />
            </label>

            {error && (
              <p
                className="rounded-xl bg-red-50 p-4 text-red-800"
                role="alert"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                className="rounded-xl bg-green-50 p-4 text-green-800"
                role="status"
              >
                {message}
              </p>
            )}

            <button
              className="min-h-12 w-fit rounded-xl bg-teal-800 px-5 font-bold text-white disabled:opacity-60"
              type="submit"
              disabled={saving || !token}
            >
              {saving ? "Saving…" : "Save About Us"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}