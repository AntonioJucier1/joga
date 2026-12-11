import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { UserRound, Check, LogIn, UserPlus, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { SportIcon } from '@/components/joga/sport-icon';
import { useJoga } from '@/components/joga/joga-provider';

export const Route = createFileRoute('/perfil')({
  component: ProfilePage,
  head: () => ({
    meta: [
      { title: 'Meu perfil — JOGA' },
      { name: 'description', content: 'Seu apelido, esportes favoritos e nível de jogo no JOGA.' },
      { property: 'og:title', content: 'Meu perfil — JOGA' },
      { property: 'og:description', content: 'Do seu jeito, no seu ritmo. Seu perfil de jogador no JOGA.' },
      { property: 'og:type', content: 'website' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
});

function ProfilePage() {
  const { userId, userEmail, signIn, signUp, signOut, profile, setProfile } = useJoga();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nickname, setNickname] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [draft, setDraft] = useState(profile);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handleAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthBusy(true);
    if (authMode === 'login') {
      await signIn(email, password);
    } else {
      await signUp(email, password, nickname);
    }
    setAuthBusy(false);
  };

  const submitProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfile({
      ...draft,
      nickname: draft.nickname.trim(),
      city: draft.city.trim(),
    });
  };

  if (!userId) {
    return (
      <main className="content-page">
        <div className="page-inner">
          <div className="page-eyebrow">SUA CONTA NO JOGO</div>
          <h1 className="page-title">{authMode === 'login' ? 'Entrar no JOGA' : 'Criar conta'}</h1>
          <p className="page-subtitle">
            Guarde suas quadras favoritas, monte sua galera de parceiros e receba avisos quando a pelada começar.
          </p>

          <div className="profile-layout">
            <aside className="profile-identity">
              <div className="profile-avatar">
                <UserRound />
              </div>
              <div>
                <h2>{authMode === 'login' ? 'Já joga com a gente?' : 'Novo na quadra?'}</h2>
                <p>Santos, SP</p>
                <div className="profile-demo-note">
                  {authMode === 'login'
                    ? 'Ainda não tem conta? Clique em Criar conta ao lado.'
                    : 'Já tem cadastro? Volte para Entrar.'}
                </div>
              </div>
            </aside>

            <form className="form-stack" onSubmit={handleAuth}>
              <div className="form-sports">
                <Button
                  type="button"
                  variant={authMode === 'login' ? 'selected' : 'chip'}
                  onClick={() => setAuthMode('login')}
                >
                  <LogIn size={16} /> Entrar
                </Button>
                <Button
                  type="button"
                  variant={authMode === 'register' ? 'selected' : 'chip'}
                  onClick={() => setAuthMode('register')}
                >
                  <UserPlus size={16} /> Criar conta
                </Button>
              </div>

              {authMode === 'register' && (
                <label>
                  <span className="field-label">Apelido na quadra</span>
                  <input
                    className="form-input"
                    placeholder="Como a galera te chama?"
                    required
                    maxLength={30}
                    value={nickname}
                    onChange={e => setNickname(e.target.value)}
                  />
                </label>
              )}

              <label>
                <span className="field-label">E-mail</span>
                <input
                  className="form-input"
                  type="email"
                  placeholder="voce@email.com"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </label>

              <label>
                <span className="field-label">Senha</span>
                <input
                  className="form-input"
                  type="password"
                  placeholder="Mínimo de 6 caracteres"
                  required
                  minLength={6}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </label>

              <Button type="submit" variant="action" disabled={authBusy} className="form-submit">
                {authMode === 'login' ? <LogIn /> : <UserPlus />}
                {authBusy ? 'Aguarde…' : authMode === 'login' ? 'Entrar na conta' : 'Criar minha conta'}
              </Button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="content-page">
      <div className="page-inner">
        <div className="page-eyebrow">SEU ESPAÇO NO JOGO</div>
        <h1 className="page-title">Meu perfil</h1>
        <p className="page-subtitle">Como a galera vai te conhecer na quadra.</p>
        <div className="profile-layout">
          <aside className="profile-identity">
            <div className="profile-avatar">
              {profile.nickname ? profile.nickname.slice(0, 2).toUpperCase() : <UserRound />}
            </div>
            <div>
              <h2>{profile.nickname || 'Qual é seu apelido?'}</h2>
              <p>{profile.city}</p>
              <div className="profile-demo-note">
                Conectado como <strong>{userEmail}</strong>
              </div>
              <Button type="button" variant="outline" size="sm" className="mt-3" onClick={signOut}>
                <LogOut size={15} /> Sair da conta
              </Button>
            </div>
          </aside>
          <form className="form-stack" onSubmit={submitProfile}>
            <label>
              <span className="field-label">Apelido na quadra</span>
              <input
                className="form-input"
                placeholder="Como a galera te chama?"
                required
                maxLength={30}
                value={draft.nickname}
                onChange={e => setDraft({ ...draft, nickname: e.target.value })}
              />
            </label>
            <label>
              <span className="field-label">Cidade</span>
              <input
                className="form-input"
                value={draft.city}
                required
                maxLength={80}
                onChange={e => setDraft({ ...draft, city: e.target.value })}
              />
            </label>
            <div>
              <span className="field-label">Seus esportes</span>
              <div className="form-sports">
                {(['Basquete', 'Futsal', 'Vôlei', 'FutPraia', 'Futevôlei'] as const).map(sport => (
                  <Button
                    type="button"
                    key={sport}
                    variant={draft.favorite_sports.includes(sport) ? 'selected' : 'chip'}
                    aria-pressed={draft.favorite_sports.includes(sport)}
                    onClick={() =>
                      setDraft({
                        ...draft,
                        favorite_sports: draft.favorite_sports.includes(sport)
                          ? draft.favorite_sports.filter(s => s !== sport)
                          : [...draft.favorite_sports, sport],
                      })
                    }
                  >
                    <SportIcon sport={sport} />
                    {sport}
                  </Button>
                ))}
              </div>
            </div>
            <label>
              <span className="field-label">Seu nível de jogo</span>
              <select
                className="form-input"
                value={draft.skill_level}
                onChange={e => setDraft({ ...draft, skill_level: e.target.value })}
              >
                <option>Iniciante</option>
                <option>Intermediário</option>
                <option>Avançado</option>
              </select>
            </label>
            <div className="switch-line">
              <div>
                <strong>Tenho bola</strong>
                <span>Uma bola na mochila já puxa uma pelada.</span>
              </div>
              <Switch
                checked={draft.has_ball}
                onCheckedChange={value => setDraft({ ...draft, has_ball: value })}
                aria-label="Tenho bola"
              />
            </div>
            <Button type="submit" variant="action" className="form-submit">
              <Check />
              Salvar perfil
            </Button>
          </form>
        </div>
      </div>
    </main>
  );
}