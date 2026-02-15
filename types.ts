
export enum TeamType {
  ELITES = '4Ever Elites',
  ESPORTS = '4Ever eSports',
  MANAGEMENT = 'Management'
}

export enum UserRole {
  ADMIN = 'admin',
  PLAYER = 'player'
}

export enum MatchType {
  BR = 'BR',
  CS = 'CS'
}

export interface Player {
  name: string;
  player_id: string;
  password?: string;
  team: TeamType;
  role: UserRole;
}

export interface Match {
  id: string;
  player_id: string;
  player_name: string;
  team: TeamType;
  match_date: string; // The date selected by player
  match_type: MatchType;
  total_kills: number;
  screenshot: string; // Base64 string
  created_date: string; // System entry time
}

export interface Investment {
  id: string;
  team: TeamType;
  date: string;
  amount: number;
}

export interface TeamPerformance {
  id: string;
  team: TeamType;
  date: string;
  total_kills: number;
  total_score: number;
  booyah: boolean;
}

export interface Prize {
  id: string;
  team: TeamType;
  date: string;
  tournament_name: string;
  prize_amount: number;
}

export interface AuthState {
  user: Player | null;
  isAuthenticated: boolean;
}
