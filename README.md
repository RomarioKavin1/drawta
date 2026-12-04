# drawta

**Finish the chart. See how wrong your gut was.**

A daily game on Reddit. Every day at 12:00 UTC a new post goes up in [r/drawta](https://www.reddit.com/r/drawta/) with three real charts, each half hidden: draw the rest of a line, drag the missing bars, and slice a pie. When you fire it, the real data lands on top of your guess, and you get a score out of 100.

Built with [Devvit Web](https://developers.reddit.com/docs/capabilities/devvit-web/devvit_web_overview) for Reddit's Game of the Day Hackathon 2026. App listing: <https://developers.reddit.com/apps/drawta>

![drawta](assets/submission/0-thumbnail.png)

## How to play

1. Open today's **drawta** post in r/drawta and tap **Shape today's charts**. The feed card only takes taps; the game opens full screen.
2. **Line (40 points).** The first part of a real line is shown. Draw the rest with your finger or mouse, out to the last date.
3. **Bars (30 points).** Six of twelve bars are dashed and empty. Drag each one to the height you think it is.
4. **Pie (30 points).** The slices are named but all the same size. Drag the pegs on the rim to size them.
5. Tap **Fire it** after each chart. Your guess locks, the real data slides in over it, and the chart is scored. Once enough people have played, the crowd's average guess shows up too.
6. After all three you see your **total out of 100**, how close you were compared with other players, and your **streak**. From there you can open **Top players**, look at **Earlier days**, or tap **Post my score in the comments** (nothing is posted unless you tap it).
7. Come back tomorrow for three new charts. Once a day is over, its post turns into an answers page.

Every chart shows its title, unit and source, so it's not trivia. It's your gut against the real numbers.

Tips: **Redo** clears the current chart. The **?** button shows the rules again. In the recap, tap the eye to lay your guess over the real data.

| | |
|---|---|
| ![Draw the line](assets/submission/1-draw-the-line.png) | ![Bars and pie](assets/submission/2-bars-and-pie.png) |
| ![Score out of 100](assets/submission/3-score.png) | ![In the feed](assets/submission/4-feed.png) |

## Scoring

Scoring runs on the server (`src/shared/scoring.ts`), and every chart is scored from 0 up to its maximum.

- **Line:** 40% for where the line sits (how far off it is on average, compared with the chart's range), 35% for shape (does it go up and down at the same times as the real line), and 25% for swing (is the gap between its highs and lows about right).
- **Bars:** full marks minus the total error across the six hidden bars. A total error of 60% of the real total scores zero.
- **Pie:** the same rule, applied to the slice shares.

## The daily loop and Reddit features

- **A daily post.** A scheduled job posts the day's charts at 12:00 UTC. It's safe to run twice: a claim and a "posted" marker make sure a day is never posted twice. When the app is installed or upgraded it posts today's charts straight away, and moderators can post them from the subreddit menu if anything goes wrong.
- **Closed days.** A day closes when the next one is posted. Its post then shows the answers and can no longer be played.
- **Streaks** carry over even when a daily post was skipped. The streak can also be shown as user flair, but never over a flair the player chose themselves.
- **Top players** shows today's top players with avatars and streaks, plus your own place.
- **Crowd average** puts everyone's average guess on your reveal.
- **Sharing** posts your score as a comment from your own account, and only when you tap the button.
- **Logged out:** you're asked to log in. Answers are never sent to players who aren't logged in.

## Data

Charts come from a frozen bank that `tools/bank` builds offline and checks before saving to JSON under `src/server/bank/`:

| Source | Licence |
|---|---|
| Wikimedia pageviews (Wikipedia views per month and per topic) | CC0 1.0 |
| US Social Security Administration baby names | Public domain (US federal) |
| US National Park Service visitor statistics | CC0 1.0 |
| FiveThirtyEight data (Thanksgiving poll, steak survey) | CC BY 4.0 |

Every chart credits its source and links to it. `tools/bank/LICENCES.md` has the full licence notes.

Every chart has to pass these checks before it goes in the bank:
- a lazy guess (a flat line, a straight trend or equal slices) must score 30% or less
- no niche topics that ordinary players couldn't reason about
- no topics about death, war, disease, religion or elections
- pies have 4 to 6 slices, the biggest is at least 35%, and they're never listed in size order
- only allowed licences

The first 21 days are chosen by hand (`src/server/core/pins.ts`). After that a fixed shuffle gives every chart a day before any comes back.

## How it's built

```
src/
  client/            React 19 + hand-written SVG (no chart library)
    splash.tsx       inline feed card: taps only, Play always visible
    game.tsx         full-screen game
    rounds/          line, bar and pie geometry and pointer handling
    screens/         round, reveal, result, answers, leaderboard, about
  server/            Hono on Devvit's server runtime
    core/day.ts      day number -> three charts (a pure function)
    core/game.ts     day, lock, result, leaderboard, earlier days
    core/store.ts    Redis keys, all expiring within 30 days
    core/post.ts     daily post that never posts twice
    routes/          /api/* and /internal/* (scheduler, triggers, menu)
  shared/            types and scoring, used by both sides
tools/bank/          offline data build and checks
dev/harness/         mock server to play the real client in a normal browser
```

- **Hidden values never reach the browser before you lock.** The client only gets the visible part of each chart. The server scores the lock, allows one lock per round per player (Redis `hSetNX`), and only then sends back the real values.
- **Redis** stores plays, crowd averages per point, score histograms, the daily leaderboard and streaks. Every key expires within 30 days.
- **Design:** a pastel clay look with puffy surfaces and springy, squishy motion. It respects reduced motion and works on phones from 320 px wide, with thumb-sized drag targets and keyboard controls.

## Run it locally

Requirements: Node 22 and a Reddit account connected to [Reddit Developers](https://developers.reddit.com/).

```bash
npm install
npm run harness     # real client against a mock server: http://localhost:5199
npm test            # vitest: scoring, geometry, day selection, routes, streaks, leaks
npm run test:types  # strict TypeScript
npm run lint
npm run dev         # devvit playtest in your test subreddit
npm run build && npx devvit upload
npm run bank        # rebuild the chart bank from the sources (cached in tools/bank/cache)
```

Before rebuilding the bank, set `POSTED_THROUGH` in `src/server/core/pins.ts` to the last day that has been posted. The build keeps those days' charts exactly as players saw them.

## Credits

Made by u/Romario--_-- for Reddit's Game of the Day Hackathon 2026. Built on the Devvit Web React template (BSD-3-Clause, see `LICENSE`). Chart data is credited above and on every chart.
