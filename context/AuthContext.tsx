
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Player, TeamType, AuthState } from '../types';
import { db } from '../services/db';

interface AuthContextType extends AuthState {
  login: (team: TeamType, playerId: string, password: string) => Player | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
  });

  useEffect(() => {
    const storedUser = localStorage.getItem('4ever_session');
    if (storedUser) {
      setAuthState({
        user: JSON.parse(storedUser),
        isAuthenticated: true,
      });
    }
  }, []);

  const login = (team: TeamType, playerId: string, password: string): Player | null => {
    const players = db.getPlayers();
    const player = players.find(
      p => p.player_id === playerId && p.password === password && p.team === team
    );

    if (player) {
      const { password, ...userWithoutPassword } = player;
      setAuthState({
        user: userWithoutPassword as Player,
        isAuthenticated: true,
      });
      localStorage.setItem('4ever_session', JSON.stringify(userWithoutPassword));
      return player;
    }

    return null;
  };

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
    });
    localStorage.removeItem('4ever_session');
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
