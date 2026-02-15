
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, ShieldCheck, ArrowRight, AlertCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { TeamType, UserRole } from '../types';

export const LoginPage: React.FC = () => {
  const [team, setTeam] = useState<TeamType>(TeamType.ELITES);
  const [playerId, setPlayerId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const user = login(team, playerId, password);
      if (user) {
        // Correct redirection based on role
        if (user.role === UserRole.ADMIN) {
          navigate('/admin-dashboard');
        } else {
          navigate('/player-dashboard');
        }
      } else {
        setError('Invalid credentials for selected department');
      }
    } catch (err) {
      setError('An error occurred during authentication');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-950 to-slate-950">
      <div className="w-full max-w-md">
        {/* Logo Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-indigo-600 to-indigo-900 rounded-[2.5rem] mb-6 shadow-2xl shadow-indigo-500/20 ring-4 ring-slate-900 transform hover:scale-110 transition-transform duration-500">
            <Trophy className="text-white" size={48} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter italic mb-2 uppercase">4Ever Esports</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Command & Control Center</p>
        </div>

        {/* Login Form */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-[2rem] p-10 shadow-2xl backdrop-blur-2xl ring-1 ring-white/5">
          <form onSubmit={handleLogin} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Organization Branch</label>
              <select 
                value={team}
                onChange={(e) => setTeam(e.target.value as TeamType)}
                className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-5 py-4 text-white font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none appearance-none"
                required
              >
                <option value={TeamType.ELITES}>4Ever Elites</option>
                <option value={TeamType.ESPORTS}>4Ever eSports</option>
                <option value={TeamType.MANAGEMENT}>Management</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Access Identity (ID)</label>
              <input 
                type="text"
                value={playerId}
                onChange={(e) => setPlayerId(e.target.value)}
                placeholder="Enter ID"
                className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-5 py-4 text-white placeholder-slate-600 font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Security Key</label>
              <input 
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-5 py-4 text-white placeholder-slate-600 font-bold focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                required
              />
            </div>

            {error && (
              <div className="flex items-center gap-3 text-rose-400 text-xs bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20 font-bold">
                <ShieldAlert size={18} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black py-5 rounded-2xl shadow-2xl shadow-indigo-600/30 transition-all flex items-center justify-center gap-3 group uppercase tracking-widest text-sm italic"
            >
              {isLoading ? 'Decrypting Access...' : 'Authenticate Access'}
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>
        </div>

        <div className="mt-10 flex items-center justify-center gap-2 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
          <ShieldCheck size={14} className="text-indigo-500" />
          <span>Secured Encrypted Channel</span>
        </div>
      </div>
    </div>
  );
};
