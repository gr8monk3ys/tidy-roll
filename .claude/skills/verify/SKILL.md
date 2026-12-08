---
name: verify
description: Boots the Tidy Roll marketing site (Next.js, `site/`) and checks the home and privacy pages render, then runs the extension's unit tests.
---

# Verify tidy-roll

The Chrome extension (`extension/`) has no build step and the mobile app (`mobile/`) needs a device, so the thing to boot here is the site.

## Install

```bash
npm --prefix site ci
```

## Boot and check

Start, probe and stop in one command:

```bash
(cd site && npm run dev -- -p 3220 >/dev/null 2>&1 &)
for i in $(seq 60); do curl -fsS -o /dev/null localhost:3220 && break; sleep 1; done
curl -sS localhost:3220/ | grep -o '<title>[^<]*</title>'
curl -sS -o /dev/null -w '%{http_code}\n' localhost:3220/privacy
pkill -f '[n]ext dev -p 3220'
```

Expected: `<title>Tidy Roll — Swipe your camera roll clean</title>` and `200`.

## Extension

```bash
npm test
```

Expected: `pass 29`, `fail 0` (the count grows with the suite; `fail` stays 0). To see the extension itself, load `extension/` unpacked at `chrome://extensions`.

The full gate before a PR is `npm run check` (see `CLAUDE.md`).
