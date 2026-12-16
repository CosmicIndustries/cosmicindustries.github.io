# Decisions

## 2026-12-06: keep large datasets out of git
The NP Atlas corpus exceeds GitHub's 100 MB file limit, so it is published as a release asset and replaced only when its hash changes.

## 2026-12-06: no personal details on public pages
Personal details were taken off `mga-roadmap.html`.

## Standing: protect `main`
Force pushes to `main` stay off; history rewrites need an explicit OK.
