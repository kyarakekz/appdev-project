import Link from "next/link";
import Announcements from "../../Announcements.jsx";
import Contact from "../../Contact.jsx";
import PublicSummary from "../../PublicSummary.jsx";

const services = [
  {
    icon: "⌖",
    title: "Explore attractions",
    detail: "Discover places around Bulan.",
    href: "/attractions",
    action: "View attractions",
  },
  {
    icon: "▤",
    title: "Browse items and book",
    detail: "See available facilities and equipment.",
    href: "/borrowing",
    action: "Browse items",
  },
  {
    icon: "♟",
    title: "Register your visit",
    detail: "Submit your visitor information.",
    href: "/register",
    action: "Register",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="home-hero" id="home">
        <p className="home-eyebrow">WELCOME TO BULAN</p>
        <h1>Explore the beauty of Bulan</h1>
        <p className="home-intro">
          Discover local attractions, register your visit, and find community
          facilities and services.
        </p>

        <div className="home-actions">
          <Link className="button button-orange" href="/attractions">
            Explore attractions
          </Link>
          <Link className="button button-light" href="/borrowing">
            Browse items &amp; book
          </Link>
        </div>
      </section>

      <PublicSummary />
      <Announcements />

      <section
        className="home-panel scroll-mt-8"
        id="about"
        aria-labelledby="about-title"
      >
        <div className="panel-heading">
          <h2 id="about-title">About Us</h2>
          <span>Meet your local tourism office</span>
        </div>
        <p>
          The Municipal Tourism, Culture &amp; Arts Office of Bulan supports
          visitors and the community with local tourism information and
          services. This portal brings visitor registration, attraction
          information, facility borrowing, and office contact details together
          in one place.
        </p>
      </section>

      <section
        className="home-panel scroll-mt-8"
        id="services"
        aria-labelledby="services-title"
      >
        <div className="panel-heading">
          <h2 id="services-title">Services</h2>
          <span>Choose what you would like to do</span>
        </div>

        <div className="quick-grid">
          {services.map((service) => (
            <Link className="quick-card" href={service.href} key={service.title}>
              <span className="quick-icon" aria-hidden="true">
                {service.icon}
              </span>
              <span>
                <strong>{service.title}</strong>
                <small>{service.detail}</small>
                <small>{service.action} →</small>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="scroll-mt-8"
        id="contacts"
        aria-labelledby="contacts-title"
      >
        <h2 id="contacts-title" className="sr-only">
          Contacts
        </h2>
        <Contact />
      </section>
    </>
  );
}