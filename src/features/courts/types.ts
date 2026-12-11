export const sports = ['Todos', 'Basquete', 'Futsal', 'Vôlei', 'FutPraia', 'Futevôlei'] as const;
export type Sport = Exclude<(typeof sports)[number], 'Todos'>;
export type SportFilter = (typeof sports)[number];
export type ActivityType = 'checked_in' | 'on_the_way' | 'scheduled' | 'spotted';
export interface Court {
  id: string; name: string; neighborhood: string; city: string; state: string;
  lat: number; lng: number; sports: Sport[]; is_covered: boolean;
  has_lighting: boolean; floor_condition: string; active_issue: string | null;
  photo_url?: string | null;
}
export interface Player {
  id: string; nickname: string; skill_level: string; has_ball: boolean;
}
export interface Activity {
  id: string; court_id: string; user_id: string; activity_type: ActivityType;
  sport: Sport; estimated_players: number; bringing_ball: boolean;
  bringing_extras: boolean; scheduled_for: string | null; expires_at: string;
  auto_renew_count: number; is_active: boolean;
}
export interface CourtSummary {
  present: number; coming: number; scheduled: number; spotted: number;
  total: number; hasBall: boolean; status: 'live' | 'warming' | 'empty';
}
