
import { Player, Match, TeamType, UserRole, Investment, TeamPerformance, Prize } from '../types';
import { INITIAL_PLAYERS } from '../constants';

const PLAYERS_KEY = '4ever_players';
const MATCHES_KEY = '4ever_matches';
const INVESTMENTS_KEY = '4ever_investments';
const PERFORMANCE_KEY = '4ever_performance';
const PRIZES_KEY = '4ever_prizes';

export const db = {
  getPlayers: (): Player[] => {
    const data = localStorage.getItem(PLAYERS_KEY);
    if (!data) {
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(INITIAL_PLAYERS));
      return INITIAL_PLAYERS;
    }
    return JSON.parse(data);
  },

  savePlayer: (player: Player) => {
    const players = db.getPlayers();
    const existing = players.find(p => p.player_id === player.player_id);
    if (existing) {
      const updated = players.map(p => p.player_id === player.player_id ? player : p);
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(updated));
    } else {
      localStorage.setItem(PLAYERS_KEY, JSON.stringify([...players, player]));
    }
  },

  deletePlayer: (playerId: string) => {
    const players = db.getPlayers();
    const updated = players.filter(p => p.player_id !== playerId);
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(updated));
    const matches = db.getMatches();
    localStorage.setItem(MATCHES_KEY, JSON.stringify(matches.filter(m => m.player_id !== playerId)));
  },

  getMatches: (): Match[] => {
    const data = localStorage.getItem(MATCHES_KEY);
    return data ? JSON.parse(data) : [];
  },

  addMatch: (match: Match) => {
    const matches = db.getMatches();
    localStorage.setItem(MATCHES_KEY, JSON.stringify([...matches, match]));
  },

  deleteMatch: (matchId: string) => {
    const matches = db.getMatches();
    localStorage.setItem(MATCHES_KEY, JSON.stringify(matches.filter(m => m.id !== matchId)));
  },

  // Investments
  getInvestments: (): Investment[] => {
    const data = localStorage.getItem(INVESTMENTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  addInvestment: (record: Investment) => {
    const items = db.getInvestments();
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify([...items, record]));
  },
  deleteInvestment: (id: string) => {
    const items = db.getInvestments();
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(items.filter(i => i.id !== id)));
  },

  // Performance
  getPerformance: (): TeamPerformance[] => {
    const data = localStorage.getItem(PERFORMANCE_KEY);
    return data ? JSON.parse(data) : [];
  },
  addPerformance: (record: TeamPerformance) => {
    const items = db.getPerformance();
    localStorage.setItem(PERFORMANCE_KEY, JSON.stringify([...items, record]));
  },
  deletePerformance: (id: string) => {
    const items = db.getPerformance();
    localStorage.setItem(PERFORMANCE_KEY, JSON.stringify(items.filter(i => i.id !== id)));
  },

  // Prizes
  getPrizes: (): Prize[] => {
    const data = localStorage.getItem(PRIZES_KEY);
    return data ? JSON.parse(data) : [];
  },
  addPrize: (record: Prize) => {
    const items = db.getPrizes();
    localStorage.setItem(PRIZES_KEY, JSON.stringify([...items, record]));
  },
  deletePrize: (id: string) => {
    const items = db.getPrizes();
    localStorage.setItem(PRIZES_KEY, JSON.stringify(items.filter(i => i.id !== id)));
  },

  getStats: () => {
    const players = db.getPlayers();
    const matches = db.getMatches();
    const investments = db.getInvestments();
    const prizes = db.getPrizes();
    
    const teamStats = [TeamType.ELITES, TeamType.ESPORTS].map(team => {
      const teamInvestments = investments.filter(i => i.team === team).reduce((sum, i) => sum + i.amount, 0);
      const teamPrizes = prizes.filter(p => p.team === team).reduce((sum, p) => sum + p.prize_amount, 0);
      return {
        team,
        totalInvestment: teamInvestments,
        totalPrize: teamPrizes,
        matchCount: matches.filter(m => m.team === team).length
      };
    });

    return { 
      totalPlayers: players.filter(p => p.role === UserRole.PLAYER).length, 
      totalMatches: matches.length, 
      teamStats 
    };
  }
};
