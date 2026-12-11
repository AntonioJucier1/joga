import { useState } from 'react';
import { X, Heart, Lightbulb, Layers, Warehouse, MapPin, Navigation, CalendarDays, Eye, Star, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SportIcon } from '@/components/joga/sport-icon';
import { useJoga } from '@/components/joga/joga-provider';
import { ActivityDialog, type ActionMode } from '@/features/checkin/activity-dialog';
import { demoPlayers } from './demo';
import { statusLabel, summarizeActivities } from './activity';
import type { Court } from './types';

export function CourtDetail({ court, onClose }: { court: Court; onClose: () => void }) {
  const { userId, activities, now, favorites, toggleFavorite, addPartner, connections, profile } = useJoga();
  const [mode, setMode] = useState<ActionMode | null>(null);

  const active = activities.filter(a => a.court_id === court.id && a.is_active && Date.parse(a.expires_at) > now);
  const summary = summarizeActivities(active, demoPlayers, now);
  const players = demoPlayers.filter(p => active.some(a => a.user_id === p.id && a.activity_type === 'checked_in'));
  const ownPresent = Boolean(userId && active.some(a => a.user_id === userId && a.activity_type === 'checked_in'));
  const favorite = favorites.includes(court.id);

  const coverUrl = court.photo_url || '/joga-public-court.jpg.png';
  const hasRealPhoto = Boolean(court.photo_url);

  return (
    <>
      <aside className="court-detail" aria-label={`Detalhes: ${court.name}`}>
        <div className="detail-photo">
          <img
            src={coverUrl}
            alt={hasRealPhoto ? `Foto da ${court.name}` : 'Quadra pública ao ar livre, imagem ilustrativa'}
          />
          <span className="photo-credit">{hasRealPhoto ? 'Foto da quadra' : 'Imagem ilustrativa'}</span>
          <Button variant="ghost" size="icon" className="detail-close" aria-label="Fechar detalhes" onClick={onClose}>
            <X />
          </Button>
        </div>
        <div className="detail-body">
          <div className="detail-title">
            <div>
              <span className={`status-label ${summary.status}`}>{statusLabel(summary.status)}</span>
              <h2>{court.name}</h2>
              <p>
                {court.neighborhood} · {court.city}, {court.state}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={favorite ? 'favorite-selected' : ''}
              aria-label={favorite ? 'Remover dos favoritos' : 'Favoritar quadra'}
              onClick={() => toggleFavorite(court.id)}
            >
              <Heart />
            </Button>
          </div>
          <div className="court-sport-row mt-4">
            {court.sports.map(sport => (
              <span key={sport} className="sport-label">
                <SportIcon sport={sport} />
                {sport}
              </span>
            ))}
          </div>
          <div className="detail-facilities">
            <span>
              <Layers /> Piso {court.floor_condition.toLowerCase()}
            </span>
            <span>
              <Lightbulb />
              {court.has_lighting ? 'Iluminada' : 'Sem iluminação'}
            </span>
            <span>
              <Warehouse />
              {court.is_covered ? 'Coberta' : 'Ao ar livre'}
            </span>
          </div>
          {court.active_issue && (
            <div className="issue-alert">
              <TriangleAlert size={13} />
              {court.active_issue}
            </div>
          )}
          <div className="activity-stats">
            {[
              { title: 'Na quadra', count: summary.present },
              { title: 'Tô indo', count: summary.coming },
              { title: 'Agendados', count: summary.scheduled },
              { title: 'Avistados', count: summary.spotted },
            ].map(item => (
              <div key={item.title}>
                <strong>{item.count}</strong>
                <span>{item.title}</span>
              </div>
            ))}
          </div>
          {summary.hasBall && (
            <div className="ball-available">
              <SportIcon sport="Basquete" />
              <strong>Tem bola na quadra.</strong> Só falta você.
            </div>
          )}
          <div className="detail-actions">
            <Button variant="action" onClick={() => setMode('checked_in')}>
              <MapPin />
              Cheguei · Check-in GPS
            </Button>
            <Button variant="court" onClick={() => setMode('on_the_way')}>
              <Navigation />
              Tô indo
            </Button>
            <Button variant="court" onClick={() => setMode('scheduled')}>
              <CalendarDays />
              Marcar horário
            </Button>
            <Button variant="ghost" onClick={() => setMode('spotted')}>
              <Eye />
              Passei perto
            </Button>
          </div>
          <div className="detail-section-heading">
            <h3>Quem tá na quadra</h3>
            <span>{players.length + (ownPresent ? 1 : 0)} jogadores</span>
          </div>
          {players.length === 0 && !ownPresent && (
            <p className="form-hint py-4">Ninguém fez check-in ainda. Que tal puxar o jogo?</p>
          )}
          {players.map(player => (
            <div className="player-row" key={player.id}>
              <div className="player-avatar">{player.nickname.slice(0, 2).toUpperCase()}</div>
              <div className="player-info">
                <strong>
                  {player.nickname}
                  {player.has_ball && <SportIcon sport="Basquete" />}
                </strong>
                <span>{player.skill_level}</span>
              </div>
              <Button
                variant="outline"
                disabled={connections.some(c => c.id === player.id)}
                onClick={() => addPartner(player.id, player.nickname)}
              >
                {connections.some(c => c.id === player.id) ? 'Pendente' : 'Adicionar'}
              </Button>
            </div>
          ))}
          {ownPresent && (
            <div className="player-row">
              <div className="player-avatar">{(profile.nickname || 'EU').slice(0, 2).toUpperCase()}</div>
              <div className="player-info">
                <strong>{profile.nickname || 'Você'}</strong>
                <span>{profile.skill_level}</span>
              </div>
            </div>
          )}
          <Button variant="ghost" className="review-button" onClick={() => setMode('review')}>
            <Star />
            Avaliar quadra
          </Button>
        </div>
      </aside>
      {mode && <ActivityDialog court={court} mode={mode} onClose={() => setMode(null)} />}
    </>
  );
}