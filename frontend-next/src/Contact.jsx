"use client";

import { useState } from "react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api"
).replace(/\/$/, "");

const officeEmail = "tourism@bulan.gov.ph";
const officeAddress =
  "Municipal Tourism, Culture & Arts Office, Bulan, Sorsogon";

const emptyForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function updateForm(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitInquiry(event) {
    event.preventDefault();
    setSending(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/inquiries`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationMessage = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : result.message;

        throw new Error(validationMessage || "Could not send your inquiry.");
      }

      setSuccess(result.message || "Your inquiry was sent to MTCAO.");
      setForm(emptyForm);
    } catch (err) {
      setError(err.message || "Could not connect to the server.");
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="contact-page">
      <header className="contact-heading">
        <p>BULAN · SORSOGON</p>
        <h1>Get in touch with Bulan MTCAO</h1>
        <span>
          We’re happy to help with your visit, reservations, and local
          information.
        </span>
      </header>

      <div className="contact-layout">
        <section className="contact-panel">
          <h2>Contact information</h2>

          <div className="contact-cards">
            <a className="contact-card" href={`mailto:${officeEmail}`}>
              <strong>✉ Office email</strong>
              <span>{officeEmail}</span>
            </a>

            <div className="contact-card">
              <strong>⌖ Address</strong>
              <span>{officeAddress}</span>
            </div>

            <a className="contact-card" href="tel:+639172344789">
              <strong>☎ Mobile</strong>
              <span>0917 234 4789</span>
            </a>

            <a
              className="contact-card"
              href="https://www.facebook.com/search/top?q=Bulan%20Tourism"
              target="_blank"
              rel="noreferrer"
            >
              <strong>Facebook</strong>
              <span>Bulan Tourism</span>
            </a>

            <div className="contact-card">
              <strong>◷ Office hours</strong>
              <span>Monday–Friday · 8:00 AM–5:00 PM</span>
            </div>

            <a
              className="contact-card"
              href="https://www.instagram.com/bulantourism/"
              target="_blank"
              rel="noreferrer"
            >
              <strong>◎ Instagram</strong>
              <span>@bulantourism</span>
            </a>
          </div>

          <div className="office-location">
            <div className="office-logo-preview">
              <img src="/mtcao-logo.jpg" alt="Bulan MTCAO logo" />
            </div>
          </div>
        </section>

        <form className="contact-panel inquiry-form" onSubmit={submitInquiry}>
          <h2>Send an inquiry</h2>

          <label>
            Name
            <input
              name="name"
              value={form.name}
              onChange={updateForm}
              placeholder="Your name"
              maxLength={160}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={updateForm}
              placeholder="Your email address"
              maxLength={255}
              required
            />
          </label>

          <label>
            Subject
            <input
              name="subject"
              value={form.subject}
              onChange={updateForm}
              placeholder="How can we help?"
              maxLength={200}
              required
            />
          </label>

          <label>
            Message
            <textarea
              name="message"
              value={form.message}
              onChange={updateForm}
              placeholder="Write your message"
              rows="5"
              maxLength={10000}
              required
            />
          </label>

          {error && (
            <p
              role="alert"
              style={{
                borderRadius: 10,
                background: "#fff0ee",
                color: "#a92b20",
                padding: 12,
              }}
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              style={{
                borderRadius: 10,
                background: "#eaf5ef",
                color: "#216641",
                padding: 12,
              }}
            >
              {success}
            </p>
          )}

          <button className="contact-submit" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send inquiry"}
          </button>
        </form>
      </div>
    </section>
  );
}