# Changelog

All notable changes to Tidy Roll are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [1.2.1](https://github.com/gr8monk3ys/tidy-roll/compare/v1.2.0...v1.2.1) (2026-12-29)


### Bug Fixes

* make the extension, app and site ready for the stores ([#94](https://github.com/gr8monk3ys/tidy-roll/issues/94)) ([9cbdb6b](https://github.com/gr8monk3ys/tidy-roll/commit/9cbdb6b6f7c9d86a6875583a39ed4c1b7ddaa1cd))
* **mobile:** align packages with the versions Expo SDK 58 expects ([#98](https://github.com/gr8monk3ys/tidy-roll/issues/98)) ([1ca850f](https://github.com/gr8monk3ys/tidy-roll/commit/1ca850fdd0c53f6f61889ecb63f8198fad8dfe5e))

## [1.2.0](https://github.com/gr8monk3ys/tidy-roll/compare/v1.1.1...v1.2.0) (2026-12-12)


### Features

* **site:** add the voiced demo video right under the home page hero ([#89](https://github.com/gr8monk3ys/tidy-roll/issues/89)) ([cc68e38](https://github.com/gr8monk3ys/tidy-roll/commit/cc68e3822c9218b03da9679744dbf786c92eccf5))
* **site:** robots.txt, sitemap, JSON-LD, llms.txt and a footer credit ([#88](https://github.com/gr8monk3ys/tidy-roll/issues/88)) ([bcb80a7](https://github.com/gr8monk3ys/tidy-roll/commit/bcb80a7ed909d0dc0feed1be85b23c38549b10db))

## [1.1.1](https://github.com/gr8monk3ys/tidy-roll/compare/v1.1.0...v1.1.1) (2026-11-30)


### Bug Fixes

* **deps:** bump site to next 16 and refresh mobile lockfile ([#75](https://github.com/gr8monk3ys/tidy-roll/issues/75)) ([5c73ffd](https://github.com/gr8monk3ys/tidy-roll/commit/5c73ffd285c0bc5b94be0ab637b3c9c5bb6e1cc3))
* **mobile:** launch-readiness fixes for the staged-delete flow, with tests ([#65](https://github.com/gr8monk3ys/tidy-roll/issues/65)) ([58f7568](https://github.com/gr8monk3ys/tidy-roll/commit/58f75683d11feaa89f2f0e0eb2724e272a8b75aa))
* **seo:** use the custom domain as the canonical host ([#66](https://github.com/gr8monk3ys/tidy-roll/issues/66)) ([dc140ca](https://github.com/gr8monk3ys/tidy-roll/commit/dc140ca0ad1ea6120d1b31438090e2b4e0f0df0d))


### Performance Improvements

* inline critical CSS and lazy-load framer-motion features ([#67](https://github.com/gr8monk3ys/tidy-roll/issues/67)) ([7637eae](https://github.com/gr8monk3ys/tidy-roll/commit/7637eaea1ad3bcfccfc11f2dc3c963c7139fe697))

## [1.1.0](https://github.com/gr8monk3ys/tidy-roll/compare/v1.0.0...v1.1.0) (2026-11-02)


### Features

* **mobile:** show space reclaimed in session summary and stats ([9f253f3](https://github.com/gr8monk3ys/tidy-roll/commit/9f253f32d7a482b277368cd966b9279a9f465f51))
* show space reclaimed in the mobile session summary and stats ([#60](https://github.com/gr8monk3ys/tidy-roll/issues/60)) ([9f253f3](https://github.com/gr8monk3ys/tidy-roll/commit/9f253f32d7a482b277368cd966b9279a9f465f51))

## 1.0.0 (2026-10-12)


### Features

* bring the Expo mobile app into mobile/ (Android + iOS) ([26c337a](https://github.com/gr8monk3ys/tidy-roll/commit/26c337ad7a98c59481d12600cc9c06e2647320b9))
* showcase site in Next.js 15, deployed to Vercel + marketing playbook ([5f0b844](https://github.com/gr8monk3ys/tidy-roll/commit/5f0b844473a7c730b9d0d67dbd49f4b957063022))
* Tidy Roll browser extension with full brand identity, tests, and store kit ([a8f1583](https://github.com/gr8monk3ys/tidy-roll/commit/a8f158313d316e7b105db81b0f58fe3d72c83b4e))


### Bug Fixes

* **ci:** repoint org workflows to the public reusable home ([#29](https://github.com/gr8monk3ys/tidy-roll/issues/29)) ([ca96091](https://github.com/gr8monk3ys/tidy-roll/commit/ca96091326732d1170dda13ed2fab6a961bb869e))
* pre-public cleanup — brand the mobile app, licence exception, contact + docs ([13a9398](https://github.com/gr8monk3ys/tidy-roll/commit/13a939857fd2caae9e8efae7b598a3938f2da978))
* **site:** absolute nav anchors so they work from subpages ([65de42c](https://github.com/gr8monk3ys/tidy-roll/commit/65de42c5d67d107a43b34654f29864b7175c0d4d))

## [Unreleased]

### Changed

- **The mobile app now carries the Tidy Roll brand.** `mobile/src/theme.ts`
  moved to the shared sunset palette, the four mode-card gradients became
  centralized tokens instead of hardcoded hex values, and the app icons,
  adaptive icon (with a real gradient background layer) and splash are now
  generated from `assets/logo.svg` by `npm run assets`.
- **Support, privacy and terms are now first-class pages on the site**
  (`/support`, `/privacy`, `/terms`), sharing the site's design system instead
  of a separate stylesheet. The old `/privacy.html` and `/terms.html` URLs
  permanently redirect, and the duplicated `mobile/static-site/` bundle is gone.
- Contact points at GitHub Issues rather than an email address on a domain the
  project may not control.
- README and site copy lead with Android/iOS; the browser extension is
  presented as the optional bonus it is.

### Added

- **App store distribution exception to the licence**
  ([`LICENSE-EXCEPTION.md`](LICENSE-EXCEPTION.md)), so outside contributions can
  never block an iOS release, plus the matching term in `CONTRIBUTING.md`.
- Monetization policy in `docs/MARKETING.md` — no ads, ever — and
  `.github/FUNDING.yml`.
- **Space reclaimed on mobile.** The session summary shows how much space the
  staged deletes will free, and Stats keeps an all-time "Space reclaimed"
  total, matching what the README and the extension already offered.

### Fixed

- Removed a contributor's local filesystem paths from
  `mobile/store/submission-checklist.md` before the repo goes public.

## [1.0.0] - 2026-07-27

### Added

- **Browser extension (Manifest V3)** — the full swipe-to-tidy flow:
  - Card deck with drag/swipe physics, KEEP/TOSS stamps, and a demo roll.
  - Keyboard controls: `←` toss, `→` keep, `↓` skip, `Z` undo.
  - Folder access via the File System Access API, with recursive scanning,
    video support, review-order settings, and recent-folder memory.
  - Safety-first deletion: tossed files move to a `Tidy Roll - Tossed`
    folder by default; permanent delete is opt-in and double-confirmed.
  - Summary screen with per-photo restore before anything touches disk.
  - Popup with lifetime stats (reviewed / tossed / space reclaimed).
- **Mobile app (Android + iOS)** — the Expo/React Native app now lives in
  [`mobile/`](mobile/): camera-roll sessions, bookmarks, albums, On This Day,
  stats, and staged deletes via the system media library, with its own
  store-submission metadata under `mobile/store/`.
- **Brand identity** — logo, icon set, banner, and Chrome Web Store promo
  art generated from `assets/logo.svg` by `scripts/build-assets.mjs`.
- **Tooling** — unit tests (`node --test` for the extension, Vitest for
  mobile), store-zip packaging (`npm run package`), screenshot automation,
  and a CI workflow covering both apps.

[1.0.0]: https://github.com/gr8monk3ys/tidy-roll/releases/tag/v1.0.0
