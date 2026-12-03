# drawta

Daily Reddit game: finish a real line, bar and pie chart each day, titles shown, scored out of 100.

- **Target:** Reddit Game of the Day 2026: Best Daily Game ($15k) or Honorable Mention (10 x $1k). Judged on delightful UX, polish, Reddit-y, daily content.
- **Must have:** runs on Devvit Web inside a Reddit post; app listing link; public demo post in a subreddit under 200 members. Don't publish publicly during the hackathon.
- **Stack:** Devvit Web 0.15.4, React 19, SVG, Hono, Redis, Vite, vitest. No live data fetch, no AI, no Phaser.
- **UI:** designed with Impeccable (PRODUCT.md, DESIGN.md, `.impeccable/`), delegated by Romario on 3 Dec. Visual work lives in `src/client`; logic stays in hooks and `lib/`.
- **Contract:** `src/shared/types.ts` and `src/shared/scoring.ts`. Change deliberately, tests must pass.
- **Rules:** play happens in expanded mode (drawing gestures are rejected inline). Hidden values never reach the client before lock; the server scores. Every Redis key has a TTL of 30 days or less. No Reddit trademarks or third-party logos. Sharing is always an explicit tap.
- Notes live in `/Users/romariokavin/Documents/Base Obsidian Vault/Hackathons/2026-11 November/Reddit Game of the Day Hackathon 2026/Reddit Game of the Day Hackathon 2026.md` (spec: `Game Spec.md`).

Commands: `npm test` · `npm run test:types` · `npm run lint` · `npm run build` · `npm run dev` (playtest, needs `npx devvit login`).
