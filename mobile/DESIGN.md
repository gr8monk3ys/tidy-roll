---
name: TidyRoll
description: The lscaturchio.xyz field notebook, applied to a camera-roll cleanup app. Warm paper, one forest-green pen, monospace wall labels.
colors:
  forest-ink: "#184e35"
  forest-ink-dark: "#42a979"
  paper: "#f9f8f5"
  paper-card: "#fbfaf9"
  ink: "#1a1f23"
  ink-muted: "#606976"
  hairline: "#e2dbd5"
  night: "#111317"
  night-card: "#16181d"
  night-ink: "#fafafa"
  night-ink-muted: "#abb0ba"
  night-hairline: "#292c32"
  keep: "#107535"
  keep-dark: "#21c45d"
  toss: "#a71b1b"
  toss-dark: "#e87d7d"
  remove-from-album: "#935f06"
  remove-from-album-dark: "#f59f0a"
typography:
  title:
    fontFamily: "Fraunces_700Bold"
    fontSize: "30px"
    lineHeight: "34px"
    letterSpacing: "-0.8px"
  card-title:
    fontFamily: "Fraunces_600SemiBold"
    fontSize: "20px"
    lineHeight: "24px"
    letterSpacing: "-0.4px"
  body:
    fontFamily: "InstrumentSans_400Regular"
    fontSize: "16px"
    lineHeight: "24px"
  body-strong:
    fontFamily: "InstrumentSans_500Medium"
    fontSize: "16px"
    lineHeight: "22px"
  description:
    fontFamily: "InstrumentSans_400Regular"
    fontSize: "15px"
    lineHeight: "21px"
  label:
    fontFamily: "IBMPlexMono_500Medium"
    fontSize: "11px"
    lineHeight: "15px"
    letterSpacing: "1.8px"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  base: "12px"
  xl: "14px"
  xxl: "18px"
  pill: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.forest-ink}"
    textColor: "#ffffff"
    typography: "InstrumentSans_500Medium 15px"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 16px"
  button:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 16px"
  chip:
    backgroundColor: "{colors.paper-card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  card:
    backgroundColor: "{colors.paper-card}"
    rounded: "{rounded.xxl}"
    padding: "24px"
---

# Design System: TidyRoll

## Overview

TidyRoll adopts the lscaturchio.xyz design system ("The Field Notebook") as its visual world; that site's `DESIGN.md` is the parent authority and this file records how it lands in a native app. The photo is the only colour on screen. Everything around it is paper, hairlines and three type voices.

All tokens live in `src/theme.ts`. Screens never hold a hex value or a font name: they read `useTheme()` for values used in JSX and `createThemedStyles((theme) => ...)` for StyleSheets, and they build text and controls by spreading the presets in `theme.text.*` and `theme.components.*`. Light and dark follow the system appearance (`userInterfaceStyle: automatic`).

## Colors

- **Forest Ink** (`primary`, #184e35 / #42a979 at night): the one pen. The single filled action per view (Resume, Keep, Allow Photos Access, Back to Home), the active tab, an enabled Switch track.
- **Paper / Night** (`background`), **Paper Card / Night Card** (`card`): the page and the surfaces that sit on it.
- **Ink / Ink Muted** (`text`, `textDim`): content and everything that is metadata.
- **Hairline** (`stroke`): every border and rule, 1px, sand by day and cool at night.
- **Outcome colours** (`keep`, `toss`, `removeFromAlbum`): status only. They colour the text of Delete / Remove buttons and the KEEP / DELETE stamps on the swipe card, never a fill. `keepSoft` tints the completed-month chip.
- **Scrim** (`scrim`): ink in both schemes, 25% by day and 55% at night, behind the photo-details sheet.

Every text pair measures at least 5.2:1 on its surface in both schemes.

## Typography

Fraunces speaks, Instrument Sans reads, IBM Plex Mono catalogues.

- **title** (Fraunces 700, 30): one per screen, the screen name. The home masthead "tidyroll" runs it at 36.
- **cardTitle** (Fraunces 600, 20): mode names, empty and blocked states, the details sheet.
- **body / bodyStrong** (Instrument Sans 400 / 500, 16): values, row titles, toggle labels.
- **description** (Instrument Sans 400, 15, Ink Muted): secondary copy.
- **label** (Plex Mono 500, 11, 1.8 tracking, uppercase, Ink Muted): dates, counts, progress, card headings such as ALL-TIME. Numbers in stat rows use Plex Mono too.

Fonts load once in `app/_layout.tsx` from `fontSources`, before the splash screen hides. Tab bar labels stay in the system font as native chrome.

## Layout

Single column, 24px screen padding, 24px between blocks. Lists are ledgers: one paper card holding rows divided by 1px hairlines, not a stack of separate cards. Rows are at least 64px tall; every control is at least 44px tall. Screens that can outgrow the viewport scroll.

## Elevation & Depth

Flat paper. No shadows on any surface. Separation comes from a hairline, a tint, or the scrim. The one exception is the legibility shadow under the KEEP / DELETE stamps, which sit on a photograph.

## Shapes

Controls 14px, cards 18px, ledger rows inherit their card, chips fully round. Photos are the work and stay square: bookmark and summary thumbnails have no radius, only a hairline.

## Components

- **Button** (`components.button`): paper card, hairline, Ink text, 14px radius, 44px tall. Destructive variants keep this shape and colour only the text (`toss`, `removeFromAlbum`).
- **Primary button** (`components.buttonPrimary`): Forest Ink fill, white text (night: night text on the lifted green). One per view.
- **Chip** (`components.chip`): month status (Start, Resume, Revisit).
- **Card** (`components.card`): paper card, hairline, 18px, 24px padding.
- **Swipe card**: hairline-framed photo, 14px radius, mono KEEP / DELETE stamps in the outcome colours.

## Do's and Don'ts

- Do add a colour by adding a token to both palettes in `src/theme.ts`, never inline.
- Do keep Forest Ink to one filled action per view.
- Don't bring back gradient mode tiles or tinted outcome fills.
- Don't set Fraunces in controls, body or labels, or mono in headings.
- Don't add shadows to surfaces.
