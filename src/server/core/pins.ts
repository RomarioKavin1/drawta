/**
 * Days already posted keep the charts they were posted with, whatever the bank becomes.
 * Add a day here before changing the bank once that day has been posted (posts go up at 12:00 UTC).
 * tools/bank/build.ts always keeps these charts and fails if one is missing.
 */
export const PINNED: Readonly<Record<number, readonly [string, string, string]>> = {
  0: ['wb-line-nv-ind-totl-kd-zg-cri', 'wiki-bar-pasta-shapes', 'wb-pie-age-mar'],
  1: ['noaa-line-rain-month-tampa', 'noaa-bar-west-2022', 'wb-pie-land-idn'],
};
