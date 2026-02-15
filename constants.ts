
import { TeamType, UserRole, Player } from './types';

export const INITIAL_PLAYERS: Player[] = [
  {
    name: 'Ali Khan',
    player_id: 'EL001',
    password: 'elite123',
    team: TeamType.ELITES,
    role: UserRole.PLAYER
  },
  {
    name: 'Hamza Shah',
    player_id: 'EL002',
    password: 'elite456',
    team: TeamType.ELITES,
    role: UserRole.PLAYER
  },
  {
    name: 'Ahmed Raza',
    player_id: 'ES001',
    password: 'esport123',
    team: TeamType.ESPORTS,
    role: UserRole.PLAYER
  },
  {
    name: 'Bilal Ahmed',
    player_id: 'ES002',
    password: 'esport456',
    team: TeamType.ESPORTS,
    role: UserRole.PLAYER
  },
  {
    name: 'Sheraz Manager',
    player_id: 'ADMIN01',
    password: 'manage999',
    team: TeamType.MANAGEMENT,
    role: UserRole.ADMIN
  }
];

export const APP_THEME = {
  primary: 'indigo-600',
  secondary: 'slate-800',
  accent: 'emerald-500',
  error: 'rose-500',
  dark: 'slate-950'
};
