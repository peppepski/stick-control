# Stick Control

A small Next.js app for drummers: it generates random **sticking exercises**
(R/L patterns) in the spirit of George Lawrence Stone's classic book
*Stick Control for the Snare Drummer*, and pairs them with an accurate
**metronome**. Start the metronome and each stroke lights up in time so you
can play along.

## Features

### Exercise generator
- Adjustable length (4–32 strokes).
- Four generation modes:
  - **Random** — fully random right/left strokes.
  - **Balanced** — an equal number of right and left strokes, shuffled.
  - **No long runs** — random but never more than two of the same hand in a row.
  - **Stick Control classics** — built from the single-beat combinations on the
    opening pages of the book (RLRL, RRLL, RLLR, …).
- Optional lead hand (force the pattern to start on the right or left).
- Patterns are displayed as `R`/`L` cards grouped in fours for easy reading,
  colour-coded by hand.

### Metronome
- Drift-free timing built on the Web Audio clock (lookahead scheduling, not
  `setInterval` clicks).
- Tempo 30–300 BPM via slider, ±1/±5 steppers, a direct number entry, and a
  **Tap tempo** button.
- Selectable time signature (2–8 beats per measure).
- Subdivisions: quarter, eighth, triplet, sixteenth.
- Accent on the downbeat (toggle), with distinct accent / beat / off-beat tones.
- Visual beat indicator.

### Sync
Each metronome click advances one stroke of the exercise, looping it, and the
current stroke is highlighted — so the generated sticking is also a play-along.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> Audio starts on the first **Start** / **Tap** press (browsers require a user
> gesture before playing sound).

## Scripts

- `npm run dev` — start the dev server.
- `npm run build` — production build.
- `npm run start` — serve the production build.
- `npm run lint` — run ESLint.

## Tech

Next.js (App Router) · React · TypeScript · Tailwind CSS · Web Audio API.
