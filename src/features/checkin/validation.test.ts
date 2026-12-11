import { expect, it } from 'vitest';
import { isFutureSchedule } from './validation';
it('only accepts a future time for scheduled activity', () => {
 const now = Date.parse('2026-12-08T18:00:00Z');
 expect(isFutureSchedule('2026-12-08T18:01:00Z', now)).toBe(true);
 expect(isFutureSchedule('2026-12-08T18:00:00Z', now)).toBe(false);
 expect(isFutureSchedule('2026-12-08T17:59:00Z', now)).toBe(false);
 expect(isFutureSchedule('', now)).toBe(false);
});
