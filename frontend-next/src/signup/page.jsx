"use client";

import { useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function SignupPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);

    if (form.password !== form.password_confirmation) {
      setIsError(true);
      setMessage("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const validationErrors = result.errors
          ? Object.values(result.errors).flat().join(" ")
          : "";

        throw new Error(
          validationErrors || result.message || "Unable to create your account."
        );
      }

      setMessage("Your account was created. You can now sign in.");
      setForm({
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
      });
    } catch (error) {
      setIsError(true);
      setMessage(
        error.message ||
          "Could not connect to Laravel. Check that the backend server is running."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="signupAuthPage">
      <section className="signupAuthCard" aria-label="Create an account">
        <aside className="signupVisual">
          <div className="signupBrand">
            <img src="/mtcao-logo.jpg" alt="Bulan MTCAO logo" />
            <span>
              <strong>MTCAO</strong>
              <small>BULAN TOURISM PORTAL</small>
            </span>
          </div>

          <div className="signupVisualCopy">
            <p className="signupEyebrow">BULAN · SORSOGON</p>
            <h1>Discover Bulan.</h1>
            <p>Create an account to use visitor services and submit requests.</p>
          </div>

          <span className="signupFlower" aria-hidden="true">✿</span>
        </aside>

        <div className="signupFormPanel">
          <div className="signupHeading">
            <p className="signupFormEyebrow">GET STARTED</p>
            <h2>Create an account</h2>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="signup-name">Full name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={form.password}
              onChange={handleChange}
              minLength={8}
              required
            />

            <label htmlFor="signup-password-confirmation">
              Confirm password
            </label>
            <input
              id="signup-password-confirmation"
              name="password_confirmation"
              type="password"
              autoComplete="new-password"
              placeholder="Enter your password again"
              value={form.password_confirmation}
              onChange={handleChange}
              minLength={8}
              required
            />

            {message && (
              <p
                className={
                  isError ? "signupMessage signupError" : "signupMessage"
                }
                role={isError ? "alert" : "status"}
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="signupSwitch">
            Already have an account? <Link href="/login">Sign in</Link>
          </p>
        </div>
      </section>

      <style jsx>{`
        .signupAuthPage {
          min-height: 570px;
          display: grid;
          place-items: center;
          padding: 34px 18px;
        }

        .signupAuthCard {
          display: grid;
          width: min(100%, 820px);
          min-height: 490px;
          grid-template-columns: 0.85fr 1.15fr;
          overflow: hidden;
          border: 1px solid #e4dece;
          border-radius: 25px;
          background: #fffefa;
          box-shadow: 0 16px 42px rgb(24 54 54 / 9%);
        }

        .signupVisual {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 27px;
          background: linear-gradient(145deg, #0f625d, #72b5b4);
          color: white;
        }

        .signupBrand {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .signupBrand img {
          display: block;
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
          border-radius: 50%;
          object-fit: cover;
        }

        .signupBrand span {
          display: grid;
          gap: 4px;
        }

        .signupBrand strong {
          font-size: 1.1rem;
        }

        .signupBrand small {
          color: #e0f1eb;
          font-size: 0.6rem;
          letter-spacing: 0.12em;
          white-space: nowrap;
        }

        .signupVisualCopy {
          position: relative;
          z-index: 1;
          padding: 30px 0;
        }

        .signupEyebrow,
        .signupFormEyebrow {
          margin: 0 0 11px;
          font-size: 0.69rem;
          font-weight: 800;
          letter-spacing: 0.15em;
        }

        .signupEyebrow {
          color: #ffe1a8;
        }

        .signupVisualCopy h1 {
          margin: 0;
          font-size: clamp(1.8rem, 3.5vw, 2.35rem);
          font-weight: 600;
          line-height: 1.12;
        }

        .signupVisualCopy > p:last-child {
          max-width: 270px;
          margin: 13px 0 0;
          color: #f0f8f5;
          font-size: 0.94rem;
          line-height: 1.6;
        }

        .signupFlower {
          position: absolute;
          right: 15px;
          bottom: 12px;
          color: rgb(255 255 255 / 17%);
          font-size: 7rem;
          line-height: 1;
        }

        .signupFormPanel {
          align-self: center;
          padding: 30px clamp(28px, 5vw, 54px);
        }

        .signupHeading {
          margin-bottom: 17px;
        }

        .signupFormEyebrow {
          color: #17736d;
        }

        .signupHeading h2 {
          margin: 0;
          color: #12343a;
          font-size: 1.8rem;
          font-weight: 650;
        }

        form {
          display: grid;
          gap: 7px;
        }

        label {
          margin-top: 5px;
          color: #12343a;
          font-size: 0.92rem;
          font-weight: 700;
        }

        input {
          width: 100%;
          min-height: 43px;
          padding: 0 13px;
          border: 1px solid #cbd8d5;
          border-radius: 10px;
          background: white;
          color: #12343a;
          font: inherit;
          font-size: 0.92rem;
        }

        input:focus {
          border-color: #17736d;
          outline: 3px solid rgb(23 115 109 / 14%);
        }

        button {
          min-height: 48px;
          margin-top: 10px;
          border: 0;
          border-radius: 12px;
          background: #075d58;
          color: white;
          cursor: pointer;
          font: inherit;
          font-weight: 750;
        }

        button:hover {
          background: #064b48;
        }

        button:disabled {
          cursor: wait;
          opacity: 0.7;
        }

        .signupMessage {
          margin: 7px 0 0;
          padding: 10px 12px;
          border-radius: 9px;
          background: #eaf4ee;
          color: #17634f;
          font-size: 0.88rem;
          line-height: 1.45;
        }

        .signupError {
          background: #fff0ee;
          color: #a32d24;
        }

        .signupSwitch {
          margin: 17px 0 0;
          color: #6b8083;
          font-size: 0.9rem;
          text-align: center;
        }

        .signupSwitch a {
          color: #075d58;
          font-weight: 750;
          text-decoration: none;
        }

        .signupSwitch a:hover {
          text-decoration: underline;
        }

        @media (max-width: 650px) {
          .signupAuthPage {
            min-height: auto;
            padding: 24px 13px;
          }

          .signupAuthCard {
            max-width: 470px;
            grid-template-columns: 1fr;
          }

          .signupVisual {
            min-height: 185px;
            padding: 21px;
          }

          .signupVisualCopy {
            padding: 20px 0 2px;
          }

          .signupVisualCopy h1 {
            font-size: 1.8rem;
          }

          .signupFlower {
            right: 8px;
            bottom: 3px;
            font-size: 5rem;
          }

          .signupFormPanel {
            padding: 26px 22px;
          }
        }
      `}</style>
    </main>
  );
}