import { useEffect, useRef } from 'react';
import type { Activity } from '../courts/types';
export const GPS_CHECK_INTERVAL = 10 * 60 * 1000;
export const RENEW_THRESHOLD = 15 * 60 * 1000;
export const RENEW_EXTENSION = 60 * 60 * 1000;
export function shouldRenew(activity: Activity, now: number) {
  const remaining = Date.parse(activity.expires_at) - now;
  return activity.is_active && activity.activity_type === 'checked_in' && remaining > 0 && remaining <= RENEW_THRESHOLD;
}
export function useCheckinRenewal(activity: Activity | null, renew: (id: string, lat: number, lng: number) => Promise<void>, onError: (message: string) => void) {
  const latest = useRef({ activity, renew, onError });
  useEffect(() => { latest.current = { activity, renew, onError }; }, [activity, renew, onError]);
  useEffect(() => {
    let pending = false;
    let disposed = false;
    const check = () => {
      const current = latest.current.activity;
      if (disposed || pending || !current || !shouldRenew(current, Date.now()) || !navigator.geolocation) return;
      pending = true;
      navigator.geolocation.getCurrentPosition(position => {
        if (disposed) { pending = false; return; }
        void latest.current.renew(current.id, position.coords.latitude, position.coords.longitude)
          .catch(() => latest.current.onError('Não deu pra renovar. Confira seu check-in.'))
          .finally(() => { pending = false; });
      }, () => { pending = false; if (!disposed) latest.current.onError('Ative a localização para renovar seu check-in.'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    };
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    const timer = window.setInterval(check, GPS_CHECK_INTERVAL);
    document.addEventListener('visibilitychange', onVisible);
    check();
    return () => { disposed = true; window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
}
