"use client";

import { useEffect, useState } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const API_ORIGIN = API_URL.replace(/\/api\/?$/, "");

// Fallbacks for older inventory items that don't have an uploaded photo
// or description yet.
const itemFallbacks = {
  Chairs: {
    image: "/items/chair.jpg",
    description: "Plastic chairs",
  },
  "Function Hall": {
    image: "/items/function_hall.png",
    description: "Indoor event venue",
  },
  Plaza: {
    image: "/items/plaza.jpg",
    description: "Community event space",
  },
  Projector: {
    image: "/items/projector.jpg",
    description: "Projector for presentations",
  },
  Table: {
    image: "/items/table.jpg",
    description: "Folding table",
  },
  Tent: {
    image: "/items/tent.png",
    description: "Canopy tent",
  },
  "Wired Microphone": {
    image: "/items/wired_microphone.jpg",
    description: "Wired microphone with cable",
  },
  "Wireless Microphone": {
    image: "/items/wireless_microphone.jpg",
    description: "Wireless microphone set",
  },
};

function localDate() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function getItemImage(item) {
  if (item.image_url) return item.image_url;

  if (item.image_path) {
    const path = item.image_path.replace(/^\/?storage\//, "");
    return `${API_ORIGIN}/storage/${path}`;
  }

  return itemFallbacks[item.item_name]?.image || "";
}

function getItemDescription(item) {
  return (
    item.description ||
    itemFallbacks[item.item_name]?.description ||
    "Available for community and visitor use."
  );
}

export default function Borrowing() {
  const today = localDate();

  const [items, setItems] = useState([]);
  const [selectedItems, setSelectedItems] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All categories");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    full_name: "",
    address: "",
    contact_number: "",
    email: "",
    date_borrowed_or_visited: today,
    return_date: "",
    id_presented: false,
  });

  useEffect(() => {
    async function loadItems() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/items`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(result.message || "Could not load items.");
        }

        const availableItems = Array.isArray(result.data)
          ? result.data.filter(
              (item) =>
                !item.is_archived &&
                String(item.availability_status || "")
                  .toLowerCase()
                  .trim() === "available"
            )
          : [];

        setItems(availableItems);
      } catch (err) {
        setError(
          err.message ||
            "Could not connect to the backend. Check that Laravel is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  function updateForm(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function toggleItem(item) {
    setError("");
    setMessage("");

    setSelectedItems((current) =>
      current.some((selected) => selected.id === item.id)
        ? current.filter((selected) => selected.id !== item.id)
        : [...current, item]
    );
  }

  const categories = [
    "All categories",
    ...new Set(items.map((item) => item.category).filter(Boolean)),
  ];

  const filteredItems = items.filter((item) => {
    const matchesSearch = String(item.item_name || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All categories" || item.category === category;

    return matchesSearch && matchesCategory;
  });

  async function submitRequest(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (selectedItems.length === 0) {
      setError("Choose at least one available item.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/borrowings`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          item_ids: selectedItems.map((item) => item.id),
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationErrors = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";

        throw new Error(
          validationErrors ||
            result.message ||
            "The borrowing request could not be submitted."
        );
      }

      setMessage(result.message || "Borrowing request submitted.");
      setSelectedItems([]);
      setForm({
        full_name: "",
        address: "",
        contact_number: "",
        email: "",
        date_borrowed_or_visited: today,
        return_date: "",
        id_presented: false,
      });
    } catch (err) {
      setError(err.message || "Could not submit the borrowing request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="borrowing-page">
      <header className="borrowing-heading">
        <p>BULAN · SORSOGON</p>
        <h1>Reserve Facilities &amp; Equipment</h1>
        <span>Items available for community and visitor use.</span>
      </header>

      <div className="borrowing-toolbar">
        <label className="borrowing-search">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search facilities or equipment"
            aria-label="Search items"
          />
        </label>

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          aria-label="Filter by category"
        >
          {categories.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <form className="borrowing-layout" onSubmit={submitRequest}>
        <section className="borrowing-list-panel">
          <h2>Available items</h2>

          {loading && <p>Loading available items…</p>}

          {!loading && !error && filteredItems.length === 0 && (
            <p className="borrowing-empty">
              No available items match your search.
            </p>
          )}

          {error && <p className="borrowing-error">{error}</p>}

          <div className="borrowing-cards">
            {filteredItems.map((item) => {
              const isSelected = selectedItems.some(
                (selected) => selected.id === item.id
              );
              const image = getItemImage(item);

              return (
                <article
                  className={`borrow-item-card ${isSelected ? "selected" : ""}`}
                  key={item.id}
                >
                  <div className="borrow-item-art">
                    {image ? (
                      <img src={image} alt={item.item_name} />
                    ) : (
                      <div className="borrow-item-no-image">
                        No photo available
                      </div>
                    )}
                  </div>

                  <h3>{item.item_name}</h3>
                  <p>{getItemDescription(item)}</p>
                  <span className="available-label">Available</span>

                  <button
                    className="book-item-button"
                    type="button"
                    onClick={() => toggleItem(item)}
                  >
                    {isSelected ? "Selected ✓" : "Book now"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        <section className="borrowing-form-panel">
          <h2>Confirm reservation</h2>

          <div className="selected-summary">
            <strong>Selected items</strong>
            {selectedItems.length === 0 ? (
              <p>Choose an item to begin.</p>
            ) : (
              <ul>
                {selectedItems.map((item) => (
                  <li key={item.id}>{item.item_name}</li>
                ))}
              </ul>
            )}
          </div>

          <div className="borrowing-fields">
            <label>
              Full name *
              <input
                name="full_name"
                value={form.full_name}
                onChange={updateForm}
                required
                placeholder="Your full name"
              />
            </label>

            <label>
              Address *
              <input
                name="address"
                value={form.address}
                onChange={updateForm}
                required
                placeholder="City, province"
              />
            </label>

            <label>
              Contact number
              <input
                name="contact_number"
                value={form.contact_number}
                onChange={updateForm}
                placeholder="Your contact number"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={updateForm}
                placeholder="name@example.com"
              />
            </label>

            <label>
              Borrow date *
              <input
                type="date"
                name="date_borrowed_or_visited"
                value={form.date_borrowed_or_visited}
                min={today}
                onChange={updateForm}
                required
              />
            </label>

            <label>
              Return date *
              <input
                type="date"
                name="return_date"
                value={form.return_date}
                min={form.date_borrowed_or_visited || today}
                onChange={updateForm}
                required
              />
            </label>
          </div>

          <label className="id-confirmation">
            <input
              type="checkbox"
              name="id_presented"
              checked={form.id_presented}
              onChange={updateForm}
            />
            I presented a valid ID.
          </label>

          {error && <p className="borrowing-error">{error}</p>}
          {message && <p className="borrowing-success">{message}</p>}

          <button
            className="borrowing-submit"
            type="submit"
            disabled={submitting || loading}
          >
            {submitting ? "Submitting…" : "Continue reservation"}
          </button>
        </section>
      </form>
    </section>
  );
}