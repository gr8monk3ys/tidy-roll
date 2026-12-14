---
version: 1
slug: "app-tabs-index-tsx"
primary_target: "app/(tabs)/index.tsx"
related_targets: ["app/session.tsx","app/summary.tsx","app/albums.tsx","app/(tabs)/bookmarks.tsx","app/(tabs)/stats.tsx"]
---

# Surface brief: TidyRoll app (all screens, rooted at Home)

Mode: Operate. Native iOS app (Expo / React Native), Android from the same code.

Task: pick a cleanup mode, swipe photos keep/delete/bookmark, confirm staged deletes, review bookmarks and stats.

Constraints: product content, copy, functions and native affordances (tab bar, stack, modals, system Switch, Alert, date picker) unchanged. Light and dark follow the system.

## Direction contract

THESIS: The camera roll as a field notebook's index. Refuses the category default of saturated gradient mode tiles; modes are entries in a ledger, the photo is the only colour.

OWN-WORLD: Pinned to lscaturchio.xyz. Paper #f9f8f5 / night #111317, paper-card surfaces with 1px sand hairlines, no shadows. Forest Ink #184e35 (#42a979 at night) spent on the single primary action per view and the active tab. Fraunces speaks (titles), Instrument Sans reads (body, controls), IBM Plex Mono catalogues (counts, dates, progress), small, uppercase, tracked.

STORY: The user sees what is left to clean, picks an entry, swipes, and confirms. Nothing competes with the photo.

FIRST VIEWPORT: Fraunces "tidyroll" title and muted tagline; permission card if needed; Resume row; On This Day as the one Forest Ink filled entry with its mono date; Recents, Random, Albums as hairline paper-card rows; then the month ledger with mono counts.

FORM: Editorial ledger, first on the list (pinned). seed: none (pinned)

SIGNATURE: The swipe card itself: hairline-framed photo with mono KEEP / DELETE stamps.
