import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Heart, Bell, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useJoga } from '@/components/joga/joga-provider';
import { CourtCard } from '@/features/courts/court-card';
import { CourtDetail } from '@/features/courts/court-detail';
import { summarizeActivities } from '@/features/courts/activity';
import { demoPlayers } from '@/features/courts/demo';
import type { Court } from '@/features/courts/types';
export const Route = createFileRoute('/favoritos')({ component: FavoritesPage, head: () => ({ meta: [
 { title: 'Quadras favoritas — JOGA' }, { name: 'description', content: 'Suas quadras públicas favoritas e preferências de alertas de jogo no JOGA.' },
 { property: 'og:title', content: 'Quadras favoritas — JOGA' }, { property: 'og:description', content: 'Seus lugares de sempre, prontos para a próxima pelada.' },
 { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
] }) });
function FavoritesPage() {
 const { courts, activities, now, favorites } = useJoga();
 const [selected, setSelected] = useState<Court | null>(null);
 const [notifications, setNotifications] = useState<Record<string, boolean>>({});
 const [thresholds, setThresholds] = useState<Record<string, number>>({});
 const items = courts.filter(c => favorites.includes(c.id));
 return <main className="content-page relative"><div className="page-inner"><div className="page-eyebrow">SEUS LUGARES DE SEMPRE</div><h1 className="page-title">Quadras favoritas</h1><p className="page-subtitle">As quadras que você quer ter sempre por perto.</p>
 {items.length === 0 ? <div className="empty-state"><Heart/><h2>Qual é a sua quadra?</h2><p>Toque no coração de uma quadra no mapa. Ela aparece aqui pra você não perder o jogo.</p><Button asChild variant="action"><Link to="/"><MapPin/>Encontrar uma quadra</Link></Button></div> : <><div className="favorite-grid">{items.map(court => <div key={court.id}><CourtCard court={court} summary={summarizeActivities(activities.filter(a => a.court_id === court.id), demoPlayers, now)} onSelect={() => setSelected(court)}/><div className="switch-line"><div><strong className="flex items-center gap-1"><Bell size={13}/>Avisar quando encher</strong><span>Preferência de demonstração</span></div><Switch checked={notifications[court.id] ?? false} onCheckedChange={value => setNotifications(n => ({ ...n, [court.id]: value }))} aria-label={`Alertas de pico para ${court.name}`}/></div>{notifications[court.id] && <label className="block py-3"><span className="field-label">A partir de quantos jogadores?</span><input className="form-input" type="number" min={1} max={100} value={thresholds[court.id] ?? 4} onChange={e => setThresholds(values => ({ ...values, [court.id]: Number(e.target.value) }))}/></label>}</div>)}</div><p className="form-hint mt-5">Demonstração · Nenhuma notificação real será enviada.</p></>}
 </div>{selected && <CourtDetail court={selected} onClose={() => setSelected(null)}/>}</main>;
}
