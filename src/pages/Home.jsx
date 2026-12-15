import VenusHero from '../components/VenusHero'
import About from '../components/About'
import Skills from '../components/Skills'
import Projects from '../components/Projects'
import Experience from '../components/Experience'
import Education from '../components/Education'
import Contact from '../components/Contact'
import '../styles/VenusPortfolio.css'
import '../styles/MobilePortfolio.css'

export default function Home() {
  return (
    <div className="home-page venus-home">
      <VenusHero />

      <section className="venus-facts" aria-label="Technical focus">
        <div className="venus-container venus-facts-grid">
          <div className="venus-fact"><span className="venus-fact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><polyline points="8 6 2 12 8 18" /><polyline points="16 6 22 12 16 18" /><line x1="14" y1="4" x2="10" y2="20" /></svg></span><strong>Java 21</strong><span className="venus-fact-caption">Core language</span></div>
          <div className="venus-fact"><span className="venus-fact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20.5 3.5C12 3.5 6 5.5 4 11c-1.4 3.8 1.4 7 5 7 5.5 0 8-6 11.5-14.5Z" /><path d="M4 21c3-6 7-8.5 13-11" /></svg></span><strong>Spring Boot</strong><span className="venus-fact-caption">Backend framework</span></div>
          <div className="venus-fact"><span className="venus-fact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 16 9 5 9-5" /></svg></span><strong>REST APIs</strong><span className="venus-fact-caption">Service design</span></div>
          <div className="venus-fact"><span className="venus-fact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" /><ellipse cx="12" cy="12" rx="10" ry="4.2" /><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4.2" transform="rotate(120 12 12)" /></svg></span><strong>React</strong><span className="venus-fact-caption">Frontend applications</span></div>
        </div>

        <div className="mobile-only-expertise">
          <div className="section-label-badge mobile-expertise-pill">
            <span className="section-label-dot" />
            <span className="section-label-text">WHAT I WORK ON</span>
          </div>
          <h2 className="section-heading">Engineering <em>Expertise</em></h2>
          <p className="section-subheading">
            Practical engineering, from API design to full-stack applications with a focus on security, performance, and scalability.
          </p>
          <div className="mobile-expertise-list">
            <a className="mobile-expertise-card" href="#skills">
              <span className="mobile-expertise-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
              </span>
              <span className="mobile-expertise-copy">
                <strong>Backend Development</strong>
                <span>Java, Spring Boot, REST APIs, layered architecture, and clean backend services.</span>
              </span>
              <span className="mobile-expertise-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="mobile-expertise-card" href="#projects">
              <span className="mobile-expertise-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /></svg>
              </span>
              <span className="mobile-expertise-copy">
                <strong>Secure Applications</strong>
                <span>JWT authentication, RBAC, and protected workflows using Spring Security.</span>
              </span>
              <span className="mobile-expertise-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="mobile-expertise-card" href="#projects">
              <span className="mobile-expertise-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></svg>
              </span>
              <span className="mobile-expertise-copy">
                <strong>Full-Stack Products</strong>
                <span>React interfaces connected to robust Spring Boot APIs and relational data.</span>
              </span>
              <span className="mobile-expertise-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <Skills />
      <About />
      <Projects />
      <Experience />
      <Education />
      <Contact />
    </div>
  )
}
