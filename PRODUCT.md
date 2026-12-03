# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Reddit users scrolling their feed on a phone (mostly) or desktop, who see a drawta post and tap in for a short daily ritual of a minute or two. Hackathon judges at Reddit are the first audience: they open the demo post on r/drawta and judge Delightful UX, Polish, Reddit-y and Daily Content equally. *(Inferred from the hackathon brief; not interviewed.)*

## Product Purpose
Each day, three real-world charts are half finished: a line to draw on, six missing bars to drag, and a pie to split. Players guess how the real data goes, lock each answer, watch the real data reveal over their guess, and get a score out of 100. Success: players come back daily, compare with the crowd, and talk about the surprising chart in the comments.

## Positioning
Real data, shown with its title, that the player completes by hand across three chart types in one daily post; the reveal of how wrong your instinct was is the payoff. Other "draw the line" games use one chart type and live outside Reddit. *(Inferred.)*

## Operating Context
- Runs inside a Reddit post (Devvit Web). The feed card is inline and may only take taps; all drawing and dragging happens in expanded mode, full screen, opened by a Play tap.
- A new post every day at 12:00 UTC; older posts stay playable.
- Players may be logged out: they can play, but nothing is saved.
- Sharing a score is a comment reply, only after an explicit tap.

## Capabilities and Constraints
- Charts come from a frozen bank of 305 charts: World Bank (CC BY 4.0; OECD-compiled national accounts dropped), NOAA (US public domain), Wikimedia pageviews (CC0). Every chart shows a source credit.
- Rounds score line 40, bar 30, pie 30. The server keeps hidden values until a round is locked.
- Streaks, leaderboard (top 50 plus your place), "closer than X% of players" once 10 have played, crowd average line, previous days list.
- Client cannot load anything from outside Reddit: fonts and assets must be bundled. Inline view must load fast (under ~1 s).
- Must fit the viewport: no page scrolling while drawing; works from 320 px wide.

## Brand Commitments
- Name: **drawta** (lowercase).
- No Reddit trademarks, no Snoo, no third-party logos. Must not look generic or obviously AI-made (hackathon judging guidance).

## Evidence on Hand
- Real chart data and titles in `src/server/bank/*.json`.
- No players, testimonials or usage numbers yet: never invent them. Crowd and leaderboard figures in the browser harness are fixtures and must stay labelled as such.

## Product Principles
1. The chart is the game: the data, not decoration, carries the screen.
2. Instinct first, truth second: the reveal must land as a moment.
3. One minute, one screen at a time; hints in context, not instructions up front.
4. Honest data: every chart credited, nothing hidden revealed early.
5. Belongs to a community: the crowd's guess and the comments are part of the result.

## Accessibility & Inclusion
Every round can be played by keyboard; reveal motion respects reduced-motion settings; text and chart marks keep readable contrast in Reddit's light and dark themes. *(Inferred.)*
