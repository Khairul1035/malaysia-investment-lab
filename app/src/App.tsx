import { useEffect, useRef, useState } from 'react'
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
    title: 'Commercial viability',
    description: 'Demand, competitive position, unit economics and credible offtake.',
    evidence: 'Customer pipeline, independent market validation, pricing basis, cost model and offtake terms.',
    owner: 'Investment lead',
    mitigation: 'Validate customer demand and stress-test unit economics before commitment.',
  },
  {
    id: 'regulatory',
    title: 'Regulatory readiness',
    description: 'Applicable permits, approvals, tax treatment and compliance evidence.',
    evidence: 'Applicable permit register, responsible authorities, filing schedule and written advice from qualified counsel.',
    owner: 'Regulatory lead',
    mitigation: 'Confirm applicable requirements with competent authorities and qualified local counsel.',
  },
  {
    id: 'integrity',
    title: 'Counterparty integrity',
    description: 'Ownership, beneficial owners, sanctions and integrity due diligence.',
    evidence: 'Verified corporate records, beneficial ownership, sanctions screening and documented integrity checks.',
    owner: 'Compliance lead',
    mitigation: 'Complete risk-based counterparty screening and escalate adverse findings.',
  },
  {
    id: 'resilience',
    title: 'Operational resilience',
    description: 'Site, talent, utilities, supply chain and continuity planning.',
    evidence: 'Site and utility diligence, workforce plan, critical supplier map, cybersecurity and business continuity plans.',
    owner: 'Operations lead',
    mitigation: 'Test utility and supplier dependencies; document continuity and recovery plans.',
  },
  {
    id: 'mutual-value',
    title: 'Mutual value',
    description: 'Local capability, supplier participation and durable shared outcomes.',
    evidence: 'Skills-transfer plan, supplier-development approach, local procurement basis and measurable community safeguards.',
    owner: 'Project sponsor',
    mitigation: 'Agree measurable local capability outcomes and review them with affected stakeholders.',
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

type ExplorerHotspot = {
  id: string
  title: string
  label: string
  description: string
  risk: string
  question: string
  gateId: string
  position: [number, number, number]
  footprint: [number, number, number]
}

const explorerHotspots: ExplorerHotspot[] = [
  {
    id: 'fabrication',
    title: 'Fabrication',
    label: 'FAB',
    description: 'A conceptual wafer-fabrication facility. No real site, company, capacity or location is represented.',
    risk: 'Utility continuity, site readiness and concentrated production exposure.',
    question: 'What process technology, utility capacity, site evidence and customer commitments support the operating case?',
    gateId: 'resilience',
    position: [-2.4, 0.62, -0.55],
    footprint: [2.4, 1.05, 2.1],
  },
  {
    id: 'testing-packaging',
    title: 'Testing & packaging',
    label: 'TEST',
    description: 'A conceptual assembly, test and packaging node connected to the hypothetical production flow.',
    risk: 'Quality qualification, yield ramp and customer concentration.',
    question: 'Which test and packaging capabilities are required, and how will yields, quality systems and customer qualification be evidenced?',
    gateId: 'commercial',
    position: [1.25, 0.43, -1.35],
    footprint: [1.85, 0.68, 1.55],
  },
  {
    id: 'logistics',
    title: 'Logistics',
    label: 'LOG',
    description: 'A conceptual inbound and outbound logistics interface; no port, airport or corridor is asserted.',
    risk: 'Transit disruption, customs dependencies and handling requirements.',
    question: 'Are transit times, customs processes, cold-chain or handling needs, insurance and disruption contingencies documented?',
    gateId: 'regulatory',
    position: [3.15, 0.35, 0.9],
    footprint: [1.15, 0.52, 1.25],
  },
  {
    id: 'workforce',
    title: 'Skilled workforce',
    label: 'TALENT',
    description: 'A conceptual talent and training node. Workforce availability is unverified and must be evidenced for a chosen project.',
    risk: 'Specialist role availability, training lead time and retention.',
    question: 'What roles, specialist skills and hiring timeline are needed, and which training partners can verify the supply pipeline?',
    gateId: 'mutual-value',
    position: [-1.45, 0.35, 2.1],
    footprint: [1.25, 0.55, 1.15],
  },
  {
    id: 'suppliers',
    title: 'Supporting suppliers',
    label: 'SUPPLY',
    description: 'A conceptual supplier ecosystem, not a confirmed local supplier list or capability assessment.',
    risk: 'Supplier capacity, quality qualification and counterparty integrity.',
    question: 'Which inputs could be sourced locally after supplier qualification, and what quality, capacity and integrity evidence is missing?',
    gateId: 'integrity',
    position: [1.15, 0.35, 2.25],
    footprint: [1.45, 0.56, 1.05],
  },
]

type GateReview = {
  status: GateStatus
  owner: string
  mitigation: string
}

function IndustrialExplorer({
  selectedHotspot,
  onSelect,
}: {
  selectedHotspot: string
  onSelect: (id: string) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const onSelectRef = useRef(onSelect)
  const selectedHotspotRef = useRef(selectedHotspot)
  const sceneController = useRef<{
    setSelected: (id: string) => void
    resetView: () => void
    dispose: () => void
  } | null>(null)
  const [webglAvailable, setWebglAvailable] = useState<boolean | null>(null)

  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let cancelled = false
    let frame = 0
    let observer: IntersectionObserver | null = null
    const initialize = () => {
      frame = window.requestAnimationFrame(() => {
        void import('./industrialScene').then(({ createIndustrialScene }) => {
          if (cancelled) return
          try {
            const controller = createIndustrialScene(canvas, explorerHotspots, (id) => onSelectRef.current(id), selectedHotspotRef.current)
            sceneController.current = controller
            setWebglAvailable(true)
          } catch {
            setWebglAvailable(false)
          }
        }).catch(() => {
          if (!cancelled) setWebglAvailable(false)
        })
      })
    }
    observer = 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect()
            initialize()
          }
        }, { rootMargin: '120px' })
      : null
    if (observer) observer.observe(canvas)
    else initialize()
    return () => {
      cancelled = true
      observer?.disconnect()
      window.cancelAnimationFrame(frame)
      sceneController.current?.dispose()
      sceneController.current = null
    }
  }, [])

  useEffect(() => {
    selectedHotspotRef.current = selectedHotspot
    if (webglAvailable) sceneController.current?.setSelected(selectedHotspot)
  }, [selectedHotspot, webglAvailable])

  return (
    <div className="industrial-explorer">
      {webglAvailable !== false ? (
        <div className="industrial-scene-wrap">
          <canvas
            ref={canvasRef}
            className="industrial-scene"
            aria-label="Interactive conceptual semiconductor ecosystem. Drag to orbit, scroll to zoom, right-drag to pan, and click a facility to review its diligence questions."
            role="img"
          />
          <div className="scene-toolbar">
            <span>Drag to orbit · scroll to zoom · right-drag to pan</span>
            <button type="button" className="scene-reset" onClick={() => sceneController.current?.resetView()}>
              Reset view
            </button>
          </div>
          <span className="scene-touch-hint">Touch: one finger to orbit · pinch to zoom · two fingers to pan</span>
          {webglAvailable === null && <span className="scene-loading">Preparing interactive scene…</span>}
        </div>
      ) : (
        <div className="explorer-2d" aria-label="Two-dimensional semiconductor ecosystem overview">
          <div className="fallback-flow"><span>INPUTS</span><i /><span>OPERATIONS</span><i /><span>SHIPMENT</span></div>
          <div className="fallback-facilities">
            {explorerHotspots.map((hotspot) => (
              <button
                type="button"
                key={hotspot.id}
                className={selectedHotspot === hotspot.id ? 'fallback-facility is-selected' : 'fallback-facility'}
                onClick={() => onSelect(hotspot.id)}
              >
                <span>{hotspot.label}</span>
                <b>{hotspot.title}</b>
              </button>
            ))}
          </div>
          <p>2D fallback view · WebGL is unavailable in this browser.</p>
        </div>
      )}
      <div className="explorer-hotspot-list" aria-label="Select an ecosystem component">
        {explorerHotspots.map((hotspot) => (
          <button
            type="button"
            key={hotspot.id}
            className={selectedHotspot === hotspot.id ? 'hotspot-chip is-selected' : 'hotspot-chip'}
            aria-pressed={selectedHotspot === hotspot.id}
            onClick={() => onSelect(hotspot.id)}
          >
            {hotspot.title}
          </button>
        ))}
      </div>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [capitalInput, setCapitalInput] = useState('500')
  const [operatingExpenditureInput, setOperatingExpenditureInput] = useState('80')
  const [eligibleProcurementInput, setEligibleProcurementInput] = useState('40')
  const [procurementInput, setProcurementInput] = useState('35')
  const [gates, setGates] = useState<Record<string, GateReview>>(
    Object.fromEntries(gateNames.map(({ id, owner, mitigation }) => [id, {
      status: 'Not assessed',
      owner,
      mitigation,
    }])) as Record<string, GateReview>,
  )
  const [selectedHotspot, setSelectedHotspot] = useState(explorerHotspots[0].id)

  const capital = Number(capitalInput)
  const operatingExpenditure = Number(operatingExpenditureInput)
  const eligibleProcurement = Number(eligibleProcurementInput)
  const procurementShare = Number(procurementInput)
  const validCapital = capitalInput.trim() !== '' && Number.isFinite(capital) && capital > 0
  const validOperatingExpenditure = operatingExpenditureInput.trim() !== '' && Number.isFinite(operatingExpenditure) && operatingExpenditure >= 0
  const validEligibleProcurement = eligibleProcurementInput.trim() !== '' &&
    Number.isFinite(eligibleProcurement) &&
    eligibleProcurement >= 0 &&
    validOperatingExpenditure &&
    eligibleProcurement <= operatingExpenditure
  const validProcurement = procurementInput.trim() !== '' && Number.isFinite(procurementShare) && procurementShare >= 0 && procurementShare <= 100
  const localProcurement = validEligibleProcurement && validProcurement ? eligibleProcurement * (procurementShare / 100) : null
  const nonLocalProcurement = localProcurement === null ? null : eligibleProcurement - localProcurement
  const assessedCount = Object.values(gates).filter(({ status }) => status !== 'Not assessed').length
  const unresolvedGates = gateNames.filter(({ id }) => gates[id].status !== 'User marked complete')
  const readinessBlocked = unresolvedGates.length > 0
  const unresolvedEvidence = evidence
  const activeHotspot = explorerHotspots.find(({ id }) => id === selectedHotspot) ?? explorerHotspots[0]

  function updateGate(id: string, updates: Partial<GateReview>) {
    setGates((current) => ({ ...current, [id]: { ...current[id], ...updates } }))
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

        <nav className="guided-demo" aria-label="Three-step guided demonstration">
          <a href="#explorer">
            <span>STEP 01</span><b>Explore</b><small>Trace the conceptual ecosystem</small>
          </a>
          <a href="#scenario">
            <span>STEP 02</span><b>Stress-test</b><small>Change assumptions; inspect the arithmetic</small>
          </a>
          <a href="#governance">
            <span>STEP 03</span><b>Decide</b><small>Review gates and unresolved evidence</small>
          </a>
        </nav>

        <section className="explorer-section" id="explorer" aria-labelledby="explorer-heading">
          <div className="content-section explorer-inner">
            <div className="explorer-copy">
              <p className="eyebrow"><span className="section-number">01</span> INDUSTRIAL ECOSYSTEM EXPLORER</p>
              <h2 id="explorer-heading">Trace the<br /><em>operating model.</em></h2>
              <p>A procedural conceptual scene for exploring diligence questions across a semiconductor value chain. Facilities are illustrative only; no actual site, supplier, project or location is represented.</p>
              <p className="scene-legend"><span /> Conceptual nodes <span className="legend-connector" /> Illustrative flow</p>
            </div>
            <div className="explorer-workspace">
              <IndustrialExplorer selectedHotspot={selectedHotspot} onSelect={setSelectedHotspot} />
              <aside className="hotspot-detail" aria-live="polite">
                <div className="hotspot-detail-heading"><span>SELECTED COMPONENT</span><span className="hypothetical-tag">CONCEPTUAL</span></div>
                <h3>{activeHotspot.title}</h3>
                <p>{activeHotspot.description}</p>
                <div className="hotspot-risk">
                  <b>INVESTMENT RISK TO TEST</b>
                  <p>{activeHotspot.risk}</p>
                </div>
                <div className="hotspot-question">
                  <b>DUE-DILIGENCE QUESTION</b>
                  <p>{activeHotspot.question}</p>
                </div>
                <a href="#governance" className="hotspot-gate-link">
                  Related gate: {gateNames.find(({ id }) => id === activeHotspot.gateId)?.title}
                  <span aria-hidden="true"> ↗</span>
                </a>
              </aside>
            </div>
          </div>
        </section>

        <section className="content-section overview-section" id="overview">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="section-number">02</span> INVESTMENT OVERVIEW</p>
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
                <p className="eyebrow"><span className="section-number">03</span> HYPOTHETICAL SCENARIO LAB</p>
                <h2>Model the inputs.<br /><em>Not the outcome.</em></h2>
              </div>
              <p className="section-intro">Illustrate the procurement footprint of a hypothetical semiconductor project. Adjust the assumptions; the arithmetic updates instantly.</p>
            </div>
            <div className="scenario-card">
              <div className="scenario-controls">
                <div className="scenario-card-label"><span className="scenario-symbol" aria-hidden="true">◈</span> SEMICONDUCTOR FACILITY <span className="hypothetical-tag">HYPOTHETICAL</span></div>
                <p className="scenario-assumption-note">All figures below are user-entered hypothetical assumptions. Currency is RM; no input is sourced from reported project data.</p>
                <div className="assumption-grid">
                  <div className="assumption-field">
                    <label className="input-label" htmlFor="capital-input">Capital expenditure <span>RM million · one-off</span></label>
                    <div className="input-wrap">
                      <span aria-hidden="true">RM</span>
                      <input id="capital-input" type="number" min="0.1" step="10" inputMode="decimal" value={capitalInput} onChange={(event) => setCapitalInput(event.target.value)} aria-describedby="capital-help" />
                      <span className="input-unit">M</span>
                    </div>
                    <p className="field-help" id="capital-help">Indicative project setup and asset investment; not part of the procurement formula.</p>
                  </div>
                  <div className="assumption-field">
                    <label className="input-label" htmlFor="opex-input">Annual operating expenditure <span>RM million / year</span></label>
                    <div className="input-wrap">
                      <span aria-hidden="true">RM</span>
                      <input id="opex-input" type="number" min="0" step="5" inputMode="decimal" value={operatingExpenditureInput} onChange={(event) => setOperatingExpenditureInput(event.target.value)} aria-describedby="opex-help" />
                      <span className="input-unit">M</span>
                    </div>
                    <p className="field-help" id="opex-help">Annual scenario envelope used to check the eligible procurement input.</p>
                  </div>
                </div>

                <label className="input-label procurement-label" htmlFor="eligible-procurement-input">Eligible procurement <span>RM million / year</span></label>
                <div className="input-wrap">
                  <span aria-hidden="true">RM</span>
                  <input id="eligible-procurement-input" type="number" min="0" step="1" inputMode="decimal" value={eligibleProcurementInput} onChange={(event) => setEligibleProcurementInput(event.target.value)} aria-describedby="eligible-help" />
                  <span className="input-unit">M</span>
                </div>
                <p className="field-help" id="eligible-help">User-defined eligible subset of annual operating expenditure; must not exceed the annual OPEX input.</p>

                <label className="input-label procurement-label" htmlFor="procurement-input">Local procurement share <span>0–100% of eligible base</span></label>
                <div className="range-wrap">
                  <input id="procurement-input" type="range" min="0" max="100" step="1" value={validProcurement ? procurementShare : 0} onChange={(event) => setProcurementInput(event.target.value)} aria-describedby="procurement-help" />
                  <div className="range-values"><span>0%</span><output htmlFor="procurement-input">{procurementInput.trim() ? `${procurementInput}%` : '—'}</output><span>100%</span></div>
                </div>
                <label className="sr-only" htmlFor="procurement-number">Enter local procurement assumption as a percentage</label>
                <div className="percent-input-wrap"><input id="procurement-number" type="number" min="0" max="100" step="1" value={procurementInput} onChange={(event) => setProcurementInput(event.target.value)} aria-describedby="procurement-help" /><span>%</span></div>
                <p className="field-help" id="procurement-help">An editable scenario assumption, not a measured local-content rate.</p>
              </div>
              <div className="scenario-results">
                <div className="result-topline"><span>HYPOTHETICAL · ANNUAL MODEL</span><span className="live-indicator"><i /> LIVE MODEL</span></div>
                {localProcurement === null ? (
                  <p className="input-error" role="alert">Check the annual OPEX, eligible procurement (0 to annual OPEX), and local share (0–100%) inputs.</p>
                ) : (
                  <>
                    <div className="result-primary"><span>Illustrative local eligible procurement / year</span><strong>{formatRmMillions(localProcurement)}</strong><small>Eligible procurement × local procurement share</small></div>
                    <div className="result-bar" aria-label={`${procurementShare}% local and ${100 - procurementShare}% other procurement`}>
                      <span style={{ width: `${procurementShare}%` }} />
                    </div>
                    <div className="result-breakdown">
                      <div><span><i className="legend-local" /> Illustrative local eligible procurement / year</span><b>{formatRmMillions(localProcurement)}</b></div>
                      <div><span><i className="legend-other" /> Eligible base not assumed local / year</span><b>{formatRmMillions(nonLocalProcurement ?? 0)}</b></div>
                      <div><span><i className="legend-other" /> Annual OPEX outside eligible base</span><b>{validOperatingExpenditure && validEligibleProcurement ? formatRmMillions(operatingExpenditure - eligibleProcurement) : '—'}</b></div>
                    </div>
                  </>
                )}
                <div className="formula-box">
                  <span>TRANSPARENT CALCULATION · RM MILLION / YEAR</span>
                  <code>{validEligibleProcurement && validProcurement
                    ? `${eligibleProcurement.toLocaleString('en-MY')} × ${procurementShare}% = ${formatRmMillions(localProcurement ?? 0)}`
                    : 'Eligible procurement × local procurement share'}
                  </code>
                </div>
                <p className="limitation-note"><span aria-hidden="true">!</span> Capital expenditure is disclosed separately and is not multiplied into this calculation. This is hypothetical arithmetic, not verified economic impact, GDP contribution, actual investment return or supplier-capacity assurance.</p>
              </div>
            </div>
            <div className="scenario-outcomes">
              <article className="outcome-card">
                <h3>Potential investor benefits</h3>
                <ul>
                  <li>Illustrative visibility into a defined eligible procurement base.</li>
                  <li>A structured prompt for supplier qualification and sourcing review.</li>
                  <li>Inputs can be stress-tested before a project case is prepared.</li>
                </ul>
              </article>
              <article className="outcome-card outcome-malaysia">
                <h3>Potential Malaysia benefits</h3>
                <ul>
                  <li>Possible supplier participation, if qualified capacity is evidenced.</li>
                  <li>Possible skills development, subject to a funded training plan.</li>
                  <li>Potential capability transfer, subject to agreed delivery measures.</li>
                </ul>
              </article>
              <article className="outcome-card outcome-tradeoffs">
                <h3>Potential trade-offs to test</h3>
                <ul>
                  <li>Supplier availability, quality requirements and qualification cost.</li>
                  <li>Utility, talent, logistics and environmental constraints.</li>
                  <li>Execution risk, opportunity cost and distribution of project value.</li>
                </ul>
              </article>
            </div>
            <p className="scenario-footer"><span>All scenario outputs are hypothetical user assumptions.</span><span>NO ROI, GDP IMPACT OR APPROVAL OUTCOME IS IMPLIED</span></p>
          </div>
        </section>

        <section className="content-section governance-section" id="governance">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="section-number">04</span> INVESTMENT RISK &amp; GOVERNANCE</p>
              <h2>Five gates.<br /><em>One disciplined review.</em></h2>
            </div>
            <p className="section-intro">Record where diligence stands, surface missing evidence, and keep unresolved questions visible. Suggested role owners and mitigations are editable prompts, not assigned project responsibilities. This is not a risk score or regulatory clearance.</p>
          </div>
          <div className={readinessBlocked ? 'gate-summary is-blocked' : 'gate-summary is-user-complete'}>
            <span className="gate-summary-mark" aria-hidden="true">◎</span>
            <div>
              <b>{readinessBlocked ? 'Readiness conclusion blocked — critical diligence unresolved' : 'All gates marked complete by user'}</b>
              <p>{readinessBlocked
                ? `${unresolvedGates.length} critical gate${unresolvedGates.length === 1 ? '' : 's'} remain unresolved. No positive readiness conclusion can be shown.`
                : 'User-entered statuses only; this is not an approval, investment recommendation or independent verification.'}</p>
            </div>
            <span className="gate-progress-label">{assessedCount}/05 updated</span>
          </div>
          <div className="gate-list">
            {gateNames.map((gate, index) => (
              <article className="gate-item" key={gate.id}>
                <div className="gate-item-heading">
                  <span className="gate-number">0{index + 1}</span>
                  <div className="gate-copy"><h3>{gate.title}<span className="critical-label">CRITICAL GATE</span></h3><p>{gate.description}</p></div>
                  <span className={gates[gate.id].status === 'User marked complete' ? 'gate-status is-complete' : 'gate-status'}>
                    {gates[gate.id].status}
                  </span>
                </div>
                <div className="gate-evidence"><b>Outstanding evidence to resolve</b><p>{gate.evidence}</p></div>
                <div className="gate-controls">
                  <div>
                    <label className="input-label" htmlFor={`gate-${gate.id}`}>Diligence status</label>
                    <select id={`gate-${gate.id}`} value={gates[gate.id].status} onChange={(event) => updateGate(gate.id, { status: event.target.value as GateStatus })}>
                      {gateStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="input-label" htmlFor={`owner-${gate.id}`}>Risk owner <span>editable</span></label>
                    <input id={`owner-${gate.id}`} type="text" value={gates[gate.id].owner} onChange={(event) => updateGate(gate.id, { owner: event.target.value })} />
                  </div>
                  <div className="mitigation-control">
                    <label className="input-label" htmlFor={`mitigation-${gate.id}`}>Mitigation action <span>editable</span></label>
                    <input id={`mitigation-${gate.id}`} type="text" value={gates[gate.id].mitigation} onChange={(event) => updateGate(gate.id, { mitigation: event.target.value })} />
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="governance-disclaimer">All five gates are treated as critical for this demonstration. “User marked complete” is a self-reported status only. It does not mean evidence was independently reviewed, approval was granted, or a certification was issued.</p>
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
              <div><span>CAPITAL EXPENDITURE</span><b>{validCapital ? `RM ${capitalInput}m · one-off` : 'Check input'}</b></div>
              <div><span>ANNUAL OPERATING EXPENDITURE</span><b>{validOperatingExpenditure ? `RM ${operatingExpenditureInput}m / year` : 'Check input'}</b></div>
              <div><span>ELIGIBLE PROCUREMENT BASE</span><b>{validEligibleProcurement ? `RM ${eligibleProcurementInput}m / year` : 'Check input'}</b></div>
              <div><span>LOCAL SHARE</span><b>{validProcurement ? `${procurementInput}%` : 'Check input'}</b></div>
              <div><span>ILLUSTRATIVE LOCAL ELIGIBLE PROCUREMENT</span><b>{localProcurement === null ? 'Not calculated' : `${formatRmMillions(localProcurement)} / year`}</b></div>
              <div><span>OUTSTANDING CRITICAL GATES</span><b>{unresolvedGates.length} / {gateNames.length}</b></div>
            </div>
            <div className="brief-preview-bottom"><span>USER-DEFINED HYPOTHETICAL ASSUMPTIONS</span><span>NO APPROVAL OR INVESTMENT CONCLUSION</span></div>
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
          <div><span>Capital expenditure assumption · one-off</span><b>{validCapital ? `RM ${capital.toLocaleString('en-MY')} million` : 'Not entered or invalid'}</b></div>
          <div><span>Annual operating expenditure assumption</span><b>{validOperatingExpenditure ? `RM ${operatingExpenditure.toLocaleString('en-MY')} million / year` : 'Not entered or invalid'}</b></div>
          <div><span>Eligible procurement base · annual user assumption</span><b>{validEligibleProcurement ? `RM ${eligibleProcurement.toLocaleString('en-MY')} million / year` : 'Invalid or greater than annual OPEX'}</b></div>
          <div><span>Local procurement share of eligible base</span><b>{validProcurement ? `${procurementShare}%` : 'Not entered or outside 0–100%'}</b></div>
          <div><span>Illustrative local eligible procurement</span><b>{localProcurement === null ? 'Not calculated — check inputs' : `${formatRmMillions(localProcurement)} / year`}</b></div>
          <div><span>Eligible base not assumed local</span><b>{nonLocalProcurement === null ? 'Not calculated — check inputs' : `${formatRmMillions(nonLocalProcurement)} / year`}</b></div>
        </div>
        <p className="print-formula">Calculation: {validEligibleProcurement && validProcurement ? `${eligibleProcurement.toLocaleString('en-MY')} million / year × ${procurementShare}% = ${formatRmMillions(localProcurement ?? 0)} / year` : 'Eligible procurement × local procurement share; input check required.'}</p>
        <p className="print-caveat">Capital expenditure is not multiplied into the procurement formula. Annual operating expenditure provides a reasonableness boundary for the eligible annual procurement input. All values are hypothetical user assumptions, not verified economic impacts, GDP contributions, actual returns, supplier-capacity assurance or a forecast.</p>
        <h2>Potential benefits &amp; trade-offs to test</h2>
        <div className="print-benefit-grid">
          <div><b>Potential investor benefits</b><span>Visibility into a defined eligible procurement base; a prompt for supplier qualification and sourcing review; assumptions can be stress-tested.</span></div>
          <div><b>Potential Malaysia benefits</b><span>Possible qualified supplier participation, skills development and capability transfer, subject to evidence and delivery.</span></div>
          <div><b>Potential trade-offs</b><span>Supplier availability, quality and qualification cost; utility, talent, logistics and environmental constraints; execution risk and distribution of project value.</span></div>
        </div>
        <h2>Governance gates &amp; outstanding evidence</h2>
        <p className="print-readiness">{readinessBlocked
          ? `Readiness conclusion blocked — ${unresolvedGates.length} critical gate(s) remain unresolved.`
          : 'All critical gates marked complete by user. This is not an approval or positive investment conclusion.'}</p>
        <ul className="print-gates">{gateNames.map((gate) => (
          <li key={gate.id}>
            <b>{gate.title} — {gates[gate.id].status}</b>
            <span>Outstanding evidence: {gate.evidence}</span>
            <span>Risk owner: {gates[gate.id].owner || 'Not assigned'}</span>
            <span>Mitigation action: {gates[gate.id].mitigation || 'Not recorded'}</span>
          </li>
        ))}</ul>
        <p className="print-caveat">All five gates are treated as critical in this demonstration. Statuses are user-reported and unverified; suggested owners and mitigations are not assigned project responsibilities. This tool does not confer legal, regulatory or investment approval.</p>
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
