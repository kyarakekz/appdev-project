"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

function getAnnouncementList(result) {
  const data = result?.data ?? result;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.announcements)) return data.announcements;

  return [];
}

function getAnnouncementId(item) {
  return item.id || item.announcement_id;
}

export default function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({
    title: "",
    message: "",
    expires_at: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingId, setWorkingId] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAnnouncements = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        throw new Error("Sign in with an admin account to manage announcements.");
      }

      const endpoint = showArchived
        ? `${API_URL}/admin/announcements/archived`
        : `${API_URL}/admin/announcements`;

      const response = await fetch(endpoint, {
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Could not load announcements.");
      }

      setAnnouncements(getAnnouncementList(result));
    } catch (requestError) {
      setError(requestError.message || "Could not connect to Laravel.");
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEditing(item) {
    setEditingId(getAnnouncementId(item));
    setForm({
      title: item.title || "",
      message: item.message || item.body || "",
      expires_at: String(
        item.expires_on || item.expires_at || item.expiration_date || ""
      ).slice(0, 10),
    });
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function clearForm() {
    setEditingId(null);
    setForm({ title: "", message: "", expires_at: "" });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    try {
      const token = localStorage.getItem("auth_token");
      const endpoint = editingId
        ? `${API_URL}/admin/announcements/${editingId}`
        : `${API_URL}/admin/announcements`;

      const response = await fetch(endpoint, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: form.title.trim(),
          body: form.message.trim(),
          expires_on: form.expires_at,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";

        throw new Error(
          validationMessage || result.message || "Could not save the announcement."
        );
      }

      setNotice(editingId ? "Announcement updated." : "Announcement published.");
      clearForm();
      await loadAnnouncements();
    } catch (requestError) {
      setError(requestError.message || "Could not save the announcement.");
    } finally {
      setSaving(false);
    }
  }

  async function changeArchiveState(item, action) {
    const id = getAnnouncementId(item);
    if (!id) return;

    setWorkingId(id);
    setError("");
    setNotice("");

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(
        `${API_URL}/admin/announcements/${id}/${action}`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || `Could not ${action} this post.`);
      }

      setNotice(
        action === "archive"
          ? "Announcement archived."
          : "Announcement restored."
      );
      await loadAnnouncements();
    } catch (requestError) {
      setError(requestError.message || "Could not update the announcement.");
    } finally {
      setWorkingId(null);
    }
  }

  return (
    <main className="announcementsPage">
      <header className="pageHeader">
        <div>
          <p className="eyebrow">STAFF PORTAL · BULAN, SORSOGON</p>
          <h1>Manage announcements</h1>
          <p className="subtitle">
            Publish MTCAO updates and choose when each announcement expires.
          </p>
        </div>

        <button
          className="refreshButton"
          type="button"
          onClick={loadAnnouncements}
          disabled={loading}
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
      </header>

      <section className="formPanel" aria-labelledby="form-title">
        <p className="eyebrow">{editingId ? "EDIT POST" : "NEW POST"}</p>
        <h2 id="form-title">
          {editingId ? "Update announcement" : "Write an announcement"}
        </h2>

        <form onSubmit={handleSubmit}>
          <label htmlFor="announcement-title">Title</label>
          <input
            id="announcement-title"
            name="title"
            value={form.title}
            onChange={updateField}
            placeholder="For example: Office schedule update"
            maxLength={160}
            required
          />

          <label htmlFor="announcement-message">Announcement details</label>
          <textarea
            id="announcement-message"
            name="message"
            value={form.message}
            onChange={updateField}
            placeholder="Write the update visitors need to know."
            rows={5}
            required
          />

          <label htmlFor="announcement-expiry">Visible through</label>
          <input
            id="announcement-expiry"
            name="expires_at"
            type="date"
            value={form.expires_at}
            onChange={updateField}
            required
          />

          <p className="helperText">
            The announcement remains visible through this date and can then be
            archived.
          </p>

          {error && (
            <p className="message errorMessage" role="alert">
              {error}
            </p>
          )}

          {notice && (
            <p className="message successMessage" role="status">
              {notice}
            </p>
          )}

          <div className="formActions">
            <button className="primaryButton" type="submit" disabled={saving}>
              {saving
                ? "Saving…"
                : editingId
                  ? "Save changes"
                  : "Publish announcement"}
            </button>

            {editingId && (
              <button
                className="cancelButton"
                type="button"
                onClick={clearForm}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="listPanel" aria-labelledby="posts-title">
        <div className="listHeading">
          <div>
            <p className="eyebrow">POSTS</p>
            <h2 id="posts-title">
              {showArchived ? "Archived announcements" : "Published announcements"}
            </h2>
          </div>

          <button
            className="toggleButton"
            type="button"
            onClick={() => setShowArchived((current) => !current)}
          >
            {showArchived ? "View published" : "View archived"}
          </button>
        </div>

        {error && !notice && (
          <p className="message errorMessage" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <div className="emptyState">Loading announcements…</div>
        ) : announcements.length === 0 ? (
          <div className="emptyState">
            <strong>
              {showArchived ? "No archived posts." : "No announcements yet."}
            </strong>
            <span>
              {showArchived
                ? "Archived announcements will appear here."
                : "Published updates will appear here."}
            </span>
          </div>
        ) : (
          <div className="announcementList">
            {announcements.map((item, index) => {
              const id = getAnnouncementId(item) || index;
              const expiry = item.expires_at || item.expiration_date;

              return (
                <article className="announcementCard" key={id}>
                  <div className="announcementTop">
                    <span className="postBadge">
                      {showArchived ? "Archived" : "Published"}
                    </span>
                    {expiry && (
                      <span className="expiryText">
                        Visible through {String(expiry).slice(0, 10)}
                      </span>
                    )}
                  </div>

                  <h3>{item.title || "Untitled announcement"}</h3>
                  <p className="announcementMessage">
                    {item.message || item.body || ""}
                  </p>

                  <div className="postActions">
                    {!showArchived && (
                      <button
                        className="editButton"
                        type="button"
                        onClick={() => startEditing(item)}
                      >
                        Edit
                      </button>
                    )}

                    <button
                      className={showArchived ? "restoreButton" : "archiveButton"}
                      type="button"
                      onClick={() =>
                        changeArchiveState(
                          item,
                          showArchived ? "restore" : "archive"
                        )
                      }
                      disabled={workingId === id}
                    >
                      {workingId === id
                        ? "Updating…"
                        : showArchived
                          ? "Restore"
                          : "Archive"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <style jsx>{`
        .announcementsPage {
          width: min(100% - 40px, 1000px);
          margin: 0 auto;
          padding: 34px 0 48px;
          color: #17383d;
        }

        .pageHeader,
        .listHeading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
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

        .formPanel,
        .listPanel {
          padding: 25px;
          border: 1px solid #e5dfce;
          border-radius: 21px;
          background: #fffefa;
          box-shadow: 0 10px 28px rgb(40 58 49 / 5%);
        }

        .formPanel {
          margin-bottom: 24px;
        }

        .formPanel h2,
        .listHeading h2 {
          margin: 0 0 20px;
          color: #17383d;
          font-size: 1.35rem;
        }

        form {
          display: grid;
          gap: 10px;
        }

        label {
          margin-top: 7px;
          color: #27474b;
          font-size: 0.9rem;
          font-weight: 700;
        }

        input,
        textarea {
          width: 100%;
          padding: 12px 14px;
          border: 1px solid #d5ded8;
          border-radius: 11px;
          background: white;
          color: #17383d;
          font: inherit;
        }

        input {
          min-height: 46px;
        }

        textarea {
          min-height: 130px;
          resize: vertical;
        }

        input:focus,
        textarea:focus {
          border-color: #17736d;
          outline: 3px solid rgb(23 115 109 / 12%);
        }

        .helperText {
          margin: 0;
          color: #718386;
          font-size: 0.84rem;
          line-height: 1.5;
        }

        .formActions,
        .postActions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 8px;
        }

        .primaryButton,
        .refreshButton,
        .toggleButton,
        .cancelButton,
        .editButton,
        .archiveButton,
        .restoreButton {
          min-height: 40px;
          padding: 0 14px;
          border-radius: 10px;
          cursor: pointer;
          font: inherit;
          font-size: 0.84rem;
          font-weight: 700;
        }

        .primaryButton,
        .restoreButton {
          border: 0;
          background: #0b625d;
          color: white;
        }

        .primaryButton:hover,
        .restoreButton:hover {
          background: #084f4b;
        }

        .refreshButton,
        .toggleButton,
        .cancelButton,
        .editButton {
          border: 1px solid #d8dfd7;
          background: #fffefa;
          color: #155f5a;
        }

        .archiveButton {
          border: 1px solid #ead8cb;
          background: #fff5ee;
          color: #a5522b;
        }

        button:disabled {
          cursor: wait;
          opacity: 0.65;
        }

        .listHeading {
          margin-bottom: 16px;
        }

        .listHeading h2 {
          margin-bottom: 0;
        }

        .message {
          margin: 12px 0;
          padding: 12px 14px;
          border-radius: 10px;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .errorMessage {
          background: #fff0ee;
          color: #a32d24;
        }

        .successMessage {
          background: #eaf4ee;
          color: #17634f;
        }

        .emptyState {
          display: grid;
          min-height: 145px;
          place-content: center;
          justify-items: center;
          gap: 8px;
          color: #718386;
          text-align: center;
        }

        .emptyState strong {
          color: #27474b;
        }

        .announcementList {
          display: grid;
          gap: 12px;
        }

        .announcementCard {
          padding: 18px;
          border: 1px solid #e8e2d2;
          border-radius: 15px;
          background: #fffefa;
        }

        .announcementTop {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .postBadge {
          padding: 6px 10px;
          border-radius: 999px;
          background: #e8f2ee;
          color: #12665e;
          font-size: 0.72rem;
          font-weight: 750;
        }

        .expiryText {
          color: #718386;
          font-size: 0.78rem;
        }

        .announcementCard h3 {
          margin: 13px 0 7px;
          color: #17383d;
          font-size: 1.08rem;
        }

        .announcementMessage {
          margin: 0;
          color: #647a7e;
          line-height: 1.6;
          white-space: pre-wrap;
        }

        @media (max-width: 650px) {
          .announcementsPage {
            width: min(100% - 24px, 1000px);
            padding: 24px 0 36px;
          }

          .pageHeader,
          .listHeading {
            align-items: flex-start;
            flex-direction: column;
          }

          .formPanel,
          .listPanel {
            padding: 19px 16px;
          }
        }
      `}</style>
    </main>
  );
}