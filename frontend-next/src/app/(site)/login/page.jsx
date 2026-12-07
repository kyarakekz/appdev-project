"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("registered") === "1") {
      setMessage("Your account was created. You can now sign in.");
    }
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Those sign-in details weren’t accepted.");
      }

      const data = result.data || result;
      const token = data.token || data.access_token;
      const user = data.user || result.user;

      if (token) localStorage.setItem("auth_token", token);
      if (user) localStorage.setItem("auth_user", JSON.stringify(user));

      const role = String(user?.role || "").toLowerCase();
      router.push(role === "admin" || role === "staff" ? "/admin" : "/");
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
    <main className="loginAuthPage">
      <section className="loginAuthCard" aria-label="Sign in">
        <aside className="loginVisual">
          <div className="loginBrand">
            <img src="/mtcao-logo.jpg" alt="Bulan MTCAO logo" />
            <span>
              <strong>MTCAO</strong>
              <small>BULAN TOURISM PORTAL</small>
            </span>
          </div>

          <div className="loginVisualCopy">
            <p className="loginEyebrow">BULAN · SORSOGON</p>
            <h1>Welcome back.</h1>
            <p>Sign in to continue to your MTCAO portal account.</p>
          </div>

          <span className="loginFlower" aria-hidden="true">✿</span>
        </aside>

        <div className="loginFormPanel">
          <div className="loginHeading">
            <p className="loginFormEyebrow">YOUR MTCAO ACCOUNT</p>
            <h2>Sign in</h2>
            <p>Enter your email and password to continue.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
              required
            />

            {message && (
              <p
                className={isError ? "loginMessage loginError" : "loginMessage"}
                role={isError ? "alert" : "status"}
              >
                {message}
              </p>
            )}

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="loginSwitch">
            Don’t have an account? <Link href="/signup">Create one</Link>
          </p>
        </div>
      </section>

      <style jsx>{`
        .loginAuthPage {
          min-height: 570px;
          display: grid;
          place-items: center;
          padding: 34px 18px;
        }

        .loginAuthCard {
          display: grid;
          width: min(100%, 820px);
          min-height: 450px;
          grid-template-columns: 0.85fr 1.15fr;
          overflow: hidden;
          border: 1px solid #e4dece;
          border-radius: 25px;
          background: #fffefa;
          box-shadow: 0 16px 42px rgb(24 54 54 / 9%);
        }

        .loginVisual {
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          padding: 27px;
          background: linear-gradient(145deg, #0f625d, #72b5b4);
          color: white;
        }

        .loginBrand {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .loginBrand img {
          display: block;
          width: 46px;
          height: 46px;
          flex: 0 0 46px;
          border-radius: 50%;
          object-fit: cover;
        }

        .loginBrand span {
          display: grid;
          gap: 4px;
        }

        .loginBrand strong {
          font-size: 1.1rem;
        }

        .loginBrand small {
          color: #e0f1eb;
          font-size: 0.6rem;
          letter-spacing: 0.12em;
          white-space: nowrap;
        }

        .loginVisualCopy {
          position: relative;
          z-index: 1;
          padding: 30px 0;
        }

        .loginEyebrow,
        .loginFormEyebrow {
          margin: 0 0 11px;
          font-size: 0.69rem;
          font-weight: 800;
          letter-spacing: 0.15em;
        }

        .loginEyebrow {
          color: #ffe1a8;
        }

        .loginVisualCopy h1 {
          margin: 0;
          font-size: clamp(1.8rem, 3.5vw, 2.35rem);
          font-weight: 600;
          line-height: 1.12;
        }

        .loginVisualCopy > p:last-child {
          max-width: 270px;
          margin: 13px 0 0;
          color: #f0f8f5;
          font-size: 0.94rem;
          line-height: 1.6;
        }

        .loginFlower {
          position: absolute;
          right: 15px;
          bottom: 12px;
          color: rgb(255 255 255 / 17%);
          font-size: 7rem;
          line-height: 1;
        }

        .loginFormPanel {
          align-self: center;
          padding: 38px clamp(28px, 5vw, 54px);
        }

        .loginHeading {
          margin-bottom: 22px;
        }

        .loginFormEyebrow {
          color: #17736d;
        }

        .loginHeading h2 {
          margin: 0;
          color: #12343a;
          font-size: 1.9rem;
          font-weight: 650;
        }

        .loginHeading > p:last-child {
          margin: 8px 0 0;
          color: #6b8083;
          font-size: 0.94rem;
          line-height: 1.5;
        }

        form {
          display: grid;
          gap: 9px;
        }

        label {
          margin-top: 6px;
          color: #12343a;
          font-size: 0.94rem;
          font-weight: 700;
        }

        input {
          width: 100%;
          min-height: 47px;
          padding: 0 14px;
          border: 1px solid #cbd8d5;
          border-radius: 11px;
          background: white;
          color: #12343a;
          font: inherit;
          font-size: 0.94rem;
        }

        input:focus {
          border-color: #17736d;
          outline: 3px solid rgb(23 115 109 / 14%);
        }

        button {
          min-height: 49px;
          margin-top: 12px;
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

        .loginMessage {
          margin: 7px 0 0;
          padding: 11px 13px;
          border-radius: 9px;
          background: #eaf4ee;
          color: #17634f;
          font-size: 0.9rem;
          line-height: 1.45;
        }

        .loginError {
          background: #fff0ee;
          color: #a32d24;
        }

        .loginSwitch {
          margin: 20px 0 0;
          color: #6b8083;
          font-size: 0.92rem;
          text-align: center;
        }

        .loginSwitch a {
          color: #075d58;
          font-weight: 750;
          text-decoration: none;
        }

        .loginSwitch a:hover {
          text-decoration: underline;
        }

        @media (max-width: 650px) {
          .loginAuthPage {
            min-height: auto;
            padding: 24px 13px;
          }

          .loginAuthCard {
            max-width: 470px;
            grid-template-columns: 1fr;
          }

          .loginVisual {
            min-height: 185px;
            padding: 21px;
          }

          .loginVisualCopy {
            padding: 20px 0 2px;
          }

          .loginVisualCopy h1 {
            font-size: 1.8rem;
          }

          .loginFlower {
            right: 8px;
            bottom: 3px;
            font-size: 5rem;
          }

          .loginFormPanel {
            padding: 28px 22px;
          }
        }
      `}</style>
    </main>
  );
}