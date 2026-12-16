# Rollback

| Point | Commit |
|---|---|
| Before the docs files | `5695bfb` |
| Natural-products sync change | `git revert 7623ab1` restores the old (failing) workflow |

The site redeploys from `main` on every push, so a revert goes live within minutes. Resetting `main` needs force pushes, which are off; use `git revert` instead.
