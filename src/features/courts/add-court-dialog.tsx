import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useJoga } from '@/components/joga/joga-provider';
import { SportIcon } from '@/components/joga/sport-icon';
import type { Sport } from './types';
export function AddCourtDialog({ location, onClose }: { location: { lat: number; lng: number }; onClose: () => void }) {
 const { addCourt } = useJoga();
 const [selectedSports, setSelectedSports] = useState<Sport[]>(['Basquete']);
 const [covered, setCovered] = useState(false);
 const [lighting, setLighting] = useState(true);
 const submit = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault(); const form = new FormData(event.currentTarget);
  if (!selectedSports.length) { toast.error('Escolha pelo menos um esporte.'); return; }
  addCourt({ id: crypto.randomUUID(), name: String(form.get('name')).trim(), neighborhood: String(form.get('neighborhood')).trim(), city: String(form.get('city')).trim(), state: String(form.get('state')).trim().toUpperCase(), lat: location.lat, lng: location.lng, sports: selectedSports, is_covered: covered, has_lighting: lighting, floor_condition: String(form.get('floor')), active_issue: null });
  toast.success('Quadra adicionada apenas à demonstração.'); onClose();
 };
 return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="activity-dialog"><DialogTitle>Mais uma quadra pro jogo</DialogTitle><DialogDescription>Quadra pública, aberta pra todo mundo.</DialogDescription><form className="form-stack" onSubmit={submit}>
  <label><span className="field-label">Nome da quadra</span><input className="form-input" name="name" placeholder="Como a galera chama esse lugar?" required maxLength={100}/></label>
  <label><span className="field-label">Bairro</span><input className="form-input" name="neighborhood" required maxLength={80}/></label>
  <div className="form-grid"><label><span className="field-label">Cidade</span><input className="form-input" name="city" defaultValue="Santos" required/></label><label><span className="field-label">Estado</span><input className="form-input" name="state" defaultValue="SP" required minLength={2} maxLength={2}/></label></div>
  <div><span className="field-label">Esportes</span><div className="form-sports">{(['Basquete', 'Futsal', 'Vôlei'] as const).map(sport => <Button type="button" key={sport} variant={selectedSports.includes(sport) ? 'selected' : 'chip'} onClick={() => setSelectedSports(items => items.includes(sport) ? items.filter(i => i !== sport) : [...items, sport])}><SportIcon sport={sport}/>{sport}</Button>)}</div></div>
  <label><span className="field-label">Condição do piso</span><select className="form-input" name="floor"><option>Bom</option><option>Regular</option><option>Ruim</option></select></label>
  <div className="switch-line"><strong>Tem iluminação</strong><Switch checked={lighting} onCheckedChange={setLighting} aria-label="Tem iluminação"/></div><div className="switch-line"><strong>É coberta</strong><Switch checked={covered} onCheckedChange={setCovered} aria-label="É coberta"/></div>
  <p className="form-hint">Ponto no mapa: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}</p><div className="demo-dialog-note">Demonstração · A quadra não será cadastrada no banco.</div><Button variant="action" type="submit" className="h-11">Adicionar à demonstração</Button>
 </form></DialogContent></Dialog>;
}
