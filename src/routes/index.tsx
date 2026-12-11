import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense, useMemo, useState } from "react";
import { MapPin, Search, Plus, ArrowUpRight, ChevronDown, HeartHandshake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SportIcon } from "@/components/joga/sport-icon";
import { useJoga } from "@/components/joga/joga-provider";
import { CourtCard } from "@/features/courts/court-card";
import { CourtDetail } from "@/features/courts/court-detail";
import { AddCourtDialog } from "@/features/courts/add-court-dialog";
import { summarizeActivities } from "@/features/courts/activity";
import { demoPlayers } from "@/features/courts/demo";
import { sports, type Court, type SportFilter } from "@/features/courts/types";
const CourtMap = lazy(() => import("@/features/courts/court-map"));
export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({ meta: [
    { title: 'JOGA — Mapa de quadras e peladas' },
    { name: 'description', content: 'Encontre quadras públicas, veja quem está jogando e combine sua próxima pelada no JOGA.' },
    { property: 'og:title', content: 'JOGA — Mapa de quadras e peladas' },
    { property: 'og:description', content: 'A cidade é a quadra. O esporte é de todos. Encontre o próximo jogo.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
});
function Index() {
 const { courts, activities, now } = useJoga();
 const [sport, setSport] = useState<SportFilter>('Todos');
 const [search, setSearch] = useState('');
 const [selected, setSelected] = useState<Court | null>(null);
 const [adding, setAdding] = useState(false);
 const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
 const [expanded, setExpanded] = useState(false);
 const [sort, setSort] = useState('active');
 const filteredActivities = useMemo(() => activities.filter(a => sport === 'Todos' || a.sport === sport), [activities, sport]);
 const visible = useMemo(() => courts.filter(c => (sport === 'Todos' || c.sports.includes(sport)) && `${c.name} ${c.neighborhood}`.toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR'))).map(court => ({ court, summary: summarizeActivities(filteredActivities.filter(a => a.court_id === court.id), demoPlayers, now) })).sort((a, b) => sort === 'name' ? a.court.name.localeCompare(b.court.name) : b.summary.total - a.summary.total || b.summary.coming - a.summary.coming), [courts, sport, search, filteredActivities, now, sort]);
 const select = (court: Court) => { setSelected(court); setExpanded(false); setAdding(false); };
 const searchInput = <div className="search-field"><Search/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar quadra ou bairro" aria-label="Buscar quadra ou bairro"/></div>;
 const renderCards = (limit?: number) => visible.slice(0, limit ?? visible.length).map(({ court, summary }) => <CourtCard key={court.id} court={court} summary={summary} selected={selected?.id === court.id} onSelect={() => select(court)}/>);
 return <main className="map-page">
  <aside className="explore-panel"><div className="explore-heading"><div className="local-label"><MapPin/> SANTOS, SP <span>·</span> QUADRAS PÚBLICAS</div><h1>Bora pra quadra?</h1><p>Tem jogo acontecendo. Encontre o seu.</p>{searchInput}</div>
   <div className="nearby-topline"><h2>Quadras pela cidade <span>({visible.length})</span></h2><label className="sr-only" htmlFor="court-sort">Ordenar quadras</label><select id="court-sort" className="text-[10px] text-muted-foreground bg-transparent max-w-28 cursor-pointer" value={sort} onChange={e => setSort(e.target.value)}><option value="active">Mais movimentadas</option><option value="name">Nome da quadra</option></select></div>
   <div className="court-list">{renderCards()}{visible.length === 0 && <div className="empty-results">Nenhuma quadra por aqui com esse filtro.<br/><Button variant="link" onClick={() => { setSearch(''); setSport('Todos'); }}>Limpar filtros</Button></div>}</div>
   <div className="sidebar-footer"><HeartHandshake/><div><strong>O jogo é melhor junto.</strong>Dados ao vivo da comunidade.</div></div>
  </aside>
  <section className="map-area" aria-label="Mapa ao vivo"><ClientOnly fallback={<div className="map-loading">Abrindo o mapa…</div>}><Suspense fallback={<div className="map-loading">Abrindo o mapa…</div>}><CourtMap courts={visible.map(item => item.court)} activities={filteredActivities} now={now} selected={selected} onSelect={select} adding={adding} onPlace={(lat, lng) => { setLocation({ lat, lng }); setAdding(false); }}/></Suspense></ClientOnly>
   <div className="map-toolbar"><div className="sport-chips" aria-label="Filtrar por esporte">{sports.map(item => <Button key={item} variant={sport === item ? 'selected' : 'chip'} onClick={() => { setSport(item); setSelected(null); }} aria-pressed={sport === item}>{item !== 'Todos' && <SportIcon sport={item}/>} {item}</Button>)}</div><Button variant="outline" className="add-court-button" title={adding ? 'Cancelar cadastro' : 'Adicionar quadra pública'} aria-label={adding ? 'Cancelar cadastro' : 'Adicionar quadra pública'} onClick={() => { setAdding(!adding); setSelected(null); setExpanded(false); }}>{adding ? <X/> : <Plus/>}<span className="add-label">Adicionar quadra</span></Button></div>
   {adding && <div className="placing-notice">Toque no mapa onde fica a quadra pública.</div>}
   <div className="map-legend"><span className="status-label live">Bola rolando</span><span className="status-label warming">Esquentando</span><span className="status-label empty">Livre pra jogar</span></div>
   {!selected && <div className={`mobile-nearby ${expanded ? 'expanded' : ''}`}><div className="mobile-nearby-top"><strong>Quadras pela cidade · {visible.length}</strong><Button variant="ghost" onClick={() => setExpanded(!expanded)}>{expanded ? 'Recolher' : 'Ver todas'}{expanded ? <ChevronDown size={13}/> : <ArrowUpRight size={13}/>}</Button></div>{expanded && searchInput}{renderCards(expanded ? undefined : 1)}{visible.length === 0 && <div className="empty-results">Nenhuma quadra com esse filtro.</div>}</div>}
   {selected && <CourtDetail key={selected.id} court={selected} onClose={() => setSelected(null)}/>}
  </section>{location && <AddCourtDialog location={location} onClose={() => setLocation(null)}/>}
 </main>;
}
