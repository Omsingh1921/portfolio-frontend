import { useState, useEffect, useRef } from 'react'
import { subscribeToApiLatency, getLatestApiLatency, pingBackend } from '../services/api'
import ScrollReveal from './ScrollReveal'
import '../styles/BentoGrid.css'

export default function BentoEngineeringGrid() {
  const [latency, setLatency] = useState(getLatestApiLatency())
  const [isPinging, setIsPinging] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  useEffect(() => {
    return subscribeToApiLatency(setLatency)
  }, [])

  const handleManualPing = async () => {
    setIsPinging(true)
    await pingBackend()
    setTimeout(() => setIsPinging(false), 400)
  }

  const sampleEndpointCode = `@RestController
@RequestMapping("/api/v1/sales")
@PreAuthorize("hasAnyRole('ADMIN', 'SALES_MANAGER')")
public class SalesController {

    private final SalesService salesService;
    private final DataScopeService dataScope;

    @GetMapping("/revenue")
    public ResponseEntity<ApiResponse<RevenueDto>> getMetrics(
            @AuthenticationPrincipal UserPrincipal user) {
        Set<Long> accessibleIds = dataScope.resolveSubtree(user.getId());
        return ResponseEntity.ok(ApiResponse.ok(salesService.compute(accessibleIds)));
    }
}`

  const handleCopyCode = () => {
    navigator.clipboard.writeText(sampleEndpointCode)
    setCopiedCode(true)
    setTimeout(() => setCopiedCode(false), 2000)
  }

  return (
    <section id="ecosystem" className="bento-section" aria-label="Engineering Architecture & Bento Grid">
      <span id="skills" style={{ position: 'absolute', top: '-90px', visibility: 'hidden' }} aria-hidden="true" />
      <div className="container">
        {/* Section Header */}
        <ScrollReveal className="section-header">
          <div className="section-label-badge">
            <span className="section-label-dot" />
            <span className="section-label-text">ENGINEERING ECOSYSTEM & ARCHITECTURE</span>
          </div>
          <h2 className="section-heading">ENTERPRISE TECHNICAL STACK</h2>
          <p className="section-subheading">
            A cohesive architecture combining high-throughput Java Spring Boot backends, strict security boundaries,
            and reactive client applications.
          </p>
        </ScrollReveal>

        {/* Bento Grid Canvas */}
        <div className="bento-grid">
          {/* ====================================================================
              TILE 1: Large Core Java & Spring Boot Engine (2 Cols, 2 Rows)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-featured">
            <div className="bento-tile-badge">
              <span className="bento-pulse-dot neon-cyan" />
              <span>CORE BACKEND ENGINE</span>
            </div>

            <div className="bento-card-main-content">
              <h3 className="bento-tile-title">Java 21 LTS &amp; Spring Boot 3 Architecture</h3>
              <p className="bento-tile-desc">
                Engineered with strict separation of concerns across a 7-layer pipeline: REST Controllers,
                DTO validation, service transaction boundaries (<code className="bento-inline-code">@Transactional</code>),
                Spring Data JPA repositories, and MySQL relational persistence.
              </p>

              {/* Code Snippet Box with Syntax Highlight */}
              <div className="bento-code-box">
                <div className="bento-code-header">
                  <div className="bento-window-dots">
                    <span className="dot red" />
                    <span className="dot yellow" />
                    <span className="dot green" />
                  </div>
                  <span className="bento-code-filename">SalesController.java</span>
                  <button
                    type="button"
                    className="bento-copy-btn"
                    onClick={handleCopyCode}
                    aria-label="Copy Code Snippet"
                  >
                    {copiedCode ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="bento-code-pre">
                  <code>{sampleEndpointCode}</code>
                </pre>
              </div>

              {/* Core Skill Chips */}
              <div className="bento-tags-row">
                <span className="bento-tag">Java 21</span>
                <span className="bento-tag">Spring Boot 3.3.4</span>
                <span className="bento-tag">Spring MVC</span>
                <span className="bento-tag">Spring Security 6</span>
                <span className="bento-tag">Hibernate ORM</span>
                <span className="bento-tag">Spring Data JPA</span>
                <span className="bento-tag">RESTful APIs</span>
              </div>
            </div>
          </BentoTile>

          {/* ====================================================================
              TILE 2: Real-Time Spring Boot API Health & Telemetry (1 Col, 1 Row)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-telemetry">
            <div className="bento-tile-header">
              <div className="bento-tile-badge">
                <span className={`bento-pulse-dot ${latency.isOnline ? 'online' : 'offline'}`} />
                <span>LIVE TELEMETRY</span>
              </div>
              <button
                type="button"
                className={`bento-ping-btn ${isPinging ? 'pinging' : ''}`}
                onClick={handleManualPing}
                title="Ping backend to calculate round-trip latency"
                aria-label="Re-test backend ping"
              >
                ↻ Ping
              </button>
            </div>

            <div className="bento-telemetry-body">
              <div className="bento-metric-hero">
                <span className="bento-metric-number">
                  {latency.isOnline ? `${latency.latencyMs}` : 'OFF'}
                </span>
                <span className="bento-metric-unit">{latency.isOnline ? 'ms' : 'LINE'}</span>
              </div>

              <div className="bento-telemetry-details">
                <div className="bento-tel-row">
                  <span className="bento-tel-key">Server Execution:</span>
                  <span className="bento-tel-val">{latency.serverTimeMs || '2.50ms'}</span>
                </div>
                <div className="bento-tel-row">
                  <span className="bento-tel-key">Framework:</span>
                  <span className="bento-tel-val">Spring Boot 3.3</span>
                </div>
                <div className="bento-tel-row">
                  <span className="bento-tel-key">Header:</span>
                  <span className="bento-tel-val">X-Response-Time</span>
                </div>
              </div>
            </div>

            <span className="bento-tile-footer-note">
              Microsecond execution timing injected via ResponseBodyAdvice &amp; Filter.
            </span>
          </BentoTile>

          {/* ====================================================================
              TILE 3: Algorithmic Problem Solving & LeetCode (1 Col, 1 Row)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-leetcode">
            <div className="bento-tile-badge">
              <span className="bento-pulse-dot neon-amber" />
              <span>DATA STRUCTURES</span>
            </div>

            <div className="bento-leetcode-body">
              <div className="bento-metric-hero amber">
                <span className="bento-metric-number">100+</span>
                <span className="bento-metric-unit">Solved</span>
              </div>
              <h4 className="bento-leetcode-title">LeetCode Algorithms in Java</h4>
              <p className="bento-leetcode-desc">
                Disciplined problem solving focusing on algorithmic complexity, optimal time bounds, and spatial constraints.
              </p>

              <div className="bento-dsa-pills">
                <span className="dsa-pill">Graphs</span>
                <span className="dsa-pill">Trees</span>
                <span className="dsa-pill">Heaps</span>
                <span className="dsa-pill">Tries</span>
                <span className="dsa-pill">Hashing</span>
                <span className="dsa-pill">DP</span>
                <span className="dsa-pill">Recursion</span>
              </div>
            </div>
          </BentoTile>

          {/* ====================================================================
              TILE 4: 7-Layer Decoupled Architecture Pipeline (2 Cols, 1 Row)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-pipeline">
            <div className="bento-tile-badge">
              <span className="bento-pulse-dot neon-purple" />
              <span>PIPELINE GOVERNANCE</span>
            </div>

            <h4 className="bento-pipeline-title">Decoupled 7-Layer Execution Architecture</h4>
            <div className="bento-pipeline-flow">
              <div className="pipeline-step">
                <span className="step-num">01</span>
                <span className="step-name">Client SPA</span>
                <span className="step-sub">React 19 + Vite</span>
              </div>
              <span className="pipeline-arrow">→</span>
              <div className="pipeline-step">
                <span className="step-num">02</span>
                <span className="step-name">Security Gate</span>
                <span className="step-sub">JWT Filter &amp; BCrypt</span>
              </div>
              <span className="pipeline-arrow">→</span>
              <div className="pipeline-step">
                <span className="step-num">03</span>
                <span className="step-name">Controllers</span>
                <span className="step-sub">DTO &amp; @Valid</span>
              </div>
              <span className="pipeline-arrow">→</span>
              <div className="pipeline-step">
                <span className="step-num">04</span>
                <span className="step-name">Service Layer</span>
                <span className="step-sub">DataScopeService</span>
              </div>
              <span className="pipeline-arrow">→</span>
              <div className="pipeline-step">
                <span className="step-num">05</span>
                <span className="step-name">Persistence</span>
                <span className="step-sub">Spring Data JPA</span>
              </div>
              <span className="pipeline-arrow">→</span>
              <div className="pipeline-step">
                <span className="step-num">06</span>
                <span className="step-name">Relational DB</span>
                <span className="step-sub">MySQL 8 InnoDB</span>
              </div>
            </div>
          </BentoTile>

          {/* ====================================================================
              TILE 5: Dynamic RBAC & DataScope Governance (1 Col, 1 Row)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-security">
            <div className="bento-tile-badge">
              <span className="bento-pulse-dot neon-green" />
              <span>SECURITY &amp; RBAC</span>
            </div>

            <h4 className="bento-tile-sub-title">Recursive Data Scoping</h4>
            <p className="bento-tile-sub-desc">
              <code className="bento-inline-code">DataScopeService</code> resolves organizational reporting trees at the query level,
              preventing cross-team data leaks while granting administrators global visibility.
            </p>

            <ul className="bento-check-list">
              <li>Stateless Dual-Token JWT (15m/7d)</li>
              <li>Single-Use Refresh Token Rotation</li>
              <li>Method-Level <code className="bento-inline-code">@PreAuthorize</code></li>
              <li>Immutable Security Audit Ledger</li>
            </ul>
          </BentoTile>

          {/* ====================================================================
              TILE 6: Modern React 19 Frontend Engineering (1 Col, 1 Row)
              ==================================================================== */}
          <BentoTile className="bento-tile bento-tile-react">
            <div className="bento-tile-badge">
              <span className="bento-pulse-dot neon-blue" />
              <span>CLIENT ARCHITECTURE</span>
            </div>

            <h4 className="bento-tile-sub-title">Modern React 19 Client</h4>
            <p className="bento-tile-sub-desc">
              High-performance single page application engineered with modular components, zero-FOUC theme hydration,
              and automated Axios 401 re-authentication interceptors.
            </p>

            <div className="bento-react-metrics">
              <div className="react-metric-box">
                <span className="metric-bold">738ms</span>
                <span className="metric-label">Vite Build</span>
              </div>
              <div className="react-metric-box">
                <span className="metric-bold">0</span>
                <span className="metric-label">Linter Warnings</span>
              </div>
              <div className="react-metric-box">
                <span className="metric-bold">100%</span>
                <span className="metric-label">Vanilla CSS Tokens</span>
              </div>
            </div>
          </BentoTile>
        </div>
      </div>
    </section>
  )
}

/**
 * BentoTile Helper with Mouse-Following Spotlight Border Gradient
 * (Implementation from @sl_tech_journal's 3D Hover Reveal)
 */
function BentoTile({ children, className = '' }) {
  const tileRef = useRef(null)

  const handleMouseMove = (e) => {
    if (!tileRef.current) return
    const rect = tileRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    tileRef.current.style.setProperty('--mouse-x', `${x}px`)
    tileRef.current.style.setProperty('--mouse-y', `${y}px`)
  }

  return (
    <div
      ref={tileRef}
      className={`bento-card-wrapper ${className}`}
      onMouseMove={handleMouseMove}
    >
      <div className="bento-spotlight-border" aria-hidden="true" />
      <div className="bento-card-inner">{children}</div>
    </div>
  )
}
