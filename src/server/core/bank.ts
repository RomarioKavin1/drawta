import { barCharts, lineCharts, pieCharts } from '../bank';
import type { Bank } from './day';

/** The only place the server takes its charts from. Frozen before the first public post. */
export const bank: Bank = {
  line: lineCharts,
  bar: barCharts,
  pie: pieCharts,
  /** Days posted before the OECD-linked charts were dropped (3 Dec 2026) keep their charts. */
  pinned: {
    0: ['wb-line-nv-ind-totl-kd-zg-cri', 'wiki-bar-pasta-shapes', 'wb-pie-age-mar'],
    1: ['noaa-line-rain-month-tampa', 'noaa-bar-west-2022', 'wb-pie-land-idn'],
  },
};
