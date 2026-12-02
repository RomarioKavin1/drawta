import { fallbackBank } from './fallbackBank';
import type { Bank } from './day';

/**
 * The only place the server takes its charts from.
 * REPLACE when src/server/bank exists:
 *   import { lineBank, barBank, pieBank } from '../bank';
 *   export const bank: Bank = { line: lineBank, bar: barBank, pie: pieBank };
 */
export const bank: Bank = fallbackBank;
