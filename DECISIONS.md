# Decisions

## 2026-12-06: keep large datasets out of git
The NP Atlas corpus exceeds GitHub's 100 MB file limit, so it is published as a release asset and replaced only when its hash changes.

## 2026-12-06: no personal details on public pages
Personal details were taken off `mga-roadmap.html`.

## Standing: protect `main`
Force pushes to `main` stay off; history rewrites need an explicit OK.


## 2026-12-29: public KEZM pilot briefing remains public-source only
Public KEZM pages may publish dated student-pilot briefings derived from public FAA, NWS/AWC and airport publications. Private correspondence, internal observations, non-public facility assessments and internal executive action tracking are excluded.

## 2026-12-29: FEFP evidence methodology
Use three independent evidence origins as an initial corroboration target, not a voting rule. Recursively investigate material disagreement and preserve provenance, timestamps, method, uncertainty and falsification criteria. For weather only, an AI/ML model may act as a fourth model-derived arbiter/pseudo-consensus hypothesis; it is not an independent observation or authoritative aviation product and may not override official products.

## 2026-12-29: keep FAA operational data at authoritative sources
The public dashboard links directly to FAA NOTAM Search, Chart Supplement and terminal procedures rather than independently mirroring NOTAMs. The AWC weather snapshot is a timestamped convenience feed; observation and issue times control freshness.
