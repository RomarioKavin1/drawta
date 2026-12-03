---
version: 1
slug: "src-client-game-tsx"
primary_target: "src/client/game.tsx"
related_targets: ["src/client/splash.tsx"]
---

# drawta game

Scope: the expanded game (rounds, reveal, result, sheets) and the inline feed card. Mode: experience. Built code-led (no image generation on this machine). Redesign requested by Romario on 3 Dec: claymorphism, soft pastels, soft clay fluid motion (pinned). Direction chosen on the decision page.

Audience: Reddit users on a phone in their feed, plus hackathon judges. Job: finish three real charts in about a minute, see how far off instinct was, come back tomorrow.

## Direction contract

THESIS: drawta is a pastel pottery studio: each chart is a half-made piece; your guess is soft unfired clay you shape by hand, Lock fires it in the kiln, and the real data comes out as glossy fired glaze over it. Refuses the category default of a white editorial chart with a pencil scribble, and the generic claymorphism widget stack of white puffy cards on lavender.

OWN-WORLD: plaster-pink studio ground; every surface is puffy clay (rounded 20-40px forms, inner highlight top-left, inner shade bottom-right, soft long drop shadow). Restricted glaze set: celadon, sky, lilac, butter on bisque, plus one kiln coral reserved for the truth and the primary action. Guess = matte bisque clay with fingertip texture; truth = glossy coral glaze with a specular streak. Rounded friendly display face for words and numbers.

STORY: on the feed card the player sees three bisque pieces on a shelf (today's line, bars, pie, with titles), squishes Play, shapes each chart in turn, fires it, watches the glaze reveal and the score pressed into a clay tag; the result is the day's shelf of three fired pieces, total stamped into a big clay medallion, streak as a row of little pots.

FIRST VIEWPORT: feed card: "drawta" wordmark and a Day pill across the top, one tagline, a recessed shelf holding three clay pieces (mini chart, title), one wide coral Play button that squishes, players-today and streak below. Expanded round: three clay step pebbles at the top (current one coral), chart title, the chart on a recessed clay slab filling ~60% height, Smooth and Fire buttons at the thumb.

FORM: pastel pottery studio, position 3 of 7 on my grounded list (play-dough kit, stop-motion set, pottery studio, mochi counter, stacking toys, balloons, soft 3D widgets). seed:4987120ad84302e8.

Signature interaction and motion grammar: every press squashes (scale 0.94 x 1.04 then springs back with overshoot); dragged bars bulge then settle; the drawn line is a clay coil; Fire runs a kiln glow and the glaze pours over the guess; sheets and screens arrive with a gooey spring. Reduced motion keeps state changes without travel.

Raises:
- From the darkroom (declined): firing is a marked, irreversible station; shape, fire, cool run in order.
- From ebru (declined): material displaces around every touch.
- From neubrutalism (declined): one grid and one press physics: every button sinks into its own shadow by the same depth.
- From the kiosk print (declined): a restricted glaze set held strictly.
- From the moon-shadow bazaar (declined): every piece keeps a small ticket of its origin (the source credit).

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
