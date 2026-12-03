---
name: drawta
description: A hand-hung stadium scoreboard for a daily three-chart guessing game.
colors:
  board: "#17402f"
  board-deep: "#10301f"
  board-line: "#2b5a45"
  board-line-alt: "#23503d"
  board-ink: "#c3d4c8"
  plate: "#e8ece5"
  plate-edge: "#c9d0c6"
  plate-ink: "#12261b"
  plate-ink-soft: "#3f5a4a"
  plate-disabled: "#b8c2b9"
  chalk: "#f4f6f0"
  amber: "#f5b21d"
  amber-deep: "#d48e06"
  amber-ink: "#2b1b00"
  amber-disabled: "#b99a54"
typography:
  display:
    fontFamily: "Board, 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.4rem, 11vw, 3.4rem)"
    fontWeight: 900
    lineHeight: 0.85
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Board, 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.3rem, 5vw, 1.8rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "0.005em"
  score:
    fontFamily: "Stencil, Board, 'Arial Narrow', sans-serif"
    fontSize: "2.3rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum'"
  number:
    fontFamily: "Board, 'Arial Narrow', sans-serif"
    fontSize: "1.05rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.01em"
    fontFeature: "'tnum'"
  title:
    fontFamily: "Plate, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Plate, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.35
  button:
    fontFamily: "Plate, system-ui, sans-serif"
    fontSize: "0.86rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  label:
    fontFamily: "Plate, system-ui, sans-serif"
    fontSize: "0.62rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.08em"
rounded:
  key: "2px"
  plate: "3px"
  board: "4px"
  sheet: "6px"
spacing:
  hairline: "4px"
  tight: "6px"
  unit: "8px"
  unit-1-5: "12px"
  unit-2: "16px"
  unit-3: "24px"
  rail: "52px"
components:
  plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.plate-ink}"
    rounded: "{rounded.plate}"
  button-plate:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.plate-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.plate}"
    padding: "0 20px"
    height: "44px"
  button-plate-disabled:
    backgroundColor: "{colors.plate-disabled}"
    textColor: "{colors.plate-ink}"
  button-primary:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.plate}"
    padding: "0 20px"
    height: "52px"
  button-primary-disabled:
    backgroundColor: "{colors.amber-disabled}"
    textColor: "{colors.amber-ink}"
  button-painted:
    textColor: "{colors.chalk}"
    typography: "{typography.button}"
    padding: "0 10px"
    height: "44px"
  innings-upcoming:
    backgroundColor: "{colors.board-deep}"
    textColor: "{colors.board-ink}"
    rounded: "{rounded.plate}"
    height: "44px"
  innings-current:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.plate}"
    height: "44px"
  innings-done:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.plate-ink}"
    rounded: "{rounded.plate}"
    height: "44px"
  chart-board:
    backgroundColor: "{colors.board-deep}"
    rounded: "{rounded.board}"
  total-plate:
    backgroundColor: "{colors.amber}"
    textColor: "{colors.amber-ink}"
    rounded: "{rounded.plate}"
  sheet:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.plate-ink}"
    rounded: "{rounded.sheet}"
---

# Design System: drawta

## Overview

**Creative North Star: "The Hand-Hung Scoreboard"**

drawta is a painted stadium scoreboard at full bleed. The ground is scoreboard green with faint horizontal planks; everything that carries a fact is a cream enamel plate screwed onto it, with a hairline edge, a soft drop shadow and a bolt in each corner. What the player makes is chalked onto the board in rough white; what is true is hung up in amber. Each day is a match of three innings (line, bar, pie), and the result is the board at full time.

The system is dense and tactile, built for a phone in the feed at 320 px and up. Colour is rationed: green and cream carry the whole screen, chalk marks the player's hand, and amber is the one hot colour, kept for the truth, for "now", for the primary action and for the total. Numbers speak in a condensed display face, stencil-cut when they sit on a plate; words on plates and in running text use a plain grotesque. Motion is almost absent: the one moment is the score plate swinging onto its hook when the truth is up. Everything else is utility motion (a sheet dropping in, a pulsing start cue, a 1 px button press).

**Key Characteristics:**
- Full-bleed painted green board with 64 px plank lines; no white surfaces except plates and sheets.
- One module: the bolted cream plate. Buttons are plates.
- Chalk (textured SVG filter) for every mark the player draws, in every view.
- Amber as a reserved signal, never decoration.
- Condensed numerals everywhere; stencil-cut numerals on plates.
- One motion moment (the hung score plate); reduced motion collapses every animation and transition.

## Colors

A two-material palette (painted green board, cream enamel plate) with chalk for the player and one reserved signal amber.

### Primary
- **Scoreboard Amber** (amber): the truth and "now". The revealed real data line, bars and pie slices; the current innings plate; the primary action plate (Play, Lock it in, Post my score); the Total plate on the linescore; drag handles, the line cursor and the start cue, the moving "now" light on the board. Its deep tone (amber-deep) edges amber plates and alternates pie slices; amber-ink is the dark brown text on amber.

### Neutral
- **Painted Board Green** (board): the full-bleed ground, under a repeating 1 px plank line at rgb(0 0 0 / 0.12) every 64 px.
- **Deep Board** (board-deep): recessed surfaces cut into the board: the chart box, the full-time panel, upcoming innings, and the stroke halo behind SVG text.
- **Board Line** (board-line): hairline frames, grid lines, table rules and pie slices before the reveal (alternating with board-line-alt).
- **Board Ink** (board-ink): secondary text painted on the board, axis lines, tick labels, and the crowd's dotted guess.
- **Enamel Cream** (plate): every plate and button face, the shown data series and bars, the sheet surface.
- **Plate Edge** (plate-edge): the 1 px plate border and rules inside sheets.
- **Plate Ink** (plate-ink) and **Soft Plate Ink** (plate-ink-soft): text and bolts on plates; soft ink for labels, "/40" maxima and secondary sheet text.
- **Chalk White** (chalk): primary text on the board and every stroke the player draws.
- **Disabled plates** (plate-disabled, amber-disabled): the dulled faces of disabled plate and primary buttons.

### Named Rules
**The Amber Is Truth Rule.** Amber means "this is real" or "this is now": the revealed data, the current innings, the one primary action, the total. Never use it for decoration, categories or emphasis.

**The Chalk Is You Rule.** The player's guess is chalk white with the `#chalk` filter in every view: while drawing, in the reveal, and in the result. The crowd is dotted board ink. Real data is amber. Those three never swap.

## Typography

**Number Font:** Big Shoulders Display, as `Board` (fallback Arial Narrow)
**Plate Number Font:** Big Shoulders Stencil Display, as `Stencil` (fallback Board, Arial Narrow)
**Word Font:** Archivo, as `Plate` (fallback system-ui)

All three are variable woff2 files self-hosted from `@fontsource-variable`; nothing loads from outside the bundle.

**Character:** A tall condensed scoreboard face does the shouting (numbers, wordmark, chart titles, verdicts) and turns stencil-cut wherever a number is hung on a plate; a sturdy grotesque handles everything that has to be read in a sentence or pressed as a button.

### Hierarchy
- **Display** (Board 900, clamp(2.4rem, 11vw, 3.4rem), 0.85): the "drawta" wordmark on the feed card only.
- **Headline** (Board 800, clamp(1.3rem, 5vw, 1.8rem), 1.02): chart titles on the title plate; the same face at 1.2 to 2.4rem for the verdict, the "closer than" line, the feed tagline, sheet headings and the how-to heading.
- **Score** (Stencil 800, 2.3rem, tabular): the hung score plate; linescore numerals at clamp(1.7rem, 8vw, 2.3rem) and the total at clamp(2.6rem, 12vw, 3.4rem); the Day plate; league ranks, points and streaks.
- **Number** (Board 800, tabular, 0.01em): inline numbers on the board (players today, streak, countdown, legend values, axis ticks at 12px).
- **Title** (Archivo 700, 0.95rem, 1.2): per-chart headings on the result.
- **Body** (Archivo 500, 16px, 1.35): running text, hints (0.9rem), captions and sources (0.7 to 0.82rem).
- **Button** (Archivo 700, 0.86rem, uppercase, 0.02em): plate button labels.
- **Label** (Archivo 700, 0.58 to 0.66rem, uppercase, 0.08em): the scoreboard's own captions: LINE / BARS / PIE on innings and linescore plates, column heads in the legend and league table.

### Named Rules
**The Stencil On Plates Rule.** A number painted on the board is Board; the same number hung on a plate is Stencil. Words never take the stencil.

**The Tabular Numbers Rule.** Every number uses tabular figures so scores and percentages line up in columns.

## Layout

The game is one flex column, max 720 px wide, filling 100dvh with 8 px gaps and 12 px side padding (the spacing unit is 8 px; observed steps are 4, 6, 8, 12, 16, 24). A round never scrolls: a 52 px top rail (innings plates, Day, help, info, close), the chart header, the chart box taking all remaining height (min 200 px), a one-line hint, and the Reset and Lock plates at the thumb in a 1fr / 2fr grid at 52 px tall. Result and already-played screens release the height and scroll.

- **Narrow phones:** below 375 px wide the Day label leaves the top rail. Below 560 px tall the chart source line hides and the score row tightens from 56 to 48 px.
- **Feed card:** a centred grid, max 560 px, exactly 100dvh with overflow hidden, taps only. Wordmark and Day plate, tagline, three fixture plates in a three-column grid, the wide amber Play plate (56 px), then a slim rail with players-today and streak. Height tiers keep Play in view: at max-height 480 px the tagline goes and the gap tightens to 10 px; at max-height 380 px the fixture sketches go, fixture titles clamp to two lines and the wordmark drops to 2.2rem.
- **Bar chart:** twelve bars in one row that never wraps; it scales. Hidden bars always get a thumb's width (at least 40 px) and visible bars share the rest down to 8 px. The y-axis gutter (34 px) appears only at chart widths of 360 px and up; below that the ticks sit inside the plot with a board-deep halo. Bar labels are rotated -90 degrees and shortened at a word boundary.
- **Result linescore:** inside the full-time panel, a four-column grid (1fr 1fr 1fr 1.35fr, 6 px gaps): Line, Bars and Pie plates showing score over max, and a wider amber Total plate. The verdict and the chalk streak tally sit under it; then the share action full width, League table and Earlier days side by side; then each chart again at 200 px with its key line.

## Elevation & Depth

Depth is physical, not ambient. Plates sit proud of the board with a soft drop shadow and a lit top edge; the chart box and full-time panel are cut into the board with a darker fill and an inset shadow. Sheets are a plate swung down over the board, with the heaviest shadow and a dark green scrim.

### Shadow Vocabulary
- **Plate at rest** (`box-shadow: 0 2px 5px rgb(0 0 0 / 0.38), inset 0 1px 0 rgb(255 255 255 / 0.7)`): every plate and button.
- **Plate lifted** (`0 4px 9px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.7)`): button hover, with translateY(-1px).
- **Plate pressed** (`0 1px 2px rgb(0 0 0 / 0.4), inset 0 1px 0 rgb(255 255 255 / 0.5)`): button active, with translateY(1px).
- **Board recess** (`inset 0 2px 10px rgb(0 0 0 / 0.35)`): the chart box.
- **Sheet** (`0 18px 40px rgb(0 0 0 / 0.55)`): dialogs, over a `rgb(8 24 16 / 0.7)` backdrop.

### Named Rules
**The Soft Shadow Rule.** Shadows are soft and short, as from stadium light on enamel. No hard offset shadows, no glows.

## Shapes

Nearly square. Plates and buttons have a 3 px radius, recessed boards 4 px, sheets 6 px, legend keys 2 px. Every plate carries four bolts: 1.4 px dots, 6 px in from each corner, in soft plate ink (dark amber on amber plates). Bolts are the only ornament. Lines are hairline (1 px) frames; the sheet header is ruled with a 2 px plate-ink line. Icons are hand-drawn 24 px SVGs on a single 2.2 px round stroke inside a rounded square.

## Components

### Buttons
Every button is a plate: tactile, bolted, uppercase.
- **Shape:** gently squared (3px radius), 1 px plate-edge border, minimum 44 by 44 px.
- **Plate (default):** cream face, plate-ink text, 0 20px padding.
- **Primary:** amber face, amber-ink text, amber-deep border, dark amber bolts. One per screen.
- **Hover / Active:** lifts 1 px with a longer shadow; presses 1 px down. 160 ms on the shared ease (cubic-bezier(0.16, 1, 0.3, 1)).
- **Focus:** 3 px amber outline, 2 px offset, on every focusable element.
- **Disabled:** dulled face, faded ink, flattened shadow.
- **Painted:** quiet chalk text straight on the board, no plate, no shadow; a faint white wash on hover. For secondary actions in rails.
- **Icon:** 44 px square plate holding one hand-drawn icon; inside sheets it loses its bolts, border and shadow.

### Innings rail
Three 44 px cells at the top of a round, each a caption over a stencil number. Upcoming innings are recessed (board-deep, board-ink text); the current one is an amber plate; finished ones become cream plates.

### Chart board
The recessed board every chart is drawn on (board-deep, 1 px board-line frame, 4 px radius, inset shadow). Shown data is cream, 3 px round strokes or flat bars; the region to guess is a faint dashed draw area; grid lines are board-line; text is Board at 12 px with a 3 px board-deep halo. The player's line, bars and pie cuts are chalk with the `#chalk` filter (fractal-noise displacement plus speckled holes). After the lock, the truth draws in amber over the chalk; the crowd is a dotted (0.1 / 7 dash) board-ink line.

### Score plate
**Signature.** The round score, a stencil numeral with a soft "/40" in plate-ink-soft, hung on the board after the reveal. It swings onto its hook once: 900 ms `hang` keyframe from -22 px and -9 degrees, overshooting to 4 degrees, settling through -1.5 degrees, pivoting 14 px above the plate.

### Linescore
The board at full time: three innings plates and a wider amber Total plate in one row, inside the recessed full-time panel, with the streak as a chalk tally (groups of five) beneath.

### Sheets
League table, earlier days, how to play and about: a cream plate dropped over the board (420 ms drop from -16 px), sticky header ruled in plate ink, Board headings. The league table uses stencil ranks and points, Label column heads, and the player's own row on a plate-edge wash in bold.

### Fixture plates
On the feed card: three cream plates, each a small hand-drawn sketch of the chart type above the day's chart title (Archivo 700, 0.8rem, clamped to three lines).

## Do's and Don'ts

### Do:
- **Do** build every new surface from the bolted cream plate on the green board; a new control is a plate before it is anything else.
- **Do** chalk every stroke the player makes with `filter: url(#chalk)` in `--chalk`, in every view where the guess appears.
- **Do** show the crowd as a dotted `--board-ink` line, and the truth in amber.
- **Do** keep the hang on the score plate as the only celebratory motion, and let `prefers-reduced-motion` collapse every animation and transition to 1 ms and one iteration.
- **Do** keep hidden bars at least 40 px wide and drop the bar y-axis gutter below 360 px chart width rather than squeezing the targets.
- **Do** keep the Play plate in view on short feed cards by shedding the tagline (max-height 480 px), then sketches (max-height 380 px).
- **Do** keep text on the board on `--chalk` or `--board-ink`, and text on plates on `--plate-ink` or `--plate-ink-soft`.

### Don't:
- **Don't** use amber for decoration, error states, categories or emphasis; it is spent on truth, now, the primary action and the total.
- **Don't** put more than one amber primary plate on a screen.
- **Don't** add ornaments beyond the four corner bolts: no shading on plates, no badges, no glows.
- **Don't** use hard offset shadows or radii above 6 px.
- **Don't** load fonts or images from outside the bundle; all faces are self-hosted.
- **Don't** set `touch-action` or `overscroll-behavior` globally; the feed card runs inline and only the chart surfaces claim gestures.
