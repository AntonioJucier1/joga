import { describe, expect, it } from 'vitest';
import { CHECKIN_MINUTES, FALLBACK_LOCATION, ON_THE_WAY_MINUTES, summarizeActivities } from './activity';
import { makeDemoActivities, demoPlayers } from './demo';
import { GPS_CHECK_INTERVAL, RENEW_EXTENSION, RENEW_THRESHOLD, shouldRenew } from '../checkin/use-checkin-renewal';
const now = Date.parse('2026-12-08T18:00:00Z');
const base = makeDemoActivities(now)[0];
if (!base) throw new Error('Missing fixture');
describe('Court activity rules', () => {
  it('uses Santos as GPS fallback', () => { expect(FALLBACK_LOCATION).toEqual({ lat: -23.9701, lng: -46.3324 }); });
  it('marks 4 players as bola rolando', () => { expect(summarizeActivities([{ ...base, activity_type: 'spotted', estimated_players: 4 }], [], now).status).toBe('live'); });
  it('marks 1 to 3 players as esquentando', () => { for (const estimated_players of [1, 2, 3]) expect(summarizeActivities([{ ...base, activity_type: 'spotted', estimated_players }], [], now).status).toBe('warming'); });
  it('marks on the way activity as warming even with no present players', () => { expect(summarizeActivities([{ ...base, activity_type: 'on_the_way' }], [], now).status).toBe('warming'); });
  it('ignores inactive activity', () => { expect(summarizeActivities([{ ...base, is_active: false }], [], now).total).toBe(0); });
  it('ignores expired activity including exactly now', () => { expect(summarizeActivities([{ ...base, expires_at: new Date(now).toISOString() }], [], now).total).toBe(0); });
  it('counts checked-in players and spotted estimates together', () => { expect(summarizeActivities([base, { ...base, id: 's', activity_type: 'spotted', estimated_players: 3 }], [], now).total).toBe(4); });
  it('recognizes ball availability from the player profile', () => { expect(summarizeActivities([{ ...base, bringing_ball: false }], demoPlayers, now).hasBall).toBe(true); });
  it('expires on-the-way after 45 minutes', () => { expect(ON_THE_WAY_MINUTES).toBe(45); });
  it('uses 60 minutes for check-in', () => { expect(CHECKIN_MINUTES).toBe(60); });
});
describe('GPS renewal', () => {
  it('checks every 10 minutes', () => { expect(GPS_CHECK_INTERVAL).toBe(600000); });
  it('uses a 15 minute renewal window', () => { expect(RENEW_THRESHOLD).toBe(900000); expect(shouldRenew({ ...base, expires_at: new Date(now + 900000).toISOString() }, now)).toBe(true); expect(shouldRenew({ ...base, expires_at: new Date(now + 900001).toISOString() }, now)).toBe(false); });
  it('extends check-in by 60 minutes', () => { expect(RENEW_EXTENSION).toBe(3600000); });
  it('does not renew expired or non check-in activity', () => { expect(shouldRenew({ ...base, expires_at: new Date(now).toISOString() }, now)).toBe(false); expect(shouldRenew({ ...base, activity_type: 'on_the_way', expires_at: new Date(now + 1000).toISOString() }, now)).toBe(false); });
});
