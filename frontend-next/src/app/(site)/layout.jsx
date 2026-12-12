"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const publicLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/#about" },
  { label: "Services", href: "/#services" },
  { label: "Contacts", href: "/#contacts" },
];

const adminLinks = [
  { label: "Overview", href: "/admin" },
  { label: "Inventory", href: "/admin/items" },
  { label: "Attractions", href: "/admin/attractions" },
  { label: "Borrowing requests", href: "/admin/borrowing" },
  { label: "Announcements", href: "/admin/announcements" },
  { label: "Inquiries", href: "/admin/inquiries" },
  { label: "Records & reports", href: "/admin/reports" },
];

function isAdminPath(pathname) {
  const path = pathname.toLowerCase();
  return path.startsWith("/admin") || path.startsWith("/staff");
}

function isAdminLinkActive(pathname, href) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function SiteLayout({ children }) {
  const pathname = usePathname() || "/";
  const isAdminPage = isAdminPath(pathname);

  return (
    <div className="portal">
      <a className="skipLink" href="#main-content">
        Skip to content
      </a>

      <header className="siteHeader">
        {isAdminPage ? (
          <>
            <div className="topbar">
              <Link className="brand" href="/admin" aria-label="MTCAO admin home">
                <img
                  className="brandLogo"
                  width={48}
                  height={48}
                  src="/mtcao-logo.jpg"
                  alt="Bulan MTCAO logo"
                />
                <span className="brandCopy">
                  <strong>MTCAO</strong>
                  <small>BULAN TOURISM PORTAL</small>
                </span>
              </Link>

              <div className="headerActions">
                <span className="staffLabel">ADMINISTRATION</span>
                <Link className="publicButton" href="/">
                  View public portal <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>

            <nav className="adminNav" aria-label="Admin navigation">
              {adminLinks.map((link) => {
                const active = isAdminLinkActive(pathname, link.href);

                return (
                  <Link
                    className={active ? "adminNavActive" : ""}
                    href={link.href}
                    key={link.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </>
        ) : (
          <div className="topbar">
            <Link className="brand" href="/" aria-label="MTCAO home">
              <img
                className="brandLogo"
                  width={48}
                  height={48}
                src="/mtcao-logo.jpg"
                alt="Bulan MTCAO logo"
              />
              <span className="brandCopy">
                <strong>MTCAO</strong>
                <small>BULAN TOURISM PORTAL</small>
              </span>
            </Link>

            <nav className="publicNav" aria-label="Public navigation">
              {publicLinks.map((link) => (
                <Link href={link.href} key={link.href}>
                  {link.label}
                </Link>
              ))}
              <Link className="signInButton" href="/login">
                Sign in
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="siteMain" id="main-content">
        {children}
      </main>

      <footer className="siteFooter">
        MUNICIPAL TOURISM, CULTURE &amp; ARTS OFFICE · BULAN, SORSOGON
      </footer>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        .portal {
          width: min(100% - 28px, 1280px);
          min-height: calc(100vh - 24px);
          margin: 12px auto;
          overflow: hidden;
          border: 1px solid #e8e1cf;
          border-radius: 26px;
          background: #faf7e9;
          color: #18383d;
          box-shadow: 0 16px 44px rgb(41 53 43 / 7%);
        }

        .siteHeader {
          background: #fffefa;
        }

        .topbar {
          display: flex;
          min-height: 80px;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 12px 26px;
        }

        .brand {
          display: inline-flex;
          flex: 0 0 auto;
          align-items: center;
          gap: 11px;
          color: inherit;
          text-decoration: none;
        }

        .brandLogo {
          display: block;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          object-fit: cover;
        }

        .brandCopy {
          display: grid;
          gap: 3px;
        }

        .brandCopy strong {
          color: #10363b;
          font-size: 1.12rem;
          line-height: 1.1;
        }

        .brandCopy small {
          color: #718386;
          font-size: 0.61rem;
          letter-spacing: 0.13em;
          white-space: nowrap;
        }

        .publicNav,
        .headerActions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: clamp(11px, 1.7vw, 20px);
        }

        .publicNav a,
        .adminNav a {
          color: #345257;
          font-size: 0.84rem;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          transition:
            color 150ms ease,
            background 150ms ease;
        }

        .publicNav a:hover,
        .adminNav a:hover {
          color: #d96835;
        }

        .signInButton,
        .publicButton {
          display: inline-flex;
          min-height: 40px;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 0 16px;
          border-radius: 12px;
          background: #0b625d;
          color: #fff !important;
          font-size: 0.82rem !important;
          font-weight: 750 !important;
          text-decoration: none;
          box-shadow: 0 4px 10px rgb(11 98 93 / 12%);
        }

        .signInButton:hover,
        .publicButton:hover {
          background: #084f4b;
        }

        .staffLabel {
          color: #17736d;
          font-size: 0.68rem;
          font-weight: 800;
          letter-spacing: 0.14em;
          white-space: nowrap;
        }

        .adminNav {
          display: flex;
          min-height: 54px;
          align-items: center;
          gap: 5px;
          overflow-x: auto;
          padding: 7px 22px;
          border-top: 1px solid #f0ecdf;
          background: #fffefa;
          scrollbar-width: thin;
        }

        .adminNav a {
          display: inline-flex;
          min-height: 36px;
          flex: 0 0 auto;
          align-items: center;
          justify-content: center;
          padding: 0 12px;
          border-radius: 10px;
          color: #617578;
          font-size: 0.81rem;
        }

        .adminNav a.adminNavActive {
          background: #e8f2ee;
          color: #075d58;
        }

        .siteMain {
          min-height: 0;
          padding-bottom: 18px;
        }

        .siteFooter {
          padding: 17px 14px 20px;
          color: #849294;
          font-size: 0.67rem;
          letter-spacing: 0.055em;
          text-align: center;
        }

        .skipLink {
          position: absolute;
          z-index: 100;
          top: 8px;
          left: 8px;
          padding: 9px 12px;
          transform: translateY(-160%);
          border-radius: 8px;
          background: #fffefa;
          color: #075d58;
          font-size: 0.85rem;
        }

        .skipLink:focus {
          transform: translateY(0);
        }

        .brand:focus-visible,
        .publicNav a:focus-visible,
        .adminNav a:focus-visible,
        .publicButton:focus-visible {
          outline: 3px solid #ed793b;
          outline-offset: 3px;
        }

        @media (max-width: 850px) {
          .topbar {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
            padding: 16px 18px;
          }

          .publicNav {
            width: 100%;
            flex-wrap: wrap;
            justify-content: flex-start;
          }

          .headerActions {
            width: 100%;
            align-items: flex-start;
            flex-direction: column;
            justify-content: flex-start;
            gap: 10px;
          }

          .adminNav {
            padding-inline: 12px;
          }
        }

        @media (max-width: 560px) {
          .portal {
            width: calc(100% - 12px);
            margin: 6px auto;
            border-radius: 19px;
          }

          .brandLogo {
            width: 44px;
            height: 44px;
          }

          .publicNav {
            gap: 11px;
          }

          .publicNav a,
          .adminNav a {
            font-size: 0.78rem;
          }

          .adminNav a {
            padding-inline: 10px;
          }
        }
      `}</style>
    </div>
  );
}