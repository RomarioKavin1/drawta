/**
 * Days already posted keep the charts they were posted with, whatever the bank becomes.
 * Add a day here before changing the bank once that day has been posted (posts go up at 12:00 UTC).
 * Run 1's two days were retired when the count restarted (RUN in day.ts).
 * tools/bank/build.ts always keeps these charts and fails if one is missing.
 */
/** Days up to this one have been posted: the build keeps their charts byte for byte, whatever the sources say now. */
export const POSTED_THROUGH = 0;

export const PINNED: Readonly<Record<number, readonly [string, string, string]>> = {
  // Run 2 (from 3 Dec 2026): days 0-20 picked by hand for charts people can guess.
  0: ['wiki-line-mariah-carey', 'wiki-bar-pokemon', 'wiki-pie-streaming-services'],
  1: ['wiki-line-halloween', 'wiki-bar-fast-food-chains', 'ssa-pie-harry-potter-names-2010'],
  2: ['ssa-line-moana-f-2000', 'wiki-bar-game-consoles', 'wiki-pie-coffee-chains'],
  3: ['wiki-line-super-bowl', 'wiki-bar-superheroes', 'wiki-pie-pets'],
  4: ['wiki-line-eggnog', 'ssa-bar-disney-heroine-names-2025', 'wiki-pie-phones'],
  5: ['wiki-line-taylor-swift', 'wiki-bar-dog-breeds', 'wiki-pie-video-game-series'],
  // Days 6-20 re-picked after the 4 Dec data audit; winter topics lead into the holidays (day 18 is 21 Dec).
  6: ['wiki-line-groundhog-day', 'wiki-bar-social-apps', 'ssa-pie-friends-characters-names-2000'],
  7: ['ssa-line-arya-f-2005', 'wiki-bar-disney-films', 'wiki-pie-toy-brands'],
  8: ['wiki-line-thanksgiving', 'fte-bar-thanksgiving-sides', 'wiki-pie-tech-giants'],
  9: ['wiki-line-gingerbread', 'wiki-bar-big-cities', 'wiki-pie-famous-paintings'],
  10: ['wiki-line-daylight-saving-time', 'wiki-bar-sports', 'ssa-pie-stranger-things-names-2022'],
  11: ['ssa-line-elsa-f-1995', 'wiki-bar-pop-stars', 'wiki-pie-messaging-apps'],
  12: ['wiki-line-reindeer', 'wiki-bar-car-brands', 'fte-pie-steak'],
  13: ['wiki-line-fireworks', 'wiki-bar-dinosaurs', 'ssa-pie-twilight-names-2010'],
  14: ['ssa-line-ariel-f-1975', 'wiki-bar-hit-tv-shows', 'wiki-pie-famous-towers'],
  15: ['wiki-line-snowflake', 'wiki-bar-cartoon-characters', 'wiki-pie-planets-close-to-the-sun'],
  16: ['ssa-line-hermione-f-1995', 'wiki-bar-famous-landmarks', 'wiki-pie-winter-sports'],
  17: ['wiki-line-april-fools-day', 'wiki-bar-sitcoms', 'fte-pie-cranberry-sauce'],
  18: ['wiki-line-winter-solstice', 'wiki-bar-month-nutcracker', 'ssa-pie-big-bang-theory-names-2012'],
  19: ['wiki-line-snowman', 'wiki-bar-month-ice-skating', 'ssa-pie-paw-patrol-names-2018'],
  20: ['wiki-line-new-year-s-resolution', 'ssa-bar-flower-names-2025', 'nps-pie-season-yell'],
};
