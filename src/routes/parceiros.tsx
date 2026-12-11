import { createFileRoute, Link } from '@tanstack/react-router';
import { useState, type FormEvent } from 'react';
import { Users, MapPin, MessageCircle, Clock, Search, UserPlus, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useJoga, type PlayerSearchResult } from '@/components/joga/joga-provider';
import { InviteDialog } from '@/features/partners/invite-dialog';

export const Route = createFileRoute('/parceiros')({
  component: PartnersPage,
  head: () => ({
    meta: [
      { title: 'Parceiros de jogo — JOGA' },
      { name: 'description', content: 'Encontre seus parceiros de quadra e compartilhe convites de pelada no JOGA.' },
      { property: 'og:title', content: 'Parceiros de jogo — JOGA' },
      { property: 'og:description', content: 'A mesma galera, muitos jogos. Chame seus parceiros para uma pelada.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
});

function PartnersPage() {
  const { userId, connections, searchPlayers, addPartner, acceptPartner } = useJoga();
  const [tab, setTab] = useState<'all' | 'pending'>('all');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlayerSearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  const visible = connections.filter(c => tab === 'all' || c.status === 'pending');

  const handleSearch = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    const found = await searchPlayers(query);
    setResults(found);
    setSearching(false);
    if (found.length === 0) {
      toast.info('Nenhum jogador encontrado com esse apelido.');
    }
  };

  const enableNotifications = async () => {
    if (!('Notification' in window)) {
      toast.error('Este navegador não suporta notificações.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      toast.success('Notificações ativadas! Você será avisado quando um parceiro entrar na quadra.');
    } else {
      toast.info('Permissão de notificação não concedida.');
    }
  };

  return (
    <main className="content-page">
      <div className="page-inner">
        <div className="page-eyebrow">NINGUÉM JOGA SOZINHO</div>
        <div className="page-heading-row">
          <h1 className="page-title">Parceiros de jogo</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={enableNotifications}>
              <Bell size={16} /> Ativar avisos
            </Button>
            <Button variant="action" onClick={() => setInviteOpen(true)}>
              <MessageCircle /> Chamar pra jogar
            </Button>
          </div>
        </div>
        <p className="page-subtitle">
          Adicione sua galera pelo apelido para receber avisos quando eles fizerem check-in na quadra.
        </p>

        {!userId ? (
          <div className="empty-state">
            <Users />
            <h2>Entre na sua conta para ver seus parceiros</h2>
            <p>Crie seu perfil gratuitamente e conecte-se com quem joga com você em Santos.</p>
            <Button asChild variant="action">
              <Link to="/perfil">Entrar ou criar conta</Link>
            </Button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSearch} className="mb-6 flex gap-2">
              <input
                className="form-input flex-1"
                placeholder="Buscar jogador pelo apelido (ex.: Antonio)..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              <Button type="submit" variant="action" disabled={searching}>
                <Search size={16} /> {searching ? 'Buscando…' : 'Buscar'}
              </Button>
            </form>

            {results.length > 0 && (
              <div className="partner-list mb-6">
                {results.map(player => {
                  const existing = connections.find(c => c.id === player.id);
                  return (
                    <div className="player-row" key={player.id}>
                      <div className="player-avatar">{player.nickname.slice(0, 2).toUpperCase()}</div>
                      <div className="player-info">
                        <strong>{player.nickname}</strong>
                        <span>
                          {player.city} · {player.favorite_sports.join(', ')}
                        </span>
                      </div>
                      {existing ? (
                        <span className="player-count">
                          {existing.status === 'accepted' ? 'Já é parceiro' : 'Convite pendente'}
                        </span>
                      ) : (
                        <Button variant="action" size="sm" onClick={() => addPartner(player.id, player.nickname)}>
                          <UserPlus size={15} /> Adicionar
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="partner-tabs">
              <Button variant={tab === 'all' ? 'selected' : 'chip'} onClick={() => setTab('all')}>
                Todos · {connections.length}
              </Button>
              <Button variant={tab === 'pending' ? 'selected' : 'chip'} onClick={() => setTab('pending')}>
                Pendentes · {connections.filter(c => c.status === 'pending').length}
              </Button>
            </div>

            {visible.length === 0 ? (
              <div className="empty-state">
                <Users />
                <h2>{tab === 'pending' ? 'Tudo certo por aqui' : 'O próximo parceiro tá na quadra'}</h2>
                <p>
                  {tab === 'pending'
                    ? 'Nenhum convite pendente no momento.'
                    : 'Busque o apelido de um amigo acima ou abra uma quadra no mapa para adicionar quem está jogando.'}
                </p>
                <Button asChild variant="action">
                  <Link to="/">
                    <MapPin /> Ver quem tá jogando
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="partner-list">
                {visible.map(c => (
                  <div className="player-row" key={c.id}>
                    <div className="player-avatar">{c.nickname.slice(0, 2).toUpperCase()}</div>
                    <div className="player-info">
                      <strong>{c.nickname}</strong>
                      <span>
                        {c.status === 'pending'
                          ? c.incoming
                            ? 'Quer ser seu parceiro de quadra'
                            : 'Aguardando resposta do convite'
                          : 'Parceiro conectado · avisos ativos'}
                      </span>
                    </div>
                    {c.status === 'pending' ? (
                      c.incoming ? (
                        <Button variant="action" onClick={() => acceptPartner(c.id)}>
                          Aceitar
                        </Button>
                      ) : (
                        <span className="player-count">
                          <Clock /> Pendente
                        </span>
                      )
                    ) : (
                      <Button variant="outline" onClick={() => setInviteOpen(true)}>
                        <MessageCircle /> Convidar
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      {inviteOpen && <InviteDialog onClose={() => setInviteOpen(false)} />}
    </main>
  );
}