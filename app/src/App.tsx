import { useState } from 'react'
import './App.css'

const creator = 'Mohd Khairul Ridhuan bin Mohd Fadzil'
const generatedOn = new Intl.DateTimeFormat('en-MY', { dateStyle: 'long' }).format(new Date())

const evidence = [
  {
    id: 'realised-fdi',
    title: 'Realised foreign direct investment',
    period: 'Not stated — verification pending',
    definition:
      'Cross-border investment recorded as FDI in official statistics. Use the linked DOSM release for the applicable period and methodology.',
    source: 'Department of Statistics Malaysia (DOSM)',
    href: 'https://www.dosm.gov.my/portal-main/release-subthemes/external-sector',
  },
  {
    id: 'approved-investment',
    title: 'Approved investments',
    period: 'Not stated — verification pending',
    definition:
      'Investment projects approved by the investment authority. Approval is not evidence that investment has been realised.',
    source: 'Malaysian Investment Development Authority (MIDA)',
    href: 'https://www.mida.gov.my/',
  },
  {
    id: 'electronics',
    title: 'Electrical & electronics sector context',
    period: 'Not stated — verification pending',
    definition:
      'Sector information for electrical and electronics, including semiconductor-related activity. No market size or ranking is asserted here.',
    source: 'MIDA — Electrical & Electronics',
    href: 'https://www.mida.gov.my/industries/manufacturing/electrical-electronics/',
  },
]

const gateNames = [
  {
    id: 'commercial',
    title: 'Commercial',
    description: 'Demand, competitive position, unit economics and offtake evidence.',
  },
  {
    id: 'regulatory',
    title: 'Regulatory',
    description: 'Applicable permits, approvals, tax treatment and compliance evidence.',
  },
  {
    id: 'integrity',
    title: 'Counterparty integrity',
    description: 'Ownership, beneficial owners, sanctions and integrity due diligence.',
  },
  {
    id: 'resilience',
    title: 'Operational resilience',
    description: 'Site, talent, utilities, supply chain and continuity planning.',
  },
  {
    id: 'mutual-value',
    title: 'Mutual value',
    description: 'Local capability, supplier participation and durable shared outcomes.',
  },
]

type GateStatus = 'Not assessed' | 'Evidence needed' | 'Under review' | 'Concern identified' | 'User marked complete'

const gateStatuses: GateStatus[] = [
  'Not assessed',
  'Evidence needed',
  'Under review',
  'Concern identified',
  'User marked complete',
]

function formatRmMillions(value: number) {
  return `RM ${value.toLocaleString('en-MY', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} million`
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [capitalInput, setCapitalInput] = useState('500')
  const [procurementInput, setProcurementInput] = useState('35')
  const [gates, setGates] = useState<Record<string, GateStatus>>(
    Object.fromEntries(gateNames.map(({ id }) => [id, 'Not assessed'])) as Record<string, GateStatus>,
  )

  const capital = Number(capitalInput)
  const procurementShare = Number(procurementInput)
  const validCapital = Number.isFinite(capital) && capital > 0
  const validProcurement = procurementInput.trim() !== '' && Number.isFinite(procurementShare) && procurementShare >= 0 && procurementShare <= 100
  const localProcurement = validCapital && validProcurement ? capital * (procurementShare / 100) : null
  const nonLocalProcurement = localProcurement === null ? null : capital - localProcurement
  const assessedCount = Object.values(gates).filter((status) => status !== 'Not assessed').length
  const unresolvedEvidence = evidence

  function updateGate(id: string, value: GateStatus) {
    setGates((current) => ({ ...current, [id]: value }))
  }

  function closeMenu() {
    setMenuOpen(false)
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="wordmark" href="#home" aria-label="Malaysia Investment Lab home" onClick={closeMenu}>
          <span className="wordmark-mark" aria-hidden="true">M<span>.</span></span>
          <span className="wordmark-copy">MALAYSIA<br /><b>INVESTMENT LAB</b></span>
        </a>
        <button
          className="menu-toggle"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="sr-only">{menuOpen ? 'Close navigation' : 'Open navigation'}</span>
          <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
        </button>
        <nav id="primary-navigation" className={menuOpen ? 'primary-nav is-open' : 'primary-nav'} aria-label="Primary navigation">
          <a href="#overview" onClick={closeMenu}>Overview</a>
          <a href="#scenario" onClick={closeMenu}>Scenario lab</a>
          <a href="#governance" onClick={closeMenu}>Governance</a>
          <a href="#about" onClick={closeMenu}>About</a>
          <a className="nav-cta" href="#brief" onClick={closeMenu}>Decision brief <span aria-hidden="true">↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <p className="eyebrow"><span className="eyebrow-line" /> INVESTMENT DECISION SUPPORT · MALAYSIA</p>
            <h1>Malaysia investment<br /><em>decision lab.</em></h1>
            <p className="hero-lede">
              Review official evidence, test transparent project assumptions, and record
              due-diligence questions in one auditable workspace.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#scenario">Open scenario model <span aria-hidden="true">↓</span></a>
              <a className="text-link" href="#overview">Review evidence registry <span aria-hidden="true">↗</span></a>
            </div>
            <p className="hero-byline">Created by <b>{creator}</b><br />Researcher, Concept Creator &amp; Developer</p>
          </div>
          <aside className="hero-panel" aria-label="Decision workflow summary">
            <div className="hero-panel-heading"><span>WORKSPACE AT A GLANCE</span><span className="workspace-badge">PROTOTYPE</span></div>
            <a className="workflow-row" href="#overview">
              <span className="workflow-index">01</span>
              <span><b>Evidence registry</b><small>{unresolvedEvidence.length} source records · verification pending</small></span>
              <span className="workflow-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="workflow-row" href="#scenario">
              <span className="workflow-index">02</span>
              <span><b>Scenario model</b><small>Editable assumptions · live arithmetic</small></span>
              <span className="workflow-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="workflow-row" href="#governance">
              <span className="workflow-index">03</span>
              <span><b>Governance review</b><small>{assessedCount} of 5 gates updated</small></span>
              <span className="workflow-arrow" aria-hidden="true">↗</span>
            </a>
            <a className="workflow-report-link" href="#brief">Prepare an investor decision brief <span aria-hidden="true">→</span></a>
          </aside>
          <div className="hero-bottom">
            <span>Independent innovation prototype · not government-affiliated</span>
            <span>WORKSPACE OVERVIEW <span aria-hidden="true">↓</span></span>
          </div>
        </section>

        <section className="intro-band" aria-label="Platform principles">
          <p>BETTER QUESTIONS.<br /><b>STRONGER DECISIONS.</b></p>
          <p>This prototype separates official evidence from user-defined assumptions — so you can see what is known, what is modelled, and what still needs to be verified.</p>
          <span className="band-index">M.I.L <i>—</i> 01</span>
        </section>

        <section className="content-section overview-section" id="overview">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="section-number">01</span> INVESTMENT OVERVIEW</p>
              <h2>Start with what<br />we can <em>evidence.</em></h2>
            </div>
            <p className="section-intro">No fabricated headlines. No conflating announced projects with realised investment. Every indicator belongs to a source, a period and a definition.</p>
          </div>

          <div className="evidence-notice">
            <span className="notice-icon" aria-hidden="true">i</span>
            <p><b>Evidence status</b> — Official source links are provided below. Numeric values are intentionally withheld while source-period and methodology checks are pending.</p>
          </div>

          <div className="registry-header">
            <div><span className="registry-kicker">MALAYSIA · EVIDENCE REGISTRY</span><h3>Signals worth verifying</h3></div>
            <span className="registry-count">03 <small>INDICATORS</small></span>
          </div>
          <div className="evidence-table" role="table" aria-label="Investment evidence registry">
            <div className="evidence-row evidence-head" role="row">
              <span role="columnheader">INDICATOR / DEFINITION</span>
              <span role="columnheader">DATA PERIOD</span>
              <span role="columnheader">SOURCE</span>
              <span role="columnheader">STATUS</span>
            </div>
            {evidence.map((item, index) => (
              <div className="evidence-row" role="row" key={item.id}>
                <div className="indicator-cell" role="cell">
                  <span className="row-index">0{index + 1}</span>
                  <div><h4>{item.title}</h4><p>{item.definition}</p></div>
                </div>
                <span className="period-cell" role="cell">{item.period}</span>
                <a className="source-link" href={item.href} target="_blank" rel="noreferrer" role="cell">{item.source} <span aria-hidden="true">↗</span></a>
                <span className="verification-status" role="cell"><span /> Verification pending</span>
              </div>
            ))}
          </div>
          <p className="registry-footnote">Approved investment and realised foreign direct investment are different measures. An approval does not establish that capital has been deployed.</p>
        </section>

        <section className="scenario-section" id="scenario">
          <div className="content-section scenario-inner">
            <div className="section-heading scenario-heading">
              <div>
                <p className="eyebrow"><span className="section-number">02</span> HYPOTHETICAL SCENARIO LAB</p>
                <h2>Model the inputs.<br /><em>Not the outcome.</em></h2>
              </div>
              <p className="section-intro">Illustrate the procurement footprint of a hypothetical semiconductor project. Adjust the assumptions; the arithmetic updates instantly.</p>
            </div>
            <div className="scenario-card">
              <div className="scenario-controls">
                <div className="scenario-card-label"><span className="scenario-symbol" aria-hidden="true">◈</span> SEMICONDUCTOR FACILITY <span className="hypothetical-tag">HYPOTHETICAL</span></div>
                <label className="input-label" htmlFor="capital-input">Indicative project capital <span>RM MILLION</span></label>
                <div className="input-wrap">
                  <span aria-hidden="true">RM</span>
                  <input id="capital-input" type="number" min="0.1" step="10" inputMode="decimal" value={capitalInput} onChange={(event) => setCapitalInput(event.target.value)} aria-describedby="capital-help" />
                  <span className="input-unit">M</span>
                </div>
                <p className="field-help" id="capital-help">User assumption only. Not a project estimate or investment commitment.</p>

                <label className="input-label procurement-label" htmlFor="procurement-input">Local procurement assumption <span>0–100%</span></label>
                <div className="range-wrap">
                  <input id="procurement-input" type="range" min="0" max="100" step="1" value={validProcurement ? procurementShare : 0} onChange={(event) => setProcurementInput(event.target.value)} aria-describedby="procurement-help" />
                  <div className="range-values"><span>0%</span><output htmlFor="procurement-input">{procurementInput.trim() ? `${procurementInput}%` : '—'}</output><span>100%</span></div>
                </div>
                <label className="sr-only" htmlFor="procurement-number">Enter local procurement assumption as a percentage</label>
                <div className="percent-input-wrap"><input id="procurement-number" type="number" min="0" max="100" step="1" value={procurementInput} onChange={(event) => setProcurementInput(event.target.value)} aria-describedby="procurement-help" /><span>%</span></div>
                <p className="field-help" id="procurement-help">An editable scenario assumption, not a measured local-content rate.</p>
              </div>
              <div className="scenario-results">
                <div className="result-topline"><span>MODELLED PROCUREMENT SPLIT</span><span className="live-indicator"><i /> LIVE MODEL</span></div>
                {localProcurement === null ? (
                  <p className="input-error" role="alert">Enter a positive capital amount and a local procurement assumption from 0% to 100%.</p>
                ) : (
                  <>
                    <div className="result-primary"><span>Illustrative local procurement</span><strong>{formatRmMillions(localProcurement)}</strong><small>Capital × local procurement assumption</small></div>
                    <div className="result-bar" aria-label={`${procurementShare}% local and ${100 - procurementShare}% other procurement`}>
                      <span style={{ width: `${procurementShare}%` }} />
                    </div>
                    <div className="result-breakdown">
                      <div><span><i className="legend-local" /> Local procurement</span><b>{formatRmMillions(localProcurement)}</b></div>
                      <div><span><i className="legend-other" /> Other / not modelled as local</span><b>{formatRmMillions(nonLocalProcurement ?? 0)}</b></div>
                    </div>
                  </>
                )}
                <div className="formula-box">
                  <span>TRANSPARENT CALCULATION</span>
                  <code>{validCapital && validProcurement
                    ? `${capital.toLocaleString('en-MY')} × ${procurementShare}% = ${formatRmMillions(localProcurement ?? 0)}`
                    : 'Capital assumption × local procurement assumption'}
                  </code>
                </div>
                <p className="limitation-note"><span aria-hidden="true">!</span> This is a simple arithmetic illustration, not a forecast, return estimate, feasibility study or assurance of supplier capacity. It excludes operating costs, taxes, financing and indirect effects.</p>
              </div>
            </div>
            <div className="scenario-footer"><span>MODEL VERSION 01.0</span><span>NO ROI OR APPROVAL OUTCOME IS IMPLIED</span></div>
          </div>
        </section>

        <section className="content-section governance-section" id="governance">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="section-number">03</span> INVESTMENT RISK &amp; GOVERNANCE</p>
              <h2>Five gates.<br /><em>One disciplined review.</em></h2>
            </div>
            <p className="section-intro">Record where diligence stands, surface missing evidence, and keep unresolved questions visible. This is a working checklist — not a risk score or regulatory clearance.</p>
          </div>
          <div className="gate-summary">
            <span className="gate-summary-mark" aria-hidden="true">◎</span>
            <div><b>{assessedCount === 0 ? 'Review not started' : `${assessedCount} of 5 gates updated`}</b><p>Status is self-reported for this session and is not independently verified.</p></div>
            <span className="gate-progress-label">{assessedCount}/05</span>
          </div>
          <div className="gate-list">
            {gateNames.map((gate, index) => (
              <article className="gate-item" key={gate.id}>
                <span className="gate-number">0{index + 1}</span>
                <div className="gate-copy"><h3>{gate.title}</h3><p>{gate.description}</p></div>
                <label className="sr-only" htmlFor={`gate-${gate.id}`}>{gate.title} review status</label>
                <select id={`gate-${gate.id}`} value={gates[gate.id]} onChange={(event) => updateGate(gate.id, event.target.value as GateStatus)}>
                  {gateStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              </article>
            ))}
          </div>
          <p className="governance-disclaimer">“User marked complete” records your input only. It does not mean evidence was reviewed, approval was granted, or a certification was issued.</p>
        </section>

        <section className="explorer-section" aria-labelledby="explorer-heading">
          <div className="content-section explorer-inner">
            <div className="explorer-copy">
              <p className="eyebrow"><span className="section-number">04</span> SPATIAL INTELLIGENCE</p>
              <h2 id="explorer-heading">Explore the<br /><em>investment landscape.</em></h2>
              <p>A spatial view of Malaysia’s investment ecosystem is planned for a future release. No locations or investment clusters are asserted in this reserved area.</p>
            </div>
            <div className="explorer-placeholder" aria-label="Reserved area for a future 3D investment explorer">
              <div className="placeholder-grid" />
              <div className="placeholder-cube cube-a" /><div className="placeholder-cube cube-b" /><div className="placeholder-cube cube-c" />
              <div className="placeholder-center"><span>3D</span><b>EXPLORER</b><small>RESERVED FOR FUTURE RELEASE</small></div>
              <div className="placeholder-coordinate">MALAYSIA / SPATIAL VIEW / 00.0</div>
            </div>
          </div>
        </section>

        <section className="brief-section content-section" id="brief">
          <div className="section-heading brief-heading">
            <div>
              <p className="eyebrow"><span className="section-number">05</span> INVESTOR DECISION BRIEF</p>
              <h2>A snapshot of<br /><em>this review.</em></h2>
            </div>
            <div className="brief-action">
              <p>Generate a print-ready brief with your current scenario inputs, gate statuses and unresolved evidence.</p>
              <button className="button button-dark" type="button" onClick={() => window.print()}>Print decision brief <span aria-hidden="true">↗</span></button>
            </div>
          </div>
          <div className="brief-preview">
            <div className="brief-preview-top"><span>MALAYSIA INVESTMENT LAB</span><span>INVESTOR DECISION BRIEF · {generatedOn.toUpperCase()}</span></div>
            <div className="brief-preview-body">
              <div><span>SCENARIO</span><b>Hypothetical semiconductor facility</b></div>
              <div><span>CAPITAL INPUT</span><b>{capitalInput ? `RM ${capitalInput} million` : 'Not entered'}</b></div>
              <div><span>LOCAL PROCUREMENT</span><b>{procurementInput ? `${procurementInput}%` : 'Not entered'}</b></div>
              <div><span>EVIDENCE ITEMS PENDING</span><b>{unresolvedEvidence.length} / {evidence.length}</b></div>
            </div>
            <div className="brief-preview-bottom"><span>ASSUMPTIONS ARE USER-DEFINED</span><span>NO INVESTMENT RECOMMENDATION</span></div>
          </div>
        </section>

        <section className="about-section" id="about">
          <div className="content-section about-inner">
            <p className="eyebrow"><span className="section-number">06</span> ABOUT THE INITIATIVE</p>
            <h2>Independent thinking.<br /><em>Malaysia in focus.</em></h2>
            <div className="about-details">
              <div><span>CREATOR</span><b>{creator}</b><p>Researcher, Concept Creator &amp; Developer</p></div>
              <p className="about-note">Malaysia Investment Lab is an independent innovation prototype for evidence-based foreign investment decision support. It is not investment, legal, tax or regulatory advice.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#home">
          <span className="wordmark-mark" aria-hidden="true">M<span>.</span></span>
          <span className="wordmark-copy">MALAYSIA<br /><b>INVESTMENT LAB</b></span>
        </a>
        <div className="footer-legal">
          <p>Independent innovation prototype. Not affiliated with or endorsed by the Government of Malaysia.</p>
          <p>Copyright © 2026 {creator}. All rights reserved.</p>
        </div>
        <a className="back-top" href="#home">BACK TO TOP <span aria-hidden="true">↑</span></a>
      </footer>

      <article className="print-report" aria-label="Printable investor decision brief">
        <div className="print-report-header">
          <div className="print-report-brand"><span className="wordmark-mark" aria-hidden="true">M<span>.</span></span><span>MALAYSIA<br /><b>INVESTMENT LAB</b></span></div>
          <span>INVESTOR DECISION BRIEF<br />GENERATED {generatedOn.toUpperCase()}</span>
        </div>
        <p className="eyebrow">HYPOTHETICAL SEMICONDUCTOR SCENARIO</p>
        <h1>Investor decision brief</h1>
        <p className="print-intro">A snapshot of user-defined assumptions and current evidence status. This brief is not an investment recommendation.</p>
        <h2>Scenario inputs &amp; arithmetic</h2>
        <div className="print-grid">
          <div><span>Indicative project capital assumption</span><b>{capitalInput ? `RM ${capitalInput} million` : 'Not entered'}</b></div>
          <div><span>Local procurement assumption</span><b>{procurementInput ? `${procurementInput}%` : 'Not entered'}</b></div>
          <div><span>Illustrative local procurement</span><b>{localProcurement === null ? 'Not calculated — check inputs' : formatRmMillions(localProcurement)}</b></div>
          <div><span>Illustrative other / non-local allocation</span><b>{nonLocalProcurement === null ? 'Not calculated — check inputs' : formatRmMillions(nonLocalProcurement)}</b></div>
        </div>
        <p className="print-formula">Calculation: {validCapital && validProcurement ? `${capital.toLocaleString('en-MY')} × ${procurementShare}% = ${formatRmMillions(localProcurement ?? 0)}` : 'Capital assumption × local procurement assumption; input check required.'}</p>
        <p className="print-caveat">Simple arithmetic only. Not a forecast, ROI, feasibility study, verified local-content rate, or assurance of supplier capacity. Excludes operating costs, taxes, financing and indirect effects.</p>
        <h2>Risk &amp; governance gate status</h2>
        <ul className="print-gates">{gateNames.map((gate) => <li key={gate.id}><span>{gate.title}</span><b>{gates[gate.id]}</b></li>)}</ul>
        <p className="print-caveat">Statuses are user-reported and unverified. “User marked complete” does not represent formal approval, certification or independent verification.</p>
        <h2>Evidence registry · unresolved</h2>
        <p className="print-caveat">The following source-period and methodology checks remain pending. No supporting figures are included.</p>
        <ul className="print-evidence">{evidence.map((item) => <li key={item.id}><b>{item.title}</b><span>{item.period}</span><span>Source: {item.source} — {item.href}</span></li>)}</ul>
        <p className="print-distinction">Approved investments and realised foreign direct investment are distinct measures. An approval does not establish deployed capital.</p>
        <div className="print-attribution">
          <b>{creator}</b>
          <span>Researcher, Concept Creator &amp; Developer</span>
          <span>Copyright © 2026 {creator}. All rights reserved.</span>
          <span>Independent innovation prototype. Not affiliated with or endorsed by the Government of Malaysia.</span>
        </div>
      </article>
    </div>
  )
}

export default App
