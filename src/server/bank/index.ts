/**
 * The frozen chart bank, sorted by id. Built by `npm run bank`; see tools/bank/LICENCES.md before changing it.
 * Loaded as text because the server tsconfig does not list JSON files. tools/bank/validate.test.ts checks the content.
 */
import type { BarChart, LineChart, PieChart } from '../../shared/types';
import bar from './bar.json?raw';
import line from './line.json?raw';
import pie from './pie.json?raw';

export const lineCharts: readonly LineChart[] = JSON.parse(line);
export const barCharts: readonly BarChart[] = JSON.parse(bar);
export const pieCharts: readonly PieChart[] = JSON.parse(pie);
