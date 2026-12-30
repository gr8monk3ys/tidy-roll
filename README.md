<p align="center">
  <img src="assets/banner.png" alt="Tidy Roll: swipe your camera roll clean" width="100%">
</p>

# Tidy Roll

Swipe right to keep a photo, left to toss it. Tidy Roll deals out your camera roll one photo at a time and counts the megabytes you'd get back. Nothing is deleted until you've seen everything you tossed and said yes.

**[Try the swipe deck in your browser](https://tidyroll-legal.vercel.app)** · [Privacy](PRIVACY.md) · [Release checklist](docs/RELEASE.md)

| ![A demo photo tilted to the right with a green KEEP stamp, buttons for toss, undo, skip and keep below](assets/screenshots/02-deck.png) | ![Four tossed photos adding up to 7.5 MB, waiting to be confirmed](assets/screenshots/03-summary.png) |
| --- | --- |
| Decide, one at a time. | Then look at the pile before it goes. |

*Shown: the browser extension's demo roll.*

Free, no ads, no account. The app and the extension make no network requests, so your photos have nowhere to go. A photo leaves the app only when you share it yourself.

**Status:** nothing is in a store yet. The phone app runs from source, and the extension loads straight into Chrome.

## Three ways to use it

| | What it tidies | Code |
| --- | --- | --- |
| **Android and iOS app** | your real camera roll | [`mobile/`](mobile/) |
| **Browser extension** | any folder on your computer, such as Downloads or Screenshots | [`extension/`](extension/) |
| **The site** | nothing; it's a playable demo with sample photos | [`site/`](site/) |

### On the phone

- **Month by month**, with your place saved, or **Random** when you can't face the whole roll
- **On This Day**: this date in earlier years, with a streak
- **Albums**: clean one album. On iPhone, a left swipe can take a photo out of the album and leave it in the library
- **Bookmarks** for the hard calls
- **A summary before anything goes.** Tap a photo there to rescue it
- **Stats**: reviewed, tossed, reclaimed

```bash
cd mobile
npm install
npm run ios      # or: npm run android
```

iOS runs in Expo Go. Recent Android versions may need a [development build](mobile/README.md#builds-eas) for full access to the photo library.

### In the browser

1. [Download](https://github.com/gr8monk3ys/tidy-roll/archive/refs/heads/main.zip) or clone this repo.
2. Open `chrome://extensions` in Chrome, Edge, Brave, Arc or Opera and turn on **Developer mode**.
3. Click **Load unpacked** and select `extension/`.
4. Pin Tidy Roll, click it, and choose a folder or the demo roll.

`←` toss, `→` keep, `↓` skip, `Z` undo. Tossed files move to a `Tidy Roll - Tossed` folder inside the one you tidied, so you can change your mind. Permanent delete is off until you turn it on, and asks twice.

It needs the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API), so Firefox and Safari can't run it.

## Not there yet

- Google Play, then the App Store
- Grouping near-duplicates and burst shots
- HEIC previews in the browser
- Other languages

## Development

```bash
npm test              # the extension's tests; needs only Node 24
npm run check         # everything CI runs: extension, mobile and site
npm run package       # dist/tidy-roll-v<version>.zip for the Chrome Web Store
```

`npm run check` needs `npm install` in `mobile/` and `site/` first.

<details>
<summary>Layout, artwork and screenshots</summary>

```text
mobile/               Android/iOS app (Expo / React Native), the main product
  src/theme.ts        design tokens; screens reference these, never raw hex
  store/              Play + App Store metadata
site/                 showcase site (Next.js 16 + Tailwind 4 + Framer Motion)
  app/                landing page, support, privacy, terms, generated OG image
extension/            optional MV3 browser extension
  app/core.js         pure session state machine (unit tested)
  app/files.js        File System Access layer; all disk writes live here
assets/               brand source (logo.svg) + generated art
scripts/              asset/screenshot/packaging tooling
tests/                node:test suites
docs/                 release checklist, store listing kit, marketing playbook
```

To run the site: `cd site`, `npm install`, `npm run dev`. It also serves the [support](https://tidyroll-legal.vercel.app/support), [privacy](https://tidyroll-legal.vercel.app/privacy) and [terms](https://tidyroll-legal.vercel.app/terms) pages the app stores require.

`assets/logo.svg` is the single source of truth for all icons and art. Run `npm run assets` rather than editing PNGs, and `npm run screenshots` to capture the extension again. Both need `playwright` resolvable (e.g. `npm i -g playwright`).

Design tokens: gradient `#FF7A59 → #FF3D81` on ink `#0F1220`, keep `#34D399`, toss `#FF4D67`.

</details>

## License

[GPL-3.0](LICENSE) with an [additional permission for app store distribution](LICENSE-EXCEPTION.md) © 2026 [gr8monk3ys](https://github.com/gr8monk3ys). Contributions are accepted under those same terms; see [CONTRIBUTING.md](CONTRIBUTING.md).
