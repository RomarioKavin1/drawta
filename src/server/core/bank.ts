import { barCharts, lineCharts, pieCharts } from '../bank';
import type { Bank } from './day';
import { PINNED } from './pins';

/** The only place the server takes its charts from. Frozen before the first public post. */
export const bank: Bank = {
  line: lineCharts,
  bar: barCharts,
  pie: pieCharts,
  pinned: PINNED,
};
