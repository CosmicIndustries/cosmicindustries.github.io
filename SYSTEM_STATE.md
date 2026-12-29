# System state

_Last updated 2026-12-29._

- Public KEZM site is served from `kezm/` in this repository on protected `main`.
- `kezm/data/aviation-weather.json` is the public AWC METAR/TAF snapshot. `.github/workflows/kezm-weather.yml` polls the AWC API every 15 minutes and preserves last-known data when polling fails; consumers must inspect `poll_status`, `updated_at` and product observation/issue times.
- `kezm/app.js` renders the snapshot and distinguishes current, aging and unavailable/degraded states.
- The dashboard links directly to FAA NOTAM Search, Chart Supplement and terminal procedures. NOTAM records are not mirrored as an independent source.
- Public student-pilot briefing integration lives under `kezm/briefing/`: source hierarchy, FEFP method, public/private boundary, dated briefing template and reports.
- Dated public report: `kezm/briefing/reports/2026-12-29.html`. It is a manually reviewed public snapshot, not an automated or operationally authoritative clearance product.
- The repository does not automatically generate or publish a complete daily flight briefing. Dated reports require source verification and review before publication.
- Internal correspondence, private observations, non-public facility assessments and executive action tracking are excluded from public KEZM pages.
- Workflows include `pages.yml` (Pages deployment), `kezm-weather.yml` (AWC snapshot), `scientific-atlas-harvest.yml`, `materia-natural-products.yml` and `pdf-lab-tests.yml`.
- `main` is branch-protected; use feature branches and pull requests. Force pushes and history rewrites remain prohibited without explicit approval.
- Large file: `scientific-atlas/catalog/harvested.jsonl` (about 22 MB).
