import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { demoCourts } from '@/features/courts/demo';
import type { Activity, Court, Sport } from '@/features/courts/types';
import { useCheckinRenewal } from '@/features/checkin/use-checkin-renewal';

export interface ProfileDraft {
  nickname: string;
  city: string;
  favorite_sports: string[];
  skill_level: string;
  has_ball: boolean;
}

export interface ConnectionDraft {
  id: string;
  nickname: string;
  status: 'pending' | 'accepted';
  incoming: boolean;
}

export interface PlayerSearchResult {
  id: string;
  nickname: string;
  city: string;
  favorite_sports: Sport[];
}

interface JogaState {
  userId: string | null;
  userEmail: string | null;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, nickname: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  courts: Court[];
  activities: Activity[];
  now: number;
  favorites: string[];
  toggleFavorite: (id: string) => void;
  registerDemo: (activity: Omit<Activity, 'id'>) => Promise<void>;
  leaveDemo: () => Promise<void>;
  activeCheckin: Activity | null;
  profile: ProfileDraft;
  setProfile: (profile: ProfileDraft) => Promise<void>;
  connections: ConnectionDraft[];
  searchPlayers: (query: string) => Promise<PlayerSearchResult[]>;
  addPartner: (id: string, nickname?: string) => Promise<void>;
  acceptPartner: (id: string) => Promise<void>;
  addCourt: (court: Court) => Promise<void>;
}

const JogaContext = createContext<JogaState | null>(null);

const sportToDb: Record<string, string> = {
  Basquete: 'basquete',
  Futsal: 'futsal',
  'Vôlei': 'volei',
  FutPraia: 'futpraia',
  'Futevôlei': 'futevolei',
};

const sportFromDb: Record<string, Sport> = {
  basquete: 'Basquete',
  futsal: 'Futsal',
  volei: 'Vôlei',
  futpraia: 'FutPraia',
  futevolei: 'Futevôlei',
};

const skillToDb: Record<string, string> = {
  Iniciante: 'iniciante',
  'Intermediário': 'intermediario',
  'Avançado': 'avancado',
};

const skillFromDb: Record<string, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

const defaultProfile: ProfileDraft = {
  nickname: '',
  city: 'Santos, SP',
  favorite_sports: ['Basquete'],
  skill_level: 'Intermediário',
  has_ball: false,
};

function getCurrentPosition(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('GPS indisponível neste dispositivo.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => reject(new Error('Permita o acesso à localização para confirmar presença na quadra.')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

function sendSystemNotification(title: string, body: string) {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}

export function JogaProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [courts, setCourts] = useState<Court[]>(demoCourts);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [now, setNow] = useState(() => Date.now());
  const [favorites, setFavorites] = useState<string[]>([]);
  const [profile, setProfileState] = useState<ProfileDraft>(defaultProfile);
  const [connections, setConnections] = useState<ConnectionDraft[]>([]);

  const courtsRef = useRef<Court[]>(courts);
  const connectionsRef = useRef<ConnectionDraft[]>(connections);
  courtsRef.current = courts;
  connectionsRef.current = connections;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const loadData = useCallback(async (uid: string | null) => {
    const [{ data: courtsData }, { data: actData }] = await Promise.all([
      supabase.from('courts').select('*').order('created_at', { ascending: true }),
      supabase.from('court_activity').select('*').eq('is_active', true).gt('expires_at', new Date().toISOString()),
    ]);

    if (courtsData && courtsData.length > 0) {
      setCourts(
        courtsData.map(row => ({
          id: row.id,
          name: row.name,
          neighborhood: row.neighborhood ?? '',
          city: row.city,
          state: row.state,
          lat: row.lat,
          lng: row.lng,
          sports: (row.sports ?? []).map((s: string) => sportFromDb[s] ?? 'Basquete'),
          is_covered: row.is_covered,
          has_lighting: row.has_lighting,
          floor_condition: row.floor_condition,
          active_issue: row.active_issue,
        }))
      );
    }

    if (actData) {
      setActivities(
        actData.map(row => ({
          id: row.id,
          court_id: row.court_id,
          user_id: row.user_id,
          activity_type: row.activity_type,
          sport: sportFromDb[row.sport] ?? 'Basquete',
          estimated_players: row.estimated_players,
          bringing_ball: row.bringing_ball,
          bringing_extras: Boolean(row.bringing_extras),
          scheduled_for: row.scheduled_for,
          expires_at: row.expires_at,
          auto_renew_count: row.auto_renew_count,
          is_active: row.is_active,
        }))
      );
    }

    if (!uid) {
      setProfileState(defaultProfile);
      setFavorites([]);
      setConnections([]);
      return;
    }

    const [{ data: prof }, { data: favs }, { data: conns }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('favorite_courts').select('court_id').eq('user_id', uid),
      supabase
        .from('player_connections')
        .select('requester_id, addressee_id, status')
        .or(`requester_id.eq.${uid},addressee_id.eq.${uid}`),
    ]);

    if (prof) {
      setProfileState({
        nickname: prof.nickname ?? '',
        city: prof.city ?? 'Santos, SP',
        favorite_sports: (prof.favorite_sports ?? ['basquete']).map((s: string) => sportFromDb[s] ?? 'Basquete'),
        skill_level: skillFromDb[prof.skill_level] ?? 'Intermediário',
        has_ball: Boolean(prof.has_ball),
      });
    }

    if (favs) {
      setFavorites(favs.map(f => f.court_id));
    }

    if (conns && conns.length > 0) {
      const otherIds = conns.map(c => (c.requester_id === uid ? c.addressee_id : c.requester_id));
      const { data: partnerProfiles } = await supabase
        .from('profiles')
        .select('id, nickname')
        .in('id', otherIds);

      const nickMap = new Map((partnerProfiles ?? []).map(p => [p.id, p.nickname || 'Jogador']));

      setConnections(
        conns.map(c => {
          const otherId = c.requester_id === uid ? c.addressee_id : c.requester_id;
          return {
            id: otherId,
            nickname: nickMap.get(otherId) ?? 'Jogador',
            status: c.status as 'pending' | 'accepted',
            incoming: c.addressee_id === uid,
          };
        })
      );
    } else {
      setConnections([]);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user ?? null;
      setUserId(user?.id ?? null);
      setUserEmail(user?.email ?? null);
      loadData(user?.id ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const user = session?.user ?? null;
      setUserId(user?.id ?? null);
      setUserEmail(user?.email ?? null);
      loadData(user?.id ?? null);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadData]);

  useEffect(() => {
    const channel = supabase
      .channel('joga-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'court_activity' }, payload => {
        const row = (payload.new ?? {}) as {
          user_id?: string;
          court_id?: string;
          activity_type?: string;
          sport?: string;
          is_active?: boolean;
        };

        if (
          (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') &&
          row.is_active &&
          userId &&
          row.user_id &&
          row.user_id !== userId
        ) {
          const partner = connectionsRef.current.find(c => c.id === row.user_id && c.status === 'accepted');
          if (partner) {
            const courtName = courtsRef.current.find(c => c.id === row.court_id)?.name ?? 'uma quadra';
            const sportName = sportFromDb[row.sport ?? ''] ?? 'jogo';
            const actionText =
              row.activity_type === 'checked_in'
                ? `fez check-in em ${courtName}`
                : row.activity_type === 'on_the_way'
                  ? `está indo para ${courtName}`
                  : `marcou ${sportName} em ${courtName}`;

            const message = `${partner.nickname} ${actionText}!`;
            toast.info(message, { duration: 6000 });
            sendSystemNotification('JOGA · Parceiro na quadra!', message);
          }
        }

        loadData(userId);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'courts' }, () => {
        loadData(userId);
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'player_connections' }, () => {
        if (userId) loadData(userId);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadData, userId]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      toast.error(error.message === 'Invalid login credentials' ? 'E-mail ou senha incorretos.' : error.message);
      return false;
    }
    toast.success('Bem-vindo de volta ao JOGA!');
    return true;
  };

  const signUp = async (email: string, password: string, nickname: string) => {
    const cleanNick = nickname.trim() || 'Jogador';
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { nickname: cleanNick } },
    });
    if (error) {
      toast.error(error.message);
      return false;
    }
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        nickname: cleanNick,
        city: 'Santos, SP',
      });
    }
    toast.success('Conta criada! Bora pra quadra.');
    return true;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.info('Você saiu da sua conta.');
  };

  const activeCheckin =
    activities.find(
      a =>
        a.user_id === userId &&
        a.is_active &&
        a.activity_type === 'checked_in' &&
        Date.parse(a.expires_at) > now
    ) ?? null;

  useCheckinRenewal(
    activeCheckin,
    async (activityId, lat, lng) => {
      const { error } = await supabase.rpc('renew_checkin_gps', {
        p_activity_id: activityId,
        p_lat: lat,
        p_lng: lng,
      });
      if (error) throw error;
      await loadData(userId);
    },
    message => toast.info(message)
  );

  const toggleFavorite = async (courtId: string) => {
    if (!userId) {
      toast.error('Entre na sua conta em Perfil para salvar quadras favoritas.');
      return;
    }
    const exists = favorites.includes(courtId);
    setFavorites(items => (exists ? items.filter(i => i !== courtId) : [...items, courtId]));

    if (exists) {
      await supabase.from('favorite_courts').delete().eq('user_id', userId).eq('court_id', courtId);
    } else {
      await supabase.from('favorite_courts').insert({ user_id: userId, court_id: courtId });
    }
  };

  const registerDemo = async (activity: Omit<Activity, 'id'>) => {
    if (!userId) {
      toast.error('Entre na sua conta em Perfil para avisar a galera na quadra.');
      return;
    }
    try {
      let coords: { lat: number | null; lng: number | null } = { lat: null, lng: null };
      if (activity.activity_type === 'checked_in' || activity.activity_type === 'spotted') {
        coords = await getCurrentPosition();
      }

      const { error } = await supabase.rpc('register_court_activity', {
        p_court_id: activity.court_id,
        p_type: activity.activity_type,
        p_sport: sportToDb[activity.sport] ?? 'basquete',
        p_lat: coords.lat,
        p_lng: coords.lng,
        p_estimated_players: activity.estimated_players,
        p_bringing_ball: activity.bringing_ball,
        p_bringing_extras: activity.bringing_extras ? 'extras' : null,
        p_scheduled_for: activity.scheduled_for,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success('Atividade registrada na quadra!');
      setNow(Date.now());
      await loadData(userId);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Erro ao registrar atividade.');
    }
  };

  const leaveDemo = async () => {
    if (!userId) return;
    const { error } = await supabase.rpc('leave_court_activity', {
      p_activity_id: activeCheckin?.id ?? null,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success('Check-in encerrado.');
    await loadData(userId);
  };

  const setProfile = async (next: ProfileDraft) => {
    setProfileState(next);
    if (!userId) {
      toast.error('Entre na sua conta para salvar seu perfil.');
      return;
    }

    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      nickname: next.nickname.trim() || 'Jogador',
      city: next.city,
      favorite_sports: next.favorite_sports.map(s => sportToDb[s] ?? 'basquete'),
      skill_level: skillToDb[next.skill_level] ?? 'intermediario',
      has_ball: next.has_ball,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      toast.error('Erro ao salvar perfil: ' + error.message);
    } else {
      toast.success('Perfil atualizado!');
    }
  };

  const searchPlayers = async (query: string): Promise<PlayerSearchResult[]> => {
    const clean = query.trim();
    if (!clean) return [];
    let req = supabase
      .from('profiles')
      .select('id, nickname, city, favorite_sports')
      .ilike('nickname', `%${clean}%`)
      .limit(10);

    if (userId) {
      req = req.neq('id', userId);
    }

    const { data } = await req;
    return (data ?? []).map(p => ({
      id: p.id,
      nickname: p.nickname || 'Jogador',
      city: p.city || 'Santos, SP',
      favorite_sports: (p.favorite_sports ?? ['basquete']).map((s: string) => sportFromDb[s] ?? 'Basquete'),
    }));
  };

  const addPartner = async (id: string, nickname?: string) => {
    if (!userId) {
      toast.error('Entre na sua conta em Perfil para adicionar parceiros.');
      return;
    }
    if (connections.some(c => c.id === id)) {
      toast.info('Esse jogador já está na sua lista de parceiros.');
      return;
    }

    const { error } = await supabase.from('player_connections').insert({
      requester_id: userId,
      addressee_id: id,
      status: 'pending',
    });

    if (error) {
      toast.error('Não foi possível enviar o convite.');
      return;
    }

    setConnections(items => [
      ...items,
      { id, nickname: nickname ?? 'Jogador', status: 'pending', incoming: false },
    ]);
    toast.success('Convite de parceria enviado!');
  };

  const acceptPartner = async (id: string) => {
    if (!userId) return;
    const { error } = await supabase
      .from('player_connections')
      .update({ status: 'accepted' })
      .eq('requester_id', id)
      .eq('addressee_id', userId);

    if (error) {
      toast.error('Erro ao aceitar convite.');
      return;
    }

    setConnections(items => items.map(item => (item.id === id ? { ...item, status: 'accepted' } : item)));
    toast.success('Parceria confirmada! Agora vocês recebem avisos um do outro.');
  };

  const addCourt = async (court: Court) => {
    if (!userId) {
      toast.error('Entre na sua conta em Perfil para cadastrar uma quadra.');
      return;
    }
    const { data, error } = await supabase
      .from('courts')
      .insert({
        name: court.name,
        neighborhood: court.neighborhood,
        city: court.city,
        state: court.state,
        lat: court.lat,
        lng: court.lng,
        sports: court.sports.map(s => sportToDb[s] ?? 'basquete'),
        is_covered: court.is_covered,
        has_lighting: court.has_lighting,
        floor_condition: court.floor_condition,
        created_by: userId,
      })
      .select()
      .single();

    if (error) {
      toast.error('Erro ao cadastrar quadra: ' + error.message);
      return;
    }

    if (data) {
      toast.success('Quadra cadastrada no mapa!');
      await loadData(userId);
    }
  };

  return (
    <JogaContext.Provider
      value={{
        userId,
        userEmail,
        signIn,
        signUp,
        signOut,
        courts,
        activities,
        now,
        favorites,
        toggleFavorite,
        registerDemo,
        leaveDemo,
        activeCheckin,
        profile,
        setProfile,
        connections,
        searchPlayers,
        addPartner,
        acceptPartner,
        addCourt,
      }}
    >
      {children}
    </JogaContext.Provider>
  );
}

export function useJoga() {
  const context = useContext(JogaContext);
  if (!context) throw new Error('JogaProvider required');
  return context;
}