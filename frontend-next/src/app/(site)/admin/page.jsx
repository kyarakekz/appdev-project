"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

const sections = [
  {
    number: "01",
    title: "Inventory",
    description: "Add and update facilities and equipment available to borrow.",
    href: "/admin/items",
    icon: "▤",
  },
  {
    number: "02",
    title: "Attractions",
    description: "Manage attraction details, descriptions, and photos.",
    href: "/admin/attractions",
    icon: "⌖",
  },
  {
    number: "03",
    title: "Borrowing requests",
    description: "Review requests and manage their status.",
    href: "/admin/borrowing",
    icon: "↗",
  },
  {
    number: "04",
    title: "Announcements",
    description: "Publish visitor updates and set their expiry dates.",
    href: "/admin/announcements",
    icon: "▣",
  },
  {
    number: "05",
    title: "Records & reports",
    description: "Review visitor activity and borrowing records.",
    href: "/admin/reports",
    icon: "▥",
  },
];

const metrics = [
  {
    key: "active_items",
    label: "Active items",
    candidates: ["active_items", "items_count", "total_items"],
    icon: "▤",
  },
  {
    key: "tourist_spots",
    label: "Tourist spots",
    candidates: ["tourist_spots", "tourist_spots_count", "spots_count"],
    icon: "⌖",
  },
  {
    key: "pending_borrowings",
    label: "Pending requests",
    candidates: [
      "pending_borrowings",
      "pending_requests",
      "pending_borrowings_count",
    ],
    icon: "◷",
  },
  {
    key: "overdue_borrowings",
    label: "Overdue borrowings",
    candidates: ["overdue_borrowings", "overdue_count"],
    icon: "!",
  },
  {
    key: "visits_today",
    label: "Visits today",
    candidates: ["visits_today", "tourist_visits_today"],
    icon: "♟",
  },
];

function getMetricValue(summary, candidates) {
  for (const key of candidates) {
    if (summary?.[key] !== undefined && summary?.[key] !== null) {
      return summary[key];
    }
  }

  return null;
}

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null);
  const [userName, setUserName] = useState("MTCAO staff");
  const [loadState, setLoadState] = useState("loading");
  const [loadMessage, setLoadMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      const token = localStorage.getItem("auth_token");
      const savedUser = localStorage.getItem("auth_user");

      if (savedUser) {
        try {
          const user = JSON.parse(savedUser);
          if (user?.name) setUserName(user.name);
        } catch {
          // Ignore invalid saved user data and keep the default greeting.
        }
      }

      if (!token) {
        setLoadState("unavailable");
        setLoadMessage("Sign in to load live dashboard totals.");
        return;
      }

      try {
        const response = await fetch(`${API_URL}/dashboard`, {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            result.message ||
              (response.status === 401
                ? "Your session may have expired. Sign in again to load totals."
                : "Dashboard totals could not be loaded.")
          );
        }

        if (!cancelled) {
          setSummary(result.data || result);
          setLoadState("loaded");
          setLoadMessage("");
        }
      } catch (error) {
        if (!cancelled) {
          setLoadState("unavailable");
          setLoadMessage(
            error.message ||
              "Could not connect to Laravel. The management links are still available."
          );
        }
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="adminDashboard">
      <section className="dashboardIntro">
        <div>
          <p className="eyebrow">MUNICIPAL TOURISM, CULTURE &amp; ARTS OFFICE</p>
          <h1>Admin dashboard</h1>
          <p className="introText">
            Welcome, {userName}. Manage portal content and visitor services
            from here.
          </p>
        </div>

        <Link className="portalButton" href="/">
          View public portal <span aria-hidden="true">↗</span>
        </Link>
      </section>

      <section className="welcomePanel">
        <div className="welcomeCopy">
          <p className="welcomeEyebrow">BULAN · SORSOGON</p>
          <h2>What would you like to manage?</h2>
          <p>
            Choose a section to update the information and services available
            to visitors.
          </p>
        </div>
        <span className="welcomeFlower" aria-hidden="true">
          ✿
        </span>
      </section>

      <section className="overviewSection" aria-labelledby="overview-title">
        <div className="sectionHeading">
          <div>
            <p className="eyebrow">AT A GLANCE</p>
            <h2 id="overview-title">Portal overview</h2>
          </div>
          <span className="liveLabel">
            <span className={loadState === "loaded" ? "liveDot" : "idleDot"} />
            {loadState === "loaded" ? "Live data" : "Dashboard summary"}
          </span>
        </div>

        {loadState === "unavailable" && (
          <p className="notice" role="status">
            {loadMessage}
          </p>
        )}

        <div className="metricsGrid">
          {metrics.map((metric) => {
            const value =
              loadState === "loading"
                ? "…"
                : getMetricValue(summary, metric.candidates);

            return (
              <article className="metricCard" key={metric.key}>
                <div className="metricTop">
                  <span className="metricIcon" aria-hidden="true">
                    {metric.icon}
                  </span>
                  <span className="metricLabel">{metric.label}</span>
                </div>
                <strong className="metricValue">
                  {value === null ? "—" : value}
                </strong>
              </article>
            );
          })}
        </div>
      </section>

      <section
        className="managementSection"
        aria-labelledby="management-title"
      >
        <div className="sectionHeading">
          <div>
            <p className="eyebrow">PORTAL MANAGEMENT</p>
            <h2 id="management-title">Management sections</h2>
          </div>
          <span className="staffLabel">Staff access</span>
        </div>

        <div className="managementGrid">
          {sections.map((section) => (
            <Link
              className="managementCard"
              href={section.href}
              key={section.number}
            >
              <div className="cardTop">
                <span className="sectionIcon" aria-hidden="true">
                  {section.icon}
                </span>
                <span className="cardNumber">{section.number}</span>
              </div>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

              <span className="cardAction">
                Open section <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <style jsx>{`
        .adminDashboard {
          width: min(100% - 48px, 1120px);
          margin: 0 auto;
          padding: 38px 0 54px;
          color: #12343a;
        }

        .dashboardIntro,
        .sectionHeading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 22px;
        }

        .dashboardIntro {
          margin-bottom: 30px;
        }

        .eyebrow {
          margin: 0 0 9px;
          color: #17736d;
          font-size: 0.73rem;
          font-weight: 800;
          letter-spacing: 0.16em;
        }

        h1 {
          margin: 0;
          color: #102e35;
          font-size: clamp(2rem, 4vw, 2.65rem);
          font-weight: 650;
          line-height: 1.12;
        }

        .introText {
          margin: 10px 0 0;
          color: #667f83;
          font-size: 1rem;
          line-height: 1.6;
        }

        .portalButton {
          display: inline-flex;
          min-height: 50px;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          gap: 9px;
          padding: 0 18px;
          border: 1px solid #d9d2bd;
          border-radius: 14px;
          background: #fffefa;
          color: #0d625d;
          font-weight: 750;
          text-decoration: none;
          transition:
            transform 160ms ease,
            box-shadow 160ms ease;
        }

        .portalButton:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgb(25 61 60 / 10%);
        }

        .welcomePanel {
          position: relative;
          display: flex;
          min-height: 205px;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          overflow: hidden;
          margin-bottom: 30px;
          padding: 32px 40px;
          border-radius: 26px;
          background: linear-gradient(110deg, #19746e, #76b8b8);
          color: white;
        }

        .welcomeCopy {
          max-width: 720px;
        }

        .welcomeEyebrow {
          margin: 0 0 15px;
          color: #ffe1a8;
          font-size: 0.75rem;
          font-weight: 800;
          letter-spacing: 0.16em;
        }

        .welcomePanel h2 {
          margin: 0;
          font-size: clamp(1.65rem, 3.4vw, 2.15rem);
          font-weight: 600;
          line-height: 1.2;
        }

        .welcomeCopy > p:last-child {
          max-width: 660px;
          margin: 13px 0 0;
          color: #f3fbf8;
          font-size: 1rem;
          line-height: 1.6;
        }

        .welcomeFlower {
          flex: 0 0 auto;
          color: rgb(255 255 255 / 34%);
          font-size: clamp(5rem, 10vw, 7rem);
          line-height: 1;
        }

        .overviewSection,
        .managementSection {
          margin-bottom: 28px;
          padding: 27px;
          border: 1px solid #e1dac7;
          border-radius: 25px;
          background: #fffefa;
          box-shadow: 0 10px 28px rgb(57 61 45 / 4%);
        }

        .sectionHeading {
          margin-bottom: 21px;
        }

        .sectionHeading .eyebrow {
          margin-bottom: 7px;
        }

        .sectionHeading h2 {
          margin: 0;
          color: #12343a;
          font-size: clamp(1.45rem, 3vw, 1.8rem);
          font-weight: 600;
        }

        .liveLabel {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #718588;
          font-size: 0.85rem;
          white-space: nowrap;
        }

        .liveDot,
        .idleDot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #218365;
        }

        .idleDot {
          background: #c58b43;
        }

        .notice {
          margin: 0 0 16px;
          padding: 12px 15px;
          border-radius: 12px;
          background: #f5f1e4;
          color: #665936;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .metricsGrid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }

        .metricCard {
          min-height: 112px;
          padding: 17px;
          border: 1px solid #e7dfca;
          border-radius: 17px;
          background: #f8f4e6;
        }

        .metricTop {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .metricIcon {
          color: #e86f36;
          font-size: 1rem;
          font-weight: 800;
        }

        .metricLabel {
          color: #6d8183;
          font-size: 0.75rem;
          font-weight: 650;
          line-height: 1.35;
        }

        .metricValue {
          display: block;
          margin-top: 13px;
          color: #12343a;
          font-size: 1.8rem;
          font-weight: 750;
          line-height: 1;
        }

        .staffLabel {
          color: #718588;
          font-size: 0.9rem;
        }

        .managementGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 14px;
        }

        .managementCard {
          display: flex;
          min-height: 185px;
          flex-direction: column;
          padding: 21px;
          border: 1px solid #e5decb;
          border-radius: 19px;
          background: #fffefa;
          color: inherit;
          text-decoration: none;
          transition:
            transform 160ms ease,
            border-color 160ms ease,
            box-shadow 160ms ease;
        }

        .managementCard:hover {
          transform: translateY(-3px);
          border-color: #a9ccc4;
          box-shadow: 0 10px 22px rgb(18 52 58 / 8%);
        }

        .managementCard:focus-visible,
        .portalButton:focus-visible {
          outline: 3px solid #ed793b;
          outline-offset: 4px;
        }

        .cardTop {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .sectionIcon {
          display: grid;
          width: 38px;
          height: 38px;
          place-items: center;
          border-radius: 12px;
          background: #e8f2ee;
          color: #0e6b65;
          font-size: 1.15rem;
          font-weight: 800;
        }

        .cardNumber {
          color: #e86f36;
          font-size: 0.85rem;
          font-weight: 800;
          letter-spacing: 0.08em;
        }

        .managementCard h3 {
          margin: 17px 0 6px;
          color: #12343a;
          font-size: 1.15rem;
          font-weight: 700;
        }

        .managementCard > p {
          margin: 0;
          color: #6b8083;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .cardAction {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          margin-top: auto;
          padding-top: 15px;
          color: #0e6b65;
          font-size: 0.88rem;
          font-weight: 750;
        }

        @media (max-width: 900px) {
          .metricsGrid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        @media (max-width: 650px) {
          .adminDashboard {
            width: min(100% - 28px, 1120px);
            padding: 27px 0 38px;
          }

          .dashboardIntro {
            align-items: flex-start;
            flex-direction: column;
          }

          .welcomePanel {
            min-height: unset;
            padding: 27px 23px;
          }

          .welcomeFlower {
            display: none;
          }

          .overviewSection,
          .managementSection {
            padding: 21px 17px;
          }

          .sectionHeading {
            align-items: flex-start;
            flex-direction: column;
            gap: 10px;
          }

          .metricsGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .managementGrid {
            grid-template-columns: 1fr;
          }

          .managementCard {
            min-height: 165px;
          }
        }
      `}</style>
    </main>
  );
}