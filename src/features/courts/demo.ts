import type { Activity, Court, Player } from './types';
export const demoCourts: Court[] = [
  { id: 'embare', name: 'Quadra do Embaré', neighborhood: 'Embaré', city: 'Santos', state: 'SP', lat: -23.9828, lng: -46.3166, sports: ['Basquete', 'Futsal'], is_covered: false, has_lighting: true, floor_condition: 'Bom', active_issue: null },
  { id: 'gonzaga', name: 'Quadra do Gonzaga', neighborhood: 'Gonzaga', city: 'Santos', state: 'SP', lat: -23.9726, lng: -46.3335, sports: ['Basquete'], is_covered: false, has_lighting: true, floor_condition: 'Bom', active_issue: null },
  { id: 'aparecida', name: 'Quadra da Aparecida', neighborhood: 'Aparecida', city: 'Santos', state: 'SP', lat: -23.9850, lng: -46.3056, sports: ['Vôlei', 'Futsal'], is_covered: true, has_lighting: true, floor_condition: 'Regular', active_issue: 'Um refletor está queimado' },
  { id: 'andradas', name: 'Praça dos Andradas', neighborhood: 'Centro', city: 'Santos', state: 'SP', lat: -23.9365, lng: -46.3318, sports: ['Futsal'], is_covered: false, has_lighting: true, floor_condition: 'Regular', active_issue: null },
  { id: 'pompeia', name: 'Quadra da Pompeia', neighborhood: 'Pompeia', city: 'Santos', state: 'SP', lat: -23.9698, lng: -46.3448, sports: ['Vôlei'], is_covered: false, has_lighting: false, floor_condition: 'Bom', active_issue: null },
  { id: 'boqueirao', name: 'Quadra do Boqueirão', neighborhood: 'Boqueirão', city: 'Santos', state: 'SP', lat: -23.9753, lng: -46.3230, sports: ['Basquete', 'Vôlei'], is_covered: false, has_lighting: true, floor_condition: 'Bom', active_issue: null },
  { id: 'marape', name: 'Quadra do Marapé', neighborhood: 'Marapé', city: 'Santos', state: 'SP', lat: -23.9606, lng: -46.3523, sports: ['Futsal'], is_covered: true, has_lighting: true, floor_condition: 'Bom', active_issue: null },
];
export const demoPlayers: Player[] = [
  { id: 'rafa', nickname: 'Rafa', skill_level: 'Intermediário', has_ball: true },
  { id: 'gui', nickname: 'Gui', skill_level: 'Avançado', has_ball: false },
  { id: 'biah', nickname: 'Bia', skill_level: 'Intermediário', has_ball: false },
  { id: 'leo', nickname: 'Léo', skill_level: 'Iniciante', has_ball: false },
];
export function makeDemoActivities(now: number): Activity[] {
  const create = (id: string, court_id: string, user_id: string, activity_type: Activity['activity_type'], sport: Activity['sport'], estimated_players = 0): Activity => ({
    id, court_id, user_id, activity_type, sport, estimated_players,
    bringing_ball: user_id === 'rafa', bringing_extras: false, scheduled_for: activity_type === 'scheduled' ? new Date(now + 3600000).toISOString() : null,
    expires_at: new Date(now + 3600000).toISOString(), auto_renew_count: 0, is_active: true,
  });
  return [
    create('e1', 'embare', 'rafa', 'checked_in', 'Basquete'), create('e2', 'embare', 'gui', 'checked_in', 'Basquete'),
    create('e3', 'embare', 'biah', 'checked_in', 'Basquete'), create('e4', 'embare', 'leo', 'checked_in', 'Basquete'),
    create('e5', 'embare', 'passer', 'spotted', 'Basquete', 4), create('e6', 'embare', 'other', 'on_the_way', 'Basquete'),
    create('e7', 'embare', 'other2', 'on_the_way', 'Basquete'), create('e8', 'embare', 'other3', 'scheduled', 'Basquete'),
    create('g1', 'gonzaga', 'rafa', 'spotted', 'Basquete', 6),
    create('a1', 'aparecida', 'leo', 'spotted', 'Vôlei', 2), create('a2', 'aparecida', 'biah', 'on_the_way', 'Vôlei'),
    create('b1', 'boqueirao', 'gui', 'spotted', 'Basquete', 5),
    create('m1', 'marape', 'other', 'on_the_way', 'Futsal'),
  ];
}
