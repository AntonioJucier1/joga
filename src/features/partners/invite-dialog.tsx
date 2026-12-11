import { useState } from 'react';
import { MessageCircle, Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useJoga } from '@/components/joga/joga-provider';
export function InviteDialog({ onClose }: { onClose: () => void }) {
 const { courts } = useJoga();
 const [courtId, setCourtId] = useState(courts[0]?.id ?? '');
 const [time, setTime] = useState('Hoje, às 18h');
 const [copied, setCopied] = useState(false);
 const court = courts.find(c => c.id === courtId);
 const message = `Bora jogar? 🏀 ${court?.name ?? 'Na quadra'} · ${court?.neighborhood ?? 'Santos'}\n${time}\nA cidade é a quadra. O esporte é de todos. — JOGA\n(Local de demonstração; confirme a quadra antes de ir.)`;
 const copy = async () => { try { await navigator.clipboard.writeText(message); setCopied(true); } catch { toast.error('Não deu pra copiar. Selecione o texto do convite.'); } };
 return <Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent><DialogTitle>Chama a galera</DialogTitle><DialogDescription>A próxima pelada começa com um convite.</DialogDescription><div className="form-stack"><label><span className="field-label">Onde vai ser?</span><select className="form-input" value={courtId} onChange={e => setCourtId(e.target.value)}>{courts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label><span className="field-label">Quando?</span><input className="form-input" value={time} onChange={e => setTime(e.target.value)} placeholder="Hoje, às 18h"/></label><textarea className="form-input form-textarea min-h-32" readOnly value={message} aria-label="Texto do convite"/><div className="form-grid"><Button variant="outline" onClick={copy}>{copied ? <Check/> : <Copy/>}{copied ? 'Copiado' : 'Copiar convite'}</Button><Button asChild variant="action"><a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><MessageCircle/>WhatsApp</a></Button></div></div></DialogContent></Dialog>;
}
