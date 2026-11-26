# Malaysia Investment Lab

An independent innovation prototype for evidence-based foreign investment decision support focused on Malaysia.

## Run locally

```sh
npm install
npm run dev
```

## Build

```sh
npm run build
```

## Prototype scope

- Investment evidence registry with official source links and explicit verification-pending states.
- Editable hypothetical semiconductor capital expenditure, annual operating expenditure, eligible annual procurement and local share assumptions. Local procurement is calculated from eligible procurement × local share; capex is reported separately.
- Five user-managed critical diligence gates with evidence prompts, editable risk owners and mitigation actions. Unresolved gates block a positive readiness conclusion.
- A lazy-loaded, procedural Three.js ecosystem explorer with selectable facility hotspots, linked diligence questions and an accessible 2D/WebGL-unavailable fallback.
- Printable investor decision brief reflecting scenario inputs, calculated outputs, potential benefits and trade-offs, unresolved gates, owners, mitigations and evidence limitations.

Evidence figures are intentionally omitted until an official source, data period and definition can be verified. Approved investment and realised foreign direct investment are distinct measures. This prototype does not provide investment, legal, tax or regulatory advice.

All scenario values and potential benefits are hypothetical user assumptions, not verified economic impacts, GDP contributions, actual investment returns or predictions. The 3D facilities are conceptual and do not represent real locations, companies or suppliers.

## Explorer controls

- Mouse: drag to orbit, wheel to zoom, right-drag to pan; use **Reset view** to restore the initial framing.
- Touch: one finger to orbit; two fingers to zoom and pan.
- Select a conceptual node to update its associated risk and due-diligence question.

## GitHub Pages

The Vite base path is `/malaysia-investment-lab/`. The workflow at `.github/workflows/deploy.yml` builds from `app/` and publishes `app/dist` to GitHub Pages on pushes to `main` or manual workflow dispatch. Publishing also requires GitHub Pages to be configured to use GitHub Actions for the repository.

Creator: Mohd Khairul Ridhuan bin Mohd Fadzil — Researcher, Concept Creator & Developer.

Copyright © 2026 Mohd Khairul Ridhuan bin Mohd Fadzil. All rights reserved.
