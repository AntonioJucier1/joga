export function isFutureSchedule(value: string, now: number) { const time = Date.parse(value); return Number.isFinite(time) && time > now; }
