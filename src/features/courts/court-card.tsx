import { ArrowUpRight, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SportIcon } from '@/components/joga/sport-icon';
import { statusLabel } from './activity';
import type { Court, CourtSummary } from './types';
export function CourtCard({ court, summary, selected, onSelect }: { court: Court; summary: CourtSummary; selected?: boolean; onSelect: () => void }) {
 return <Button variant="court" className={`court-item ${selected ? 'is-selected' : ''}`} onClick={onSelect}>
  <div className="court-title-row"><h3>{court.name}</h3><ArrowUpRight/></div>
  <p className="court-neighborhood">{court.neighborhood} · {court.city}, {court.state}</p>
  <div className="court-sport-row">{court.sports.map(sport => <span className="sport-label" key={sport}><SportIcon sport={sport}/>{sport}</span>)}</div>
  <div className="court-activity-row"><span className={`status-label ${summary.status}`}>{statusLabel(summary.status)}</span><span className="player-count"><Users/><strong>{summary.total}</strong> na quadra{summary.coming > 0 ? ` · ${summary.coming} indo` : ''}</span></div>
 </Button>;
}
