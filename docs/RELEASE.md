# Release checklist

The one list for getting Tidy Roll published. Nothing is in a store yet. The code,
listing text and artwork are ready; what is left needs accounts, signing or a phone.

## 0. Before any store

- [ ] The GitHub repo is public and not archived. Support, privacy contact and the
      extension's privacy policy URL all point at it.
- [ ] `npm run check` passes.
- [ ] These open in a private window (deploying: [`deploy-legal-site.md`](../mobile/store/deploy-legal-site.md)):
      <https://tidyroll-legal.vercel.app/privacy>, [`/terms`](https://tidyroll-legal.vercel.app/terms),
      [`/support`](https://tidyroll-legal.vercel.app/support). The app links to all three from Stats & Settings.

## 1. Chrome Web Store (fastest)

1. Load `extension/` unpacked in Chrome and tidy a folder of copies, twice in a row.
2. `npm run package` writes `dist/tidy-roll-v<version>.zip`. Release-please bumps the version.
3. [Register a developer account](https://developer.chrome.com/docs/webstore/register) (a small one-time fee) and upload the zip.
4. Paste the listing text and privacy answers from [`STORE_LISTING.md`](STORE_LISTING.md), add the images it lists, submit.

## 2. Google Play ($25 once)

1. Create a Play Console account and pass the identity check.
2. In `mobile/`: `npx eas-cli login`, then `npx eas-cli init`. It adds `extra.eas.projectId`; commit that to `app.json`.
3. `npx eas-cli build --profile production --platform android`. Let EAS create and keep the signing key.
4. Create the app with package `com.tidyroll.app`. Upload the first `.aab` by hand to **Internal testing**; later ones can use `npx eas-cli submit`.
5. On a real phone, go through [the device test](#device-test).
6. Store listing: [`google-play-metadata.md`](../mobile/store/google-play-metadata.md), icon `assets/icon-512.png`,
   feature graphic `assets/promo/play-feature-1024x500.png`, phone [screenshots](../mobile/store/screenshots-notes.md).
7. App content: Data safety and the photo and video permissions declaration, both answered in
   [`store-privacy-answers.md`](../mobile/store/store-privacy-answers.md).
8. A personal account made after 13 November 2023 needs a closed test with
   [at least 12 testers for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465)
   before it can ask for production access.

## 3. App Store ($99 a year)

1. Join the Apple Developer Program.
2. In `mobile/`: `npx eas-cli build --profile production --platform ios` and sign in with Apple when asked; EAS makes the certificates.
3. `npx eas-cli submit --platform ios --profile production` creates the app record and sends the build to TestFlight.
4. On a real iPhone, go through [the device test](#device-test).
5. Listing: [`app-store-metadata.md`](../mobile/store/app-store-metadata.md), privacy label **Data Not Collected**
   ([answers](../mobile/store/store-privacy-answers.md)), iPhone screenshots, a contact email and phone for review.
   13-inch iPad screenshots are needed too while `ios.supportsTablet` is `true` in `mobile/app.json`.
6. TinyRoll is an existing app with a similar name. If review objects, change the display name.

## Device test

Use a phone whose photos are backed up.

- [ ] Allow all photos, then again with only selected photos.
- [ ] Recents: delete, bookmark, keep, undo. Leave half way with the system back button or gesture.
- [ ] Summary: tap a photo to keep it, then delete the rest. They land in the phone's own Recently Deleted (iOS).
- [ ] Info shows the date; Share opens the share sheet.
- [ ] Albums: on iPhone, **Remove from album** leaves the photo in the library. Android offers delete only.
- [ ] Stats & Settings: space reclaimed went up; the three links open.

## Versions

- Extension: release-please keeps `package.json` and `extension/manifest.json` equal.
- App: raise `expo.version` in `mobile/app.json` for each public release. EAS raises the build number itself (`eas.json`).

After the first store release, update "Not on the stores yet" in the README and the two
"coming soon" lines in `site/app/page.tsx`.
