"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

function getRows(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  return [];
}

async function readResponse(response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const validationMessage = result.errors
      ? Object.values(result.errors).flat().join(" ")
      : result.message;

    throw new Error(validationMessage || "The request could not be completed.");
  }

  return result;
}

function getSpotName(spot) {
  return spot.spot_name || spot.name || spot.title || "Unnamed attraction";
}

function getSpotImage(spot) {
  if (spot.image_url) return spot.image_url;

  const image = spot.image_path || spot.image || "";
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) return image;

  if (image.startsWith("/storage/")) {
    return `${API_ORIGIN}${image}`;
  }

  if (image.startsWith("storage/")) {
    return `${API_ORIGIN}/${image}`;
  }

  if (image.startsWith("/")) return image;

  return `${API_ORIGIN}/storage/${image}`;
}

export default function AdminAttractionsPage() {
  const [token, setToken] = useState("");
  const [spots, setSpots] = useState([]);
  const [archivedSpots, setArchivedSpots] = useState([]);
  const [spotName, setSpotName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showArchived, setShowArchived] = useState(false);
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
      setError("Sign in with an admin account to manage attractions.");
      setLoading(false);
      return;
    }

    setToken(savedToken);
    loadSpots(savedToken);
  }, []);

  async function loadSpots(activeToken) {
    setLoading(true);
    setError("");

    const headers = {
      Accept: "application/json",
      Authorization: `Bearer ${activeToken}`,
    };

    try {
      const [activeResponse, archivedResponse] = await Promise.all([
        fetch(`${API_URL}/tourist-spots`, {
          headers,
          cache: "no-store",
        }),
        fetch(`${API_URL}/tourist-spots/archived`, {
          headers,
          cache: "no-store",
        }),
      ]);

      const [activeResult, archivedResult] = await Promise.all([
        readResponse(activeResponse),
        readResponse(archivedResponse),
      ]);

      setSpots(getRows(activeResult));
      setArchivedSpots(getRows(archivedResult));
    } catch (loadError) {
      setError(loadError.message || "Could not connect to Laravel.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setSpotName("");
    setAddress("");
    setDescription("");
    setImageFile(null);
    setImagePreview("");
    setEditingId(null);

    const fileInput = document.getElementById("attraction-image");
    if (fileInput) fileInput.value = "";
  }

  function chooseImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function uploadImage(spotId, file) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `${API_URL}/tourist-spots/${spotId}/image`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    return readResponse(response);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const url = editingId
        ? `${API_URL}/tourist-spots/${editingId}`
        : `${API_URL}/tourist-spots`;

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          spot_name: spotName,
          address: address || null,
          description,
        }),
      });

      const result = await readResponse(response);
      const savedSpot = result.data?.data || result.data || result;
      const spotId = editingId || savedSpot.id;

      if (imageFile && spotId) {
        await uploadImage(spotId, imageFile);
      }

      setMessage(
        result.message ||
          (editingId ? "Attraction updated." : "Attraction added.")
      );
      resetForm();
      await loadSpots(token);
    } catch (saveError) {
      setError(saveError.message || "Could not save the attraction.");
    } finally {
      setSaving(false);
    }
  }

  function startEditing(spot) {
    setSpotName(getSpotName(spot));
    setAddress(spot.address || "");
    setDescription(spot.description || "");
    setImageFile(null);
    setImagePreview(getSpotImage(spot));
    setEditingId(spot.id);
    setMessage("");
    setError("");

    const fileInput = document.getElementById("attraction-image");
    if (fileInput) fileInput.value = "";

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function archiveSpot(spot) {
    const confirmed = window.confirm(
      `Remove "${getSpotName(spot)}" from the public attractions page?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tourist-spots/${spot.id}/archive`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await readResponse(response);
      setMessage(result.message || "Attraction removed from the public page.");
      await loadSpots(token);
    } catch (archiveError) {
      setError(archiveError.message || "Could not remove the attraction.");
    }
  }

  async function restoreSpot(spot) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/tourist-spots/${spot.id}/restore`,
        {
          method: "PATCH",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await readResponse(response);
      setMessage(result.message || "Attraction restored.");
      await loadSpots(token);
    } catch (restoreError) {
      setError(restoreError.message || "Could not restore the attraction.");
    }
  }

  const visibleSpots = showArchived ? archivedSpots : spots;

  return (
    <>
      <style jsx global>{`
        .attraction-admin {
          width: min(100%, 1000px);
          margin: 0 auto;
          padding: 24px 0 48px;
          color: #15383d;
        }

        .attraction-admin-header,
        .attraction-admin-heading,
        .attraction-admin-card-top,
        .attraction-admin-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
        }

        .attraction-admin-header {
          margin-bottom: 22px;
        }

        .attraction-admin-kicker {
          margin: 0;
          color: #14736d;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.17em;
        }

        .attraction-admin h1 {
          margin: 7px 0;
          color: #12343a;
          font-size: clamp(28px, 4vw, 38px);
        }

        .attraction-admin h2 {
          margin: 5px 0 0;
          color: #12343a;
          font-size: 22px;
        }

        .attraction-admin-subtitle,
        .attraction-admin-description {
          color: #657a7e;
          line-height: 1.6;
        }

        .attraction-admin-panel {
          margin-top: 20px;
          padding: clamp(20px, 4vw, 30px);
          border: 1px solid #e1dccb;
          border-radius: 20px;
          background: #fffefa;
          box-shadow: 0 10px 26px #23332b0d;
        }

        .attraction-admin-form {
          display: grid;
          gap: 16px;
          margin-top: 20px;
        }

        .attraction-admin-field {
          display: grid;
          gap: 8px;
          color: #173a40;
          font-size: 14px;
          font-weight: 700;
        }

        .attraction-admin-field input,
        .attraction-admin-field textarea {
          width: 100%;
          padding: 12px 14px;
          border: 1px solid #cbd7d5;
          border-radius: 11px;
          background: white;
          color: #18363b;
          font: inherit;
          font-size: 15px;
          font-weight: 400;
        }

        .attraction-admin-field input {
          min-height: 48px;
        }

        .attraction-admin-field textarea {
          min-height: 120px;
          line-height: 1.6;
          resize: vertical;
        }

        .attraction-admin-button,
        .attraction-admin-secondary,
        .attraction-admin-danger,
        .attraction-admin-back {
          display: inline-flex;
          min-height: 42px;
          align-items: center;
          justify-content: center;
          padding: 0 15px;
          border-radius: 10px;
          font: inherit;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
        }

        .attraction-admin-button {
          border: 0;
          background: #126b65;
          color: white;
        }

        .attraction-admin-button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        .attraction-admin-secondary,
        .attraction-admin-back {
          border: 1px solid #d9d6c8;
          background: #fffefa;
          color: #145c59;
        }

        .attraction-admin-danger {
          border: 1px solid #f0c6c0;
          background: #fff;
          color: #a92b20;
        }

        .attraction-admin-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
          gap: 16px;
          margin-top: 20px;
        }

        .attraction-admin-card {
          overflow: hidden;
          border: 1px solid #e4dfcf;
          border-radius: 15px;
          background: #fffefa;
        }

        .attraction-admin-image {
          display: grid;
          width: 100%;
          height: 170px;
          place-items: center;
          background: #f2efdf;
          color: #687c7f;
          object-fit: cover;
        }

        .attraction-admin-preview {
          width: min(100%, 360px);
          height: 190px;
          border: 1px solid #e4dfcf;
          border-radius: 13px;
          object-fit: cover;
        }

        .attraction-admin-card-content {
          padding: 15px;
        }

        .attraction-admin-card h3 {
          margin: 0;
          color: #12343a;
          font-size: 17px;
        }

        .attraction-admin-description {
          min-height: 44px;
          font-size: 13px;
        }

        .attraction-admin-error,
        .attraction-admin-success,
        .attraction-admin-empty {
          margin: 16px 0 0;
          padding: 13px 15px;
          border-radius: 11px;
          line-height: 1.5;
        }

        .attraction-admin-error {
          background: #fff0ee;
          color: #a92b20;
        }

        .attraction-admin-success {
          background: #eaf5ef;
          color: #216641;
        }

        .attraction-admin-empty {
          background: #f8f5e9;
          color: #63777a;
        }

        @media (max-width: 600px) {
          .attraction-admin-header,
          .attraction-admin-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .attraction-admin-actions {
            justify-content: flex-start;
            flex-wrap: wrap;
          }
        }
      `}</style>

      <main className="attraction-admin">
        <header className="attraction-admin-header">
          <div>
            <p className="attraction-admin-kicker">ADMIN WORKSPACE</p>
            <h1>Manage attractions</h1>
            <p className="attraction-admin-subtitle">
              Update destination names, descriptions, and photos shown to
              visitors.
            </p>
          </div>

          <Link className="attraction-admin-back" href="/admin">
            ← Back to admin page
          </Link>
        </header>

        <section className="attraction-admin-panel">
          <p className="attraction-admin-kicker">
            {editingId ? "EDIT DESTINATION" : "ADD DESTINATION"}
          </p>
          <h2>{editingId ? "Update attraction" : "Add an attraction"}</h2>

          <form className="attraction-admin-form" onSubmit={handleSubmit}>
            <label className="attraction-admin-field" htmlFor="attraction-name">
              Destination name
              <input
                id="attraction-name"
                value={spotName}
                onChange={(event) => setSpotName(event.target.value)}
                maxLength={255}
                required
              />
            </label>

            <label
              className="attraction-admin-field"
              htmlFor="attraction-address"
            >
              Location or address
              <input
                id="attraction-address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                maxLength={255}
                placeholder="Bulan, Sorsogon"
              />
            </label>

            <label
              className="attraction-admin-field"
              htmlFor="attraction-description"
            >
              Description
              <textarea
                id="attraction-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={10000}
                required
              />
            </label>

            <label className="attraction-admin-field" htmlFor="attraction-image">
              Destination photo
              <input
                id="attraction-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={chooseImage}
              />
              <span style={{ fontWeight: 400, color: "#657a7e" }}>
                Choose a JPG, PNG, or WebP image up to 5 MB.
              </span>
            </label>

            {imagePreview && (
              <img
                className="attraction-admin-preview"
                src={imagePreview}
                alt="Attraction photo preview"
              />
            )}

            {error && (
              <p className="attraction-admin-error" role="alert">
                {error}
              </p>
            )}

            {message && (
              <p className="attraction-admin-success" role="status">
                {message}
              </p>
            )}

            <div className="attraction-admin-actions">
              <button
                className="attraction-admin-button"
                type="submit"
                disabled={saving || !token}
              >
                {saving
                  ? "Saving…"
                  : editingId
                    ? "Save changes"
                    : "Add attraction"}
              </button>

              {editingId && (
                <button
                  className="attraction-admin-secondary"
                  type="button"
                  onClick={resetForm}
                >
                  Cancel edit
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="attraction-admin-panel">
          <div className="attraction-admin-heading">
            <div>
              <p className="attraction-admin-kicker">DESTINATION DIRECTORY</p>
              <h2>
                {showArchived ? "Archived attractions" : "Active attractions"}
              </h2>
            </div>

            <button
              className="attraction-admin-secondary"
              type="button"
              onClick={() => setShowArchived((current) => !current)}
            >
              {showArchived ? "Show active" : "Show archived"}
            </button>
          </div>

          {loading && (
            <p className="attraction-admin-empty">Loading attractions…</p>
          )}

          {!loading && visibleSpots.length === 0 && (
            <p className="attraction-admin-empty">
              {showArchived
                ? "There are no archived attractions."
                : "There are no attractions to show."}
            </p>
          )}

          <div className="attraction-admin-list">
            {visibleSpots.map((spot) => {
              const image = getSpotImage(spot);

              return (
                <article className="attraction-admin-card" key={spot.id}>
                  {image ? (
                    <img
                      className="attraction-admin-image"
                      src={image}
                      alt={getSpotName(spot)}
                    />
                  ) : (
                    <div className="attraction-admin-image">
                      No photo uploaded
                    </div>
                  )}

                  <div className="attraction-admin-card-content">
                    <h3>{getSpotName(spot)}</h3>
                    {spot.address && (
                      <p className="attraction-admin-description">
                        {spot.address}
                      </p>
                    )}
                    <p className="attraction-admin-description">
                      {spot.description || "No description provided."}
                    </p>

                    <div className="attraction-admin-actions">
                      {showArchived ? (
                        <button
                          className="attraction-admin-secondary"
                          type="button"
                          onClick={() => restoreSpot(spot)}
                        >
                          Restore
                        </button>
                      ) : (
                        <>
                          <button
                            className="attraction-admin-secondary"
                            type="button"
                            onClick={() => startEditing(spot)}
                          >
                            Edit
                          </button>
                          <button
                            className="attraction-admin-danger"
                            type="button"
                            onClick={() => archiveSpot(spot)}
                          >
                            Remove
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </>
  );
}