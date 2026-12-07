import './App.css';

const quickLinks = [
  { icon: '♟', title: 'Tourist Registration', detail: 'Register your visit' },
  { icon: '▤', title: 'Borrowing Module', detail: 'Reserve facilities and equipment' },
  { icon: '⌖', title: 'Attraction Directory', detail: 'Explore places around Bulan' },
  { icon: '✉', title: 'Contact MTCAO', detail: 'Send an inquiry' },
];

function App() {
  return (
    <div className="portal">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">✿</span>
          <span>
            <strong>MTCAO</strong>
            <small>BULAN TOURISM PORTAL</small>
          </span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a href="#">Home</a>
          <a href="#">Borrowing</a>
          <a href="#">Register</a>
          <a href="#">Attractions</a>
          <a href="#">Contacts</a>
          <a href="#">Records</a>
          <button className="sign-in">SIGN IN</button>
        </nav>
      </header>

      <nav className="section-nav" aria-label="Portal sections">
        <a href="#">Citizens of Bulan</a>
        <a href="#">Attractions</a>
        <a href="#">Borrowing</a>
        <a href="#">Community Services</a>
      </nav>

      <main className="home-content">
        <section className="hero">
          <p className="hero-eyebrow">WELCOME TO BULAN</p>
          <h1>Explore the Beauty<br />of Bulan!</h1>
          <p>Discover local attractions, register your visit, and explore<br className="desktop-break" /> the facilities and services available to our community.</p>
          <div className="hero-actions">
            <a className="button button-orange" href="#">Register Arrival</a>
            <a className="button button-light" href="#">Explore Attractions</a>
          </div>
        </section>

        <section className="quick-access">
          <div className="section-heading">
            <h2>QUICK ACCESS</h2>
            <span>Services at a glance</span>
          </div>

          <div className="quick-grid">
            {quickLinks.map((link) => (
              <a className="quick-card" href="#" key={link.title}>
                <span className="quick-icon">{link.icon}</span>
                <span>
                  <strong>{link.title}</strong>
                  <small>{link.detail}</small>
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="plan-visit">
          <div>
            <h2>PLAN YOUR VISIT</h2>
            <p>Find visitor information, reserve community facilities, or browse points of interest around Bulan.</p>
          </div>
          <a className="button button-teal" href="#">View Records &amp; Reports</a>
        </section>

        <footer>
          MUNICIPAL TOURISM, CULTURE &amp; ARTS OFFICE · BULAN, SORSOGON
        </footer>
      </main>
    </div>
  );
}

export default App;