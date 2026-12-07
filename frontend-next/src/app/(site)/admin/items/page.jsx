"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

const emptyForm = {
  item_name: "",
  category: "Equipment",
  description: "",
  condition_before: "Good",
  availability_status: "Available",
};

function getItems(result) {
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.data)) return result.data.data;
  return [];
}

function getImageUrl(item) {
  if (item.image_url) return item.image_url;
  if (!item.image_path) return "";

  const path = item.image_path.replace(/^\/?storage\//, "");
  return `${API_ORIGIN}/storage/${path}`;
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

export default function AdminItemsPage() {
  const [token, setToken] = useState("");
  const [items, setItems] = useState([]);
  const [archivedItems, setArchivedItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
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
      setError("Sign in with an admin account to manage inventory.");
      setLoading(false);
      return;
    }

    setToken(savedToken);
    loadItems(savedToken);
  }, []);

  async function loadItems(activeToken) {
    setLoading(true);
    setError("");

    try {
      const headers = {
        Accept: "application/json",
        Authorization: `Bearer ${activeToken}`,
      };

      const [activeResponse, archivedResponse] = await Promise.all([
        fetch(`${API_URL}/items`, { headers, cache: "no-store" }),
        fetch(`${API_URL}/items/archived`, { headers, cache: "no-store" }),
      ]);

      const [activeResult, archivedResult] = await Promise.all([
        readResponse(activeResponse),
        readResponse(archivedResponse),
      ]);

      setItems(getItems(activeResult));
      setArchivedItems(getItems(archivedResult));
    } catch (loadError) {
      setError(loadError.message || "Could not connect to Laravel.");
    } finally {
      setLoading(false);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function selectImage(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview("");
    setRemoveImage(Boolean(editingId));
  }

  function resetForm() {
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview("");
    setRemoveImage(false);
    setEditingId(null);
  }

  async function submitItem(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const url = editingId
      ? `${API_URL}/items/${editingId}`
      : `${API_URL}/items`;

    const formData = new FormData();
    formData.append("item_name", form.item_name);
    formData.append("category", form.category);
    formData.append("description", form.description);
    formData.append("condition_before", form.condition_before);
    formData.append("availability_status", form.availability_status);

    if (imageFile) {
      formData.append("image", imageFile);
    }

    if (editingId && removeImage && !imageFile) {
      formData.append("remove_image", "1");
    }

    // Laravel handles multipart form updates through method spoofing.
    if (editingId) {
      formData.append("_method", "PATCH");
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await readResponse(response);
      setMessage(
        result.message || (editingId ? "Item updated." : "Item added.")
      );
      resetForm();
      await loadItems(token);
    } catch (saveError) {
      setError(saveError.message || "Could not save the item.");
    } finally {
      setSaving(false);
    }
  }

  function editItem(item) {
    setForm({
      item_name: item.item_name || "",
      category: item.category || "Equipment",
      description: item.description || "",
      condition_before: item.condition_before || "Good",
      availability_status: item.availability_status || "Available",
    });
    setImageFile(null);
    setImagePreview(getImageUrl(item));
    setRemoveImage(false);
    setEditingId(item.id);
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function archiveItem(item) {
    const confirmed = window.confirm(
      `Remove "${item.item_name}" from the available inventory?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/items/${item.id}/archive`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await readResponse(response);
      setMessage(result.message || "Item removed from active inventory.");
      await loadItems(token);
    } catch (archiveError) {
      setError(archiveError.message || "Could not remove the item.");
    }
  }

  async function restoreItem(item) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/items/${item.id}/restore`, {
        method: "PATCH",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await readResponse(response);
      setMessage(result.message || "Item restored to active inventory.");
      await loadItems(token);
    } catch (restoreError) {
      setError(restoreError.message || "Could not restore the item.");
    }
  }

  const visibleItems = showArchived ? archivedItems : items;

  return (
    <div className="mx-auto my-8 w-full max-w-5xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-teal-700">
            MTCAO STAFF
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Manage Inventory
          </h1>
          <p className="mt-2 text-slate-600">
            Add, update, and manage facilities and equipment available to
            visitors.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-semibold text-teal-900 hover:bg-stone-50"
            href="/admin/announcements"
          >
            Manage announcements
          </Link>
          <Link
            className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-semibold text-teal-900 hover:bg-stone-50"
            href="/"
          >
            Back to portal
          </Link>
        </div>
      </header>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <p className="text-xs font-bold tracking-[0.16em] text-teal-700">
          {editingId ? "UPDATE INVENTORY" : "ADD TO INVENTORY"}
        </p>
        <h2 className="mt-2 text-xl font-bold text-slate-900">
          {editingId ? "Edit item" : "Add an item"}
        </h2>

        <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={submitItem}>
          <label className="grid gap-2 text-sm font-semibold text-slate-800">
            Item name
            <input
              className="min-h-12 rounded-xl border border-slate-300 px-4 font-normal"
              name="item_name"
              value={form.item_name}
              onChange={updateField}
              placeholder="For example: Projector"
              maxLength={255}
              required
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-800">
            Category
            <select
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-normal"
              name="category"
              value={form.category}
              onChange={updateField}
              required
            >
              <option value="Equipment">Equipment</option>
              <option value="Facility">Facility</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
            Description
            <textarea
              className="min-h-24 rounded-xl border border-slate-300 p-4 font-normal"
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Describe this item or facility for visitors."
              maxLength={5000}
              rows={4}
            />
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-800 sm:col-span-2">
            Item photo
            <input
              className="rounded-xl border border-slate-300 bg-white p-3 font-normal"
              type="file"
              accept="image/*"
              onChange={selectImage}
            />
            <span className="font-normal text-slate-500">
              Choose an image up to 5 MB.
            </span>
          </label>

          {imagePreview && (
            <div className="flex items-start gap-4 sm:col-span-2">
              <img
                src={imagePreview}
                alt="Item preview"
                className="h-32 w-44 rounded-xl border border-stone-200 object-cover"
              />
              <button
                type="button"
                className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                onClick={clearImage}
              >
                Remove photo
              </button>
            </div>
          )}

          <label className="grid gap-2 text-sm font-semibold text-slate-800">
            Condition
            <select
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-normal"
              name="condition_before"
              value={form.condition_before}
              onChange={updateField}
            >
              <option value="Good">Good</option>
              <option value="Fair">Fair</option>
              <option value="Needs repair">Needs repair</option>
            </select>
          </label>

          <label className="grid gap-2 text-sm font-semibold text-slate-800">
            Availability
            <select
              className="min-h-12 rounded-xl border border-slate-300 bg-white px-4 font-normal"
              name="availability_status"
              value={form.availability_status}
              onChange={updateField}
              required
            >
              <option value="Available">Available</option>
              <option value="Not Available">Not Available</option>
            </select>
          </label>

          {error && (
            <p
              className="rounded-xl bg-red-50 p-4 text-sm text-red-800 sm:col-span-2"
              role="alert"
            >
              {error}
            </p>
          )}

          {message && (
            <p
              className="rounded-xl bg-green-50 p-4 text-sm text-green-800 sm:col-span-2"
              role="status"
            >
              {message}
            </p>
          )}

          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <button
              className="min-h-12 rounded-xl bg-teal-800 px-5 font-bold text-white hover:bg-teal-900 disabled:opacity-60"
              type="submit"
              disabled={saving || !token}
            >
              {saving ? "Saving…" : editingId ? "Save changes" : "Add item"}
            </button>

            {editingId && (
              <button
                className="min-h-12 rounded-xl border border-stone-300 px-5 font-semibold text-slate-700 hover:bg-stone-50"
                type="button"
                onClick={resetForm}
              >
                Cancel edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-teal-700">
              INVENTORY LIST
            </p>
            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {showArchived ? "Archived items" : "Active items"}
            </h2>
          </div>

          <button
            className="rounded-xl border border-stone-300 bg-white px-4 py-3 font-semibold text-teal-900 hover:bg-stone-50"
            type="button"
            onClick={() => setShowArchived((current) => !current)}
          >
            {showArchived ? "Show active items" : "Show archived items"}
          </button>
        </div>

        {loading && <p className="mt-5 text-slate-600">Loading inventory…</p>}

        {!loading && visibleItems.length === 0 && (
          <p className="mt-5 rounded-xl bg-stone-50 p-4 text-slate-600">
            {showArchived
              ? "There are no archived items."
              : "There are no active items."}
          </p>
        )}

        <div className="mt-5 grid gap-4">
          {visibleItems.map((item) => {
            const photoUrl = getImageUrl(item);

            return (
              <article
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4"
                key={item.id}
              >
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-4">
                  {photoUrl && (
                    <img
                      src={photoUrl}
                      alt={item.item_name}
                      className="h-20 w-28 rounded-lg border border-stone-200 object-cover"
                    />
                  )}

                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">
                      {item.item_name}
                    </h3>

                    {item.description && (
                      <p className="mt-1 max-w-2xl text-sm text-slate-600">
                        {item.description}
                      </p>
                    )}

                    <p className="mt-1 text-sm text-slate-600">
                      {item.category || "Uncategorized"} · Condition:{" "}
                      {item.condition_before || "Not set"} ·{" "}
                      {item.availability_status || "Status not set"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!showArchived && (
                    <>
                      <button
                        className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100"
                        type="button"
                        onClick={() => editItem(item)}
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                        type="button"
                        onClick={() => archiveItem(item)}
                      >
                        Remove
                      </button>
                    </>
                  )}

                  {showArchived && (
                    <button
                      className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50"
                      type="button"
                      onClick={() => restoreItem(item)}
                    >
                      Restore
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}