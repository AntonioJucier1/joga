import { useEffect, useRef, useState } from 'react';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';
import { LocateFixed, Minus, Plus, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FALLBACK_LOCATION, summarizeActivities } from './activity';
import { demoPlayers } from './demo';
import type { Activity, Court } from './types';
interface Props { courts: Court[]; activities: Activity[]; now: number; selected: Court | null; onSelect: (court: Court) => void; adding: boolean; onPlace: (lat: number, lng: number) => void }
export default function CourtMap({ courts, activities, now, selected, onSelect, adding, onPlace }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef<LayerGroup | null>(null);
  const handlers = useRef({ onSelect, onPlace, adding });
  const [ready, setReady] = useState(false);
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState('');
  useEffect(() => { handlers.current = { onSelect, onPlace, adding }; }, [onSelect, onPlace, adding]);
  useEffect(() => {
    let cancelled = false;
    let observer: ResizeObserver | null = null;
    void import('leaflet').then(L => {
      if (cancelled || !container.current || map.current) return;
      const instance = L.map(container.current, { zoomControl: false, attributionControl: true }).setView([FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lng], window.innerWidth > 900 ? 14 : 13);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }).addTo(instance);
      markers.current = L.layerGroup().addTo(instance);
      map.current = instance;
      instance.on('click', event => { if (handlers.current.adding) handlers.current.onPlace(event.latlng.lat, event.latlng.lng); });
      observer = new ResizeObserver(() => instance.invalidateSize());
      observer.observe(container.current);
      setReady(true);
      navigator.geolocation?.getCurrentPosition(position => {
        if (cancelled) return;
        L.circleMarker([position.coords.latitude, position.coords.longitude], { radius: 7, className: 'user-location-marker' }).addTo(instance);
        instance.setView([position.coords.latitude, position.coords.longitude], 14);
      }, () => {}, { timeout: 5000, maximumAge: 60000 });
    }).catch(() => setGpsError('Não deu pra carregar o mapa. Tente recarregar.'));
    return () => { cancelled = true; observer?.disconnect(); map.current?.remove(); map.current = null; markers.current = null; };
  }, []);
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    void import('leaflet').then(L => {
      if (cancelled || !markers.current) return;
      markers.current.clearLayers();
      courts.forEach(court => {
        const summary = summarizeActivities(activities.filter(a => a.court_id === court.id), demoPlayers, now);
        const icon = L.divIcon({ className: 'court-pin-wrapper', html: `<div class="court-pin pin-${summary.status}${selected?.id === court.id ? ' pin-selected' : ''}"><span class="pin-ball">${court.sports.includes('Basquete') ? '◉' : court.sports.includes('Vôlei') ? '◈' : '⬡'}</span><strong>${summary.total}</strong></div>`, iconSize: [62, 40], iconAnchor: [31, 45] });
        L.marker([court.lat, court.lng], { icon, title: `${court.name}: ${summary.total} jogadores`, keyboard: true }).on('click', () => handlers.current.onSelect(court)).addTo(markers.current);
      });
    });
    return () => { cancelled = true; };
  }, [courts, activities, now, selected, ready]);
  useEffect(() => { if (selected && map.current) map.current.flyTo([selected.lat, selected.lng], 15, { duration: 0.6 }); }, [selected]);
  const locate = () => {
    if (!navigator.geolocation) { setGpsError('Seu navegador não oferece localização.'); return; }
    setLocating(true); setGpsError('');
    navigator.geolocation.getCurrentPosition(position => { map.current?.flyTo([position.coords.latitude, position.coords.longitude], 15); setLocating(false); }, () => { setLocating(false); setGpsError('Localização indisponível. Mostrando Santos, SP.'); map.current?.setView([FALLBACK_LOCATION.lat, FALLBACK_LOCATION.lng], 14); }, { enableHighAccuracy: true, timeout: 10000 });
  };
  return <><div ref={container} className={`court-map ${adding ? 'placing-court' : ''}`} aria-label="Mapa das quadras de Santos"/>{!ready && <div className="map-loading"><LoaderCircle className="animate-spin"/> Abrindo o mapa…</div>}
    <div className="map-controls"><Button variant="outline" size="icon" title="Minha localização" aria-label="Minha localização" onClick={locate}>{locating ? <LoaderCircle className="animate-spin"/> : <LocateFixed/>}</Button><div className="zoom-controls"><Button variant="ghost" size="icon" aria-label="Aumentar mapa" title="Aumentar mapa" onClick={() => map.current?.zoomIn()}><Plus/></Button><Button variant="ghost" size="icon" aria-label="Diminuir mapa" title="Diminuir mapa" onClick={() => map.current?.zoomOut()}><Minus/></Button></div></div>
    {gpsError && <div className="map-error" role="status">{gpsError}</div>}
  </>;
}
