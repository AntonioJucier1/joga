import { useState, type FormEvent } from 'react';
import { CalendarDays, Check, MapPin, Navigation, Eye, Star } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { SportIcon } from '@/components/joga/sport-icon';
import { useJoga } from '@/components/joga/joga-provider';
import { supabase } from '@/lib/supabase';
import type { ActivityType, Court, Sport } from '@/features/courts/types';
import { CHECKIN_MINUTES, ON_THE_WAY_MINUTES } from '@/features/courts/activity';
import { isFutureSchedule } from './validation';

export type ActionMode = ActivityType | 'review';

const titles: Record<ActionMode, string> = {
  checked_in: 'Cheguei na quadra',
  on_the_way: 'Tô indo!',
  scheduled: 'Bora marcar uma pelada?',
  spotted: 'Passei perto',
  review: 'Como tá a quadra?',
};

const descriptions: Record<ActionMode, string> = {
  checked_in: 'Bora pro jogo. Conta com o que você vai chegar.',
  on_the_way: 'Avise a galera que você está a caminho.',
  scheduled: 'Escolha um horário e chame a galera.',
  spotted: 'Viu um jogo rolando? Conta pra quem tá procurando.',
  review: 'Sua visão ajuda a próxima pessoa que vier jogar.',
};

export function ActivityDialog({ court, mode, onClose }: { court: Court; mode: ActionMode; onClose: () => void }) {
  const { registerDemo, profile } = useJoga();
  const [sport, setSport] = useState<Sport>(court.sports[0] ?? 'Basquete');
  const [ball, setBall] = useState(profile.has_ball);
  const [extras, setExtras] = useState(false);
  const [count, setCount] = useState(4);
  const [schedule, setSchedule] = useState('');
  const [structure, setStructure] = useState(0);
  const [lighting, setLighting] = useState(0);
  const [skillLevel, setSkillLevel] = useState('Misto, tem de tudo');
  const [issues, setIssues] = useState<string[]>([]);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const now = Date.now();

    if (mode === 'review') {
      if (!structure || !lighting) {
        toast.error('Escolha as duas notas antes de avaliar.');
        return;
      }
      setBusy(true);
      const { data: userData } = await supabase.auth.getUser();
      const { error } = await supabase.from('court_reviews').insert({
        court_id: court.id,
        user_id: userData.user?.id,
        structure_rating: structure,
        lighting_rating: lighting,
        skill_level: skillLevel,
        reported_issues: issues,
        comment: comment.trim() || null,
      });
      setBusy(false);
      if (error) {
        toast.error('Erro ao enviar avaliação: ' + error.message);
        return;
      }
      toast.success('Avaliação enviada! Valeu por ajudar a galera.');
      onClose();
      return;
    }

    if (mode === 'scheduled' && !isFutureSchedule(schedule, now)) {
      toast.error('Escolha um horário que ainda vai chegar.');
      return;
    }

    setBusy(true);
    const expiry =
      mode === 'on_the_way'
        ? now + ON_THE_WAY_MINUTES * 60000
        : mode === 'scheduled'
          ? Date.parse(schedule) + CHECKIN_MINUTES * 60000
          : now + CHECKIN_MINUTES * 60000;

    await registerDemo({
      court_id: court.id,
      user_id: '',
      activity_type: mode,
      sport,
      estimated_players: mode === 'spotted' ? count : 0,
      bringing_ball: ball,
      bringing_extras: extras,
      scheduled_for: mode === 'scheduled' ? new Date(schedule).toISOString() : null,
      expires_at: new Date(expiry).toISOString(),
      auto_renew_count: 0,
      is_active: true,
    });
    setBusy(false);
    onClose();
  };

  const Icon =
    mode === 'checked_in'
      ? MapPin
      : mode === 'on_the_way'
        ? Navigation
        : mode === 'scheduled'
          ? CalendarDays
          : mode === 'spotted'
            ? Eye
            : Star;

  return (
    <Dialog open onOpenChange={open => { if (!open && !busy) onClose(); }}>
      <DialogContent className="activity-dialog">
        <div className="page-eyebrow">
          <Icon size={15} />
          {court.name}
        </div>
        <DialogTitle>{titles[mode]}</DialogTitle>
        <DialogDescription>{descriptions[mode]}</DialogDescription>
        <form onSubmit={submit} className="form-stack">
          {mode === 'review' ? (
            <>
              <Rating label="Estrutura" value={structure} onChange={setStructure} />
              <Rating label="Iluminação" value={lighting} onChange={setLighting} />
              <label>
                <span className="field-label">Nível da galera</span>
                <select className="form-input" value={skillLevel} onChange={e => setSkillLevel(e.target.value)}>
                  <option>Misto, tem de tudo</option>
                  <option>Iniciante</option>
                  <option>Intermediário</option>
                  <option>Avançado</option>
                </select>
              </label>
              <div>
                <span className="field-label">Algo precisando de cuidado?</span>
                <div className="issue-options">
                  {['Aro torto', 'Sem rede', 'Piso molhado', 'Refletor queimado'].map(issue => (
                    <Button
                      type="button"
                      variant={issues.includes(issue) ? 'selected' : 'chip'}
                      key={issue}
                      onClick={() =>
                        setIssues(items => (items.includes(issue) ? items.filter(i => i !== issue) : [...items, issue]))
                      }
                    >
                      {issue}
                    </Button>
                  ))}
                </div>
              </div>
              <label>
                <span className="field-label">Deixa um recado (opcional)</span>
                <textarea
                  className="form-input form-textarea"
                  placeholder="O que a galera precisa saber?"
                  maxLength={500}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
              </label>
            </>
          ) : (
            <>
              <div>
                <span className="field-label">Qual esporte?</span>
                <div className="form-sports">
                  {court.sports.map(item => (
                    <Button
                      key={item}
                      type="button"
                      variant={sport === item ? 'selected' : 'chip'}
                      onClick={() => setSport(item)}
                    >
                      <SportIcon sport={item} />
                      {item}
                    </Button>
                  ))}
                </div>
              </div>
              {mode === 'spotted' && (
                <label>
                  <span className="field-label">Quantas pessoas você viu jogando?</span>
                  <input
                    className="form-input"
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={event => setCount(Number(event.target.value))}
                    required
                  />
                </label>
              )}
              {mode === 'scheduled' && (
                <label>
                  <span className="field-label">Dia e horário</span>
                  <input
                    className="form-input"
                    type="datetime-local"
                    value={schedule}
                    onChange={event => setSchedule(event.target.value)}
                    required
                  />
                </label>
              )}
              {mode !== 'spotted' && (
                <>
                  <div className="switch-line">
                    <div>
                      <strong>Levo uma bola</strong>
                      <span>O jogo começa mais fácil assim.</span>
                    </div>
                    <Switch checked={ball} onCheckedChange={setBall} aria-label="Levo uma bola" />
                  </div>
                  <div className="switch-line">
                    <div>
                      <strong>Levo extras</strong>
                      <span>Colete, bomba, rede… o que ajudar.</span>
                    </div>
                    <Switch checked={extras} onCheckedChange={setExtras} aria-label="Levo extras" />
                  </div>
                </>
              )}
              {mode === 'on_the_way' && <p className="form-hint">O aviso fica ativo por 45 minutos.</p>}
              {mode === 'checked_in' && (
                <p className="form-hint">
                  Check-in de 60 minutos. O GPS confirma sua presença na quadra e renova enquanto você estiver jogando.
                </p>
              )}
            </>
          )}
          <Button variant="action" type="submit" disabled={busy} className="h-11 w-full">
            <Check />
            {busy
              ? 'Registrando…'
              : mode === 'review'
                ? 'Enviar avaliação'
                : mode === 'checked_in'
                  ? 'Confirmar presença'
                  : mode === 'on_the_way'
                    ? 'Avisar que tô indo'
                    : mode === 'scheduled'
                      ? 'Marcar horário'
                      : 'Registrar movimento'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Rating({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div className="rating-line">
      <span>{label}</span>
      <div className="rating-stars">
        {[1, 2, 3, 4, 5].map(star => (
          <Button
            key={star}
            type="button"
            variant="ghost"
            size="icon"
            className={star <= value ? 'star-filled' : ''}
            aria-label={`${label}: ${star} de 5`}
            aria-pressed={star === value}
            onClick={() => onChange(star)}
          >
            <Star />
          </Button>
        ))}
      </div>
    </div>
  );
}