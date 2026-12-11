import { Link } from '@tanstack/react-router';
import { Map, Heart, Users, UserRound, MapPin, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useJoga } from './joga-provider';

export function AppHeader() {
  const { activeCheckin, now, courts, leaveDemo, profile } = useJoga();
  const minutes = activeCheckin
    ? Math.max(0, Math.ceil((Date.parse(activeCheckin.expires_at) - now) / 60000))
    : 0;

  return (
    <>
      {activeCheckin && (
        <div className="checkin-banner">
          <span>
            <span className="live-dot" /> Na quadra ·{' '}
            {courts.find(c => c.id === activeCheckin.court_id)?.name}{' '}
            <strong>{minutes} min restantes</strong>
          </span>
          <Button variant="ghost" size="sm" onClick={leaveDemo}>
            Sair <ArrowUpRight />
          </Button>
        </div>
      )}
      <header className="app-header">
        <Link to="/" className="brand" aria-label="JOGA início">
          JOGA<span className="brand-period">.</span>
        </Link>
        <div className="header-divider" />
        <span className="brand-tagline">
          A cidade é a quadra.
          <br />O esporte é de todos.
        </span>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <Button asChild variant="ghost">
            <Link to="/" activeProps={{ className: 'nav-active' }} activeOptions={{ exact: true }}>
               Mapa ao vivo
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/favoritos" activeProps={{ className: 'nav-active' }}>
              <Heart /> Favoritas
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link to="/parceiros" activeProps={{ className: 'nav-active' }}>
              <Users /> Parceiros
            </Link>
          </Button>
        </nav>
        <div className="header-account">
          <span className="header-location">
            <MapPin size={14} /> {profile.city || 'Santos, SP'}
          </span>
          <Button asChild variant="outline" size="icon" className="avatar-button">
            <Link to="/perfil" aria-label="Meu perfil">
              {profile.nickname ? profile.nickname.slice(0, 2).toUpperCase() : <UserRound />}
            </Link>
          </Button>
        </div>
      </header>
    </>
  );
}

export function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Navegação no celular">
      {[
        { to: '/' as const, title: 'Mapa', Icon: Map },
        { to: '/favoritos' as const, title: 'Favoritas', Icon: Heart },
        { to: '/parceiros' as const, title: 'Parceiros', Icon: Users },
        { to: '/perfil' as const, title: 'Perfil', Icon: UserRound },
      ].map(({ to, title, Icon }) => (
        <Button key={to} asChild variant="ghost">
          <Link to={to} activeProps={{ className: 'nav-active' }} activeOptions={{ exact: true }}>
            <Icon />
            <span>{title}</span>
          </Link>
        </Button>
      ))}
    </nav>
  );
}