---
name: drawta
description: A pastel pottery studio for a daily three-chart guessing game.
colors:
  studio: "#efd5ce"
  studio-deep: "#e3c1b9"
  slab: "#fbf3ee"
  ink: "#4a3045"
  ink-soft: "#694a60"
  celadon: "#bfe3cf"
  sky: "#c7d8f6"
  lilac: "#ddcdf3"
  butter: "#f6e2a6"
  rose: "#f2c6d3"
  bisque: "#e9cdbb"
  bisque-deep: "#b98d76"
  coral: "#f08a68"
  coral-deep: "#d9694a"
  coral-ink: "#4a1c0e"
  crowd: "#6f8fc8"
typography:
  display:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 12vw, 3.6rem)"
    fontWeight: 800
    lineHeight: 0.8
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "clamp(1.8rem, 8vw, 2.4rem)"
    fontWeight: 800
    lineHeight: 1.02
    letterSpacing: "-0.01em"
  score:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "2.2rem"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "tnum"
  title:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 4.6vw, 1.6rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  button:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "1.02rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.005em"
  body:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "0.74rem"
    fontWeight: 700
    lineHeight: 1
  chart-text:
    fontFamily: "Clay, ui-rounded, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
rounded:
  s: "14px"
  m: "22px"
  l: "32px"
  pill: "999px"
  round: "50%"
spacing:
  unit: "8px"
  unit-1-25: "10px"
  unit-1-5: "12px"
  unit-2: "16px"
  unit-3: "24px"
  rail: "56px"
components:
  button-clay:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.m}"
    padding: "2px 20px 0"
    height: "48px"
  button-clay-disabled:
    backgroundColor: "{colors.studio-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.m}"
  button-primary:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.coral-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.l}"
    padding: "2px 20px 0"
    height: "56px"
  button-quiet:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.m}"
    padding: "0 10px"
    height: "48px"
  button-icon:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.ink}"
    rounded: "{rounded.round}"
    size: "44px"
  step-pebble:
    backgroundColor: "{colors.studio-deep}"
    textColor: "{colors.ink-soft}"
    rounded: "{rounded.pill}"
    padding: "2px 7px 0"
    height: "46px"
    width: "48px"
  step-pebble-current:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.coral-ink}"
    rounded: "{rounded.pill}"
    height: "46px"
  title-plate:
    backgroundColor: "{colors.butter}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.m}"
    padding: "9px 18px 7px"
  chart-slab:
    backgroundColor: "{colors.slab}"
    rounded: "{rounded.m}"
  score-tag:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.ink}"
    typography: "{typography.score}"
    rounded: "{rounded.pill}"
    padding: "8px 22px 4px"
  total-medallion:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.coral-ink}"
    rounded: "{rounded.round}"
    width: "104px"
  shelf:
    backgroundColor: "{colors.studio-deep}"
    rounded: "{rounded.l}"
    padding: "12px"
  sheet:
    backgroundColor: "{colors.slab}"
    textColor: "{colors.ink}"
    rounded: "{rounded.l}"
    width: "min(600px, calc(100% - 20px))"
---

# Design System: drawta

## Overview

**Creative North Star: "The Pastel Pottery Studio"**

drawta is a potter's studio on a plaster-pink wall. Each day's chart is a half-made piece. The player's guess is soft unfired bisque clay shaped by hand; Fire puts it in the kiln; the real data comes out as glossy coral glaze over it. Every surface is the same material, puffy clay lit from the top left, so the whole game reads as one set of objects on one bench rather than cards on a page.

Density is low and tactile: big rounded forms, one face, generous thumb targets (48px floor, 56-60px for the main actions). Colour is a restricted pastel glaze set on a warm plaster ground with plum ink, and exactly one hot colour, kiln coral, which means "the truth" or "the one thing to press". Motion is clay physics: presses squash, screens are kneaded into place, scores are stamped, the slab glows when fired. Everything springs a little past its rest and settles.

The direction explicitly refuses the category default (a white editorial chart with a pencil scribble) and the generic claymorphism widget stack (white puffy cards on lavender). The ground is pink plaster, the pieces are glazed, the chart slab is recessed rather than floating.

**Key Characteristics:**
- One material: every surface is puffy clay with a top-left highlight, bottom-right inner shade and a long soft drop.
- Plaster-pink studio ground, plum ink, four pastel glazes plus rose and bisque.
- Kiln coral is reserved for the truth and the single primary action.
- Guess = matte bisque clay (#clay filter); truth = glossy coral glaze (#glaze filter).
- One rounded face, Baloo 2, self-hosted as 'Clay', weights 500-800.
- Spring motion everywhere, with reduced-motion fallbacks that keep the state change and drop the travel.

## Colors

A warm plaster ground with plum ink, a restricted pastel glaze set, and one kiln coral that carries all the heat.

### Primary
- **Kiln Coral** (coral): the real data once fired (line, bars, pie slices in reveal and result), the coral rim ring around a fired pie, the one primary button on any screen, and the total medallion. Nothing decorative is ever coral.
- **Deep Kiln Coral** (coral-deep): the stroke on fired coral bars and the base of coral drop shadows.
- **Coral Ink** (coral-ink): text on coral; also the error hint colour, underlined with a wavy coral line.

### Secondary
- **Bisque** (bisque): unfired clay fill for the player's dragged bars; sixth glaze in the pie cycle.
- **Deep Bisque** (bisque-deep): the player's line coil and its ghost after reveal, bar outlines, the "You" key, scrollbar thumbs.

### Tertiary
- **Celadon** (celadon), **Sky** (sky), **Lilac** (lilac), **Butter** (butter), **Rose** (rose): the glaze set. Celadon, sky and lilac mark the three charts in order (feed shelf pieces, done step pebbles, result line score, how-to step numbers). Butter is the chart title plate and notices. Lilac is also the Day pill, the selection colour and your own row in the league table. Rose appears only in the pie cycle.
- **Crowd Blue** (crowd): the everyone-else average (dotted line or tick) and the focus ring. It is the only cool saturated colour and stays thin.

### Neutral
- **Studio Plaster** (studio): page ground, lit by two radial washes (white from the top left, lilac from the bottom right), fixed to the viewport.
- **Deep Plaster** (studio-deep): recessed trays (feed shelf, result tray), inactive step pebbles, disabled buttons, chart gridlines.
- **Slab** (slab): the clay pieces themselves (buttons, plates, sheets) and the chart slab; also the halo stroke behind chart text.
- **Plum Ink** (ink): all primary text, the given part of every chart (series line, known bars), and the drag handles.
- **Soft Plum** (ink-soft): secondary text, axis line, chart labels, cursor.

### Named Rules
**The Kiln Rule.** Coral means fired truth or the one action to take. One coral button per screen; no coral ornament, ever.

**The Restricted Glaze Rule.** Only the glazes in the frontmatter. The three charts are always celadon, sky, lilac in that order; the pie cycles celadon, sky, lilac, butter, rose, bisque.

**The Clay and Glaze Rule.** The player's guess is bisque with the #clay filter (matte, grained, puffed edge). The truth is coral with the #glaze filter (specular streak). Never swap materials between them.

## Typography

**Display Font:** Baloo 2 variable, self-hosted as 'Clay' (weights 400-800), with ui-rounded, system-ui, sans-serif fallback.
**Body Font:** the same face.

**Character:** one soft, round, heavy face carries words and numbers alike, like letters pressed into clay. Hierarchy comes from size and weight 800 versus 500-700, never from a second family.

### Hierarchy
- **Display** (800, clamp(2.6rem, 12vw, 3.6rem), 0.8): the drawta wordmark only, with a white top edge and soft plum drop.
- **Headline** (800, clamp(1.8rem, 8vw, 2.4rem), 1.02): the how-to screen heading; sheet headings use 1.6rem at line-height 1.
- **Score** (800, 2.2rem, 1, tabular): the round's score tag; the result medallion scales to clamp(2.2rem, 11vw, 3.2rem) and line scores to clamp(1.5rem, 7vw, 2.1rem).
- **Title** (800, clamp(1.15rem, 4.6vw, 1.6rem), 1.1): chart titles on the butter plate; the feed tagline sits at clamp(1.15rem, 5.2vw, 1.5rem).
- **Body** (500, 16px, 1.4): running text; hints at 0.92rem in soft plum.
- **Button** (800, 1.02rem, 1): every button label, sentence case.
- **Label** (700, 0.66-0.8rem, 1): step pebble names, line-score names, table headers, unit and source line. Sentence case, never tracked uppercase.
- **Chart text** (700, 12px): SVG labels in soft plum with a 3px slab halo; pie slice numbers 16px 800 in ink.

### Named Rules
**The One Face Rule.** Baloo 2 ('Clay') is the only typeface. Every number uses weight 800 and tabular figures.

## Layout

A single centred column: the game is capped at 720px, the feed card at 560px, sheets at 600px. Spacing is built from an 8px unit (multiples 1, 1.25, 1.5, 2, 2.25, 3); the top bar is a 56px rail. A round is a full-height flex column (100dvh, no page scroll while drawing): top bar with three step pebbles (no Day plate during rounds), chart header (unit only; the source ticket is held invisible until firing so the row height never changes), the chart slab taking all remaining height (min 200px, 150px under 620px tall), pie chips in a 2-column grid when the chart is a pie, a fixed 64px status row (the live hint during the round, the score plate plus verdict and key after firing), then the action row at the thumb in a 1:2 grid (Redo, Fire it). The reveal swaps the action row for one full-width primary. Nothing above the action row changes size at Fire. The result screen is short: tray (three tappable pieces, medallion, percentile, pots), share, Top players | Earlier days, countdown; each piece opens its chart again in a sheet. The result screen is allowed to scroll.

The feed card is a vertically centred grid sized to the inline viewport and tiers by height: under 480px the tagline is dropped and gaps tighten to 10px; under 380px the shelf pieces become rows (36px-wide mini chart plus the kind name, titles hidden) and the wordmark drops to 2.3rem. Play always stays in view. Under 560px tall in the game, the source credit is hidden and the score row shrinks to 52px. 

Bar charts use a frame with a 40px left gutter for the y axis at widths of 360px and up (12px right), 8px each side below that, 30px top and 86px bottom for rotated labels. When equal bands would be narrower than a thumb, each hidden (draggable) bar keeps a 40px band and the visible bars share what is left, down to 8px; a press within 20px of a hidden bar's centre counts as a hit. Tick labels sit outside the plot when the gutter exists, inside with a slab halo when it does not.

## Elevation & Depth

Depth is entirely clay light: one light source at the top left. Raised pieces carry a white inner highlight top-left, a plum inner shade bottom-right and a long soft drop below; trays and the chart slab are recessed with the inverse. There are no hard shadows, borders or outlines on surfaces.

### Shadow Vocabulary
- **Puff** (`--puff`): the resting state of every clay piece (buttons, plates, keys, avatars, sub-score cards).
- **Puff lift** (`--puff-lift`): hover; the piece rises 2px and the drop lengthens.
- **Puff pressed** (`--puff-pressed`): active; the highlight and shade invert as the piece is pushed into the wall.
- **Recess** (`--recess`): trays and the chart slab, inactive step pebbles, and disabled buttons (a disabled button is pressed flat into the wall).
- **Coral puff**: primary buttons and the total medallion use the same geometry with a warm highlight and a coral-tinted drop.
- **Sheet drop**: sheets carry a white inner highlight and a long 30px/60px plum drop over a 35% plum backdrop.

### Named Rules
**The Top-Left Light Rule.** Every shadow assumes light from the top left. Highlights go up-left, shades and drops go down-right or below.

**The Raised or Recessed Rule.** A surface is either a raised clay piece (puff) or a tray pressed into the wall (recess). Pieces sit on trays; trays never float.

## Shapes

Everything is soft and pillowy. Three radii: 14px for small inset rows (league table row ends), 22px for pieces and the chart slab, 32px for big actions, trays, sub-score cards and sheets. Step pebbles, the Day pill and the score tag are full pills; icon buttons, pie keys, step numbers, avatars and the total medallion are circles. Inside charts, known bars round at 6px, the draw area at 12px, and every line has round caps and joins. Icons are hand-drawn on a 24px grid with one 2.2px round stroke and 7px-radius frames.

## Components

### Buttons
Squishy clay pieces that give under the thumb.
- **Shape:** gently rounded (22px), 48px minimum in both directions; actions in the round, reveal and how-to rise to 56-60px and 32px radius.
- **Default:** slab clay with plum label, resting on Puff.
- **Primary:** kiln coral with coral-ink label and the coral puff. One per screen: Fire it, Next chart, the feed card's Play, Post my score, Log in.
- **Hover:** rise 2px and swell to 1.015 on Puff lift, with the spring.
- **Active:** the press squash, scale(1.04, 0.92), on Puff pressed, in 90ms; released with the 520ms spring.
- **Disabled:** pressed flat into the wall (deep plaster, Recess, 42% plum label); a disabled primary goes pale coral.
- **Quiet:** no piece of its own (no fill, no shadow) until hover, when it gains a half-white puff. Used for the top-bar icons and Try again.
- **Icon:** a 44px circle with a hand-drawn 22px icon.

### Step pebbles
Three pill pebbles (48 x 46px) in the top bar, one per chart, labelled with the chart kind only until scored. Waiting pebbles are recessed deep plaster; the current one is slab, raised, ringed in 2.5px ink and scaled to 1.06 (coral stays for the truth); done ones show score with a small /max, turn celadon, sky, lilac in order and rise onto Puff.

### Chart slab
The recessed slab (22px, Recess) the chart is worked on. When fired it runs the kiln glow: a 1.5s coral inner glow that peaks at 30% and cools as the glaze sets. Chart marks:
- **Given data:** plum ink, 3.5px rolled line or 6px-rounded bars.
- **Guess:** a 7px bisque-deep coil, or bisque bars with a bisque-deep stroke, both through #clay.
- **Truth:** coral, 5px, through #glaze; fired bars coral with a coral-deep stroke and a drawn white sheen streak; a fired pie keeps its slice glazes (they are the real shares) inside a 6px coral rim ring, with a white sheen arc inside each slice.
- **Ghost of the guess after reveal:** a 5px bisque-deep coil (bar marks are 5px unfiltered lines; pie guesses are short ticks across the rim, never spokes from the centre).
- **Crowd:** crowd-blue round dots (3.5px, 0.1/8 dash).
- **Handles:** plum ink with a 3px slab ring and #glaze; they swell to 1.15 on hover and squash to (1.3, 1.1) while held.
- **Draw area:** a faint bisque wash with a dashed bisque outline marking where to shape.
- **Start cue:** a plum ring pulsing outward from the last known point with "start here".

### Score tag and medallion
The round's score is a slab pill pressed in by the stamp (drops from above, squashes to 1.22 x 0.78, settles) on the squish curve. On the result, the three line scores are kneaded in on celadon, sky, lilac with 80ms staggers, and the total is a round coral medallion (max 104px) stamped 240ms after them.

### Shelf and fixture pieces (feed card)
A recessed 32px tray of deep plaster holding three raised pieces in celadon, sky and lilac, each with a mini half-drawn chart and the chart kind, kneaded in with 70ms staggers. One hook line under the tray names the first chart (hidden under 480px tall). Once played, the tagline becomes the player's score. One wide coral Play sits below; players today and streak sit in a soft-plum rail under it.

### Pots (streak)
The streak on the result is a row of little glazed pots, one per day up to ten, cycling celadon, sky, lilac, butter with a soft-plum outline and #glaze. Each pops up from a squashed scale(1.2, 0.6) with a 60ms stagger.

### Sheets
How to play, About, League table and Earlier days open as a slab sheet (32px) that flops down from above with a stretch (translateY(-30px) scale(0.94, 1.06)) and springs to rest. The sticky header holds the title and a circular close piece on plaster.

### League table
Rows are plaster strips with 14px ends; your own row is lilac. Rank, points and streak are 1.2rem 800 tabular; avatars are 28px sky circles on Puff.

### Motion
Two spring curves and one ease drive everything. `--spring` overshoots to 1.13 and settles; `--squish` overshoots to 1.18, undershoots to 0.94 and settles. Screens arrive with the knead (from scale(1.03, 0.95) at 40% opacity, 640ms, from the bottom). The loading plate breathes between scale 1 and (1.05, 0.96). The reveal tweens the guess into the truth over 1200ms after a 400ms delay. Under reduced motion every animation and transition collapses to 1ms, the press squash is removed, and the reveal starts at the truth; state changes still happen.

## Do's and Don'ts

### Do:
- **Do** build every surface as raised clay (Puff) or a recessed tray (Recess), lit from the top left.
- **Do** keep kiln coral for the truth and the one primary action per screen.
- **Do** draw the guess in bisque through #clay and the truth in coral through #glaze.
- **Do** colour the three charts celadon, sky, lilac in that order wherever they appear together.
- **Do** squash on press with scale(1.04, 0.92) and release on the spring; arrive screens with the knead.
- **Do** keep hidden bars at least 40px wide and touch targets at least 44-48px.
- **Do** collapse motion to instant state changes under prefers-reduced-motion.

### Don't:
- **Don't** add a second typeface; Baloo 2 ('Clay') carries everything.
- **Don't** use coral for decoration, badges or emphasis.
- **Don't** add glazes outside the restricted set, or put white puffy cards on a lavender ground.
- **Don't** give surfaces hard borders, outlines or hard offset shadows; depth comes only from clay light.
- **Don't** use tracked uppercase labels or small heading labels above titles.
- **Don't** let the inline feed card scroll or catch drags: it takes taps only, and Play stays in view at every height tier.
