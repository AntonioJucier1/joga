import type { Activity, CourtSummary, Player } from './types';
export const FALLBACK_LOCATION = { lat: -23.9701, lng: -46.3324 };
export const ON_THE_WAY_MINUTES = 45;
export const CHECKIN_MINUTES = 60;
export function summarizeActivities(activities: Activity[], players: Player[], now: number): CourtSummary {
  const active = activities.filter(a => a.is_active && Date.parse(a.expires_at) > now);
  const present = active.filter(a => a.activity_type === 'checked_in').length;
  const coming = active.filter(a => a.activity_type === 'on_the_way').length;
  const scheduled = active.filter(a => a.activity_type === 'scheduled').length;
  const spotted = active.filter(a => a.activity_type === 'spotted').reduce((sum, a) => sum + a.estimated_players, 0);
  const total = present + spotted;
  const hasBall = active.some(a => a.bringing_ball || players.some(p => p.id === a.user_id && p.has_ball));
  return { present, coming, scheduled, spotted, total, hasBall, status: total >= 4 ? 'live' : total > 0 || coming > 0 ? 'warming' : 'empty' };
}
export function statusLabel(status: CourtSummary['status']) {
  return status === 'live' ? 'Bola rolando' : status === 'warming' ? 'Esquentando' : 'Livre pra jogar';
}
