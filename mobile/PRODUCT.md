# Product

<!-- impeccable:product-schema 1 -->

> Written by an agent without an interview: every fact below is inferred from the repository (`README.md`, `store/app-store-metadata.md`, the app source) and should be confirmed by the owner.

## Platform

ios

Android ships from the same Expo codebase with the same design language (`store/google-play-metadata.md`).

## Users

People with a large phone camera roll who want to clear it out in short sessions, one photo at a time, without a desktop or an account.

## Product Purpose

TidyRoll is a swipe flow for reviewing a photo library: right to keep, left to delete (staged until the user confirms), bookmark when unsure. Success is a smaller library and reclaimed storage with no accidental deletions.

## Positioning

Everything happens on-device: no accounts, no uploads, no tracking. Deletes are staged and confirmed in a summary before anything leaves the library.

## Operating Context

Short sessions on the phone, often one-handed. Entry points: On This Day (with a streak), Recents, Random, Month-by-month with saved progress, Albums (swipe left means Delete from library or Remove from album), and Bookmarks review.

## Capabilities and Constraints

- Expo SDK 54, React Native, expo-router; iOS and Android.
- Needs Photos permission; handles full, limited and denied access.
- Stats and settings (include videos, haptics) are stored locally.

## Brand Commitments

- Name: TidyRoll. Tagline: "Swipe your camera roll clean."
- Visual world is pinned by the owner: the lscaturchio.xyz design system (see `DESIGN.md`).

## Evidence on Hand

No testimonials, ratings or usage numbers exist; do not invent any.

## Product Principles

- Never lose a photo by accident: destructive actions are staged and confirmed.
- Private by construction: nothing leaves the device.
- One decision at a time.
