
import React, { useState, useMemo } from 'react';
import { 
  Trophy, 
  Target, 
  Plus, 
  X, 
  Upload,
  Calendar,
  Sword,
  Eye,
  History
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/db';
import { Match, MatchType } from '../types';

export const PlayerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newMatch, setNewMatch] = useState({
    match_date: new Date().toISOString().split('T')[0],
    match_type: MatchType.BR,
    total_kills: 0,
    screenshot: ''
  });

  const allMatches = db.getMatches();
  const userMatches = useMemo(() => 
    allMatches
      .filter(m => m.player_id === user?.player_id)
      .sort((a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime()), 
  [allMatches, user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewMatch({ ...newMatch, screenshot: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMatch.screenshot) {
      alert('Please upload a screenshot.');
      return;
    }

    const match: Match = {
      id: Math.random().toString(36).substr(2, 9),
      player_id: user.player_id,
      player_name: user.name,
      team: user.team,
      match_date: newMatch.match_date,
      match_type: newMatch.match_type,
      total_kills: newMatch.total_kills,
      screenshot: newMatch.screenshot,
      created_date: new Date().toISOString()
    };

    db.addMatch(match);
    setIsModalOpen(false);
    setNewMatch({
      match_date: new Date().toISOString().split('T')[0],
      match_type: MatchType.BR,
      total_kills: 0,
      screenshot: ''
    });
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-10 text-indigo-500/5 opacity-50 select-none">
          <Sword size={200} />
        </div>
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
            <div>
              <h1 className="text-4xl font-black text-white mb-2 italic uppercase">Player Control</h1>
              <p className="text-slate-500 uppercase tracking-widest text-xs font-bold">ID: <span className="text-indigo-400">{user?.player_id}</span> | Team: {user?.team}</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white font-black px-10 py-5 rounded-2xl shadow-2xl shadow-indigo-600/30 transition-all transform hover:-translate-y-1 active:scale-95 group"
            >
              <Plus size={24} className="group-hover:rotate-90 transition-transform" />
              UPLOAD MATCHIntel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-950/40 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Total Drops</p>
                <p className="text-3xl font-black text-white">{userMatches.length}</p>
              </div>
              <Target size={32} className="text-indigo-500/30" />
            </div>
            <div className="bg-slate-950/40 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Total Eliminations</p>
                <p className="text-3xl font-black text-emerald-400">{userMatches.reduce((sum, m) => sum + m.total_kills, 0)}</p>
              </div>
              <Sword size={32} className="text-emerald-500/30" />
            </div>
            <div className="bg-slate-950/40 p-6 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Average Kills</p>
                <p className="text-3xl font-black text-indigo-400">
                  {userMatches.length ? (userMatches.reduce((sum, m) => sum + m.total_kills, 0) / userMatches.length).toFixed(1) : '0.0'}
                </p>
              </div>
              <Trophy size={32} className="text-indigo-500/30" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="p-8 border-b border-slate-800 flex items-center gap-3">
          <History className="text-indigo-400" />
          <h3 className="text-xl font-black text-white italic uppercase tracking-tighter">Match History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/50 text-slate-500 uppercase text-[10px] font-black tracking-widest">
              <tr>
                <th className="px-8 py-6">Date</th>
                <th className="px-8 py-6">Type</th>
                <th className="px-8 py-6">Kills</th>
                <th className="px-8 py-6 text-right">Intel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {userMatches.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center text-slate-500 italic">No mission reports filed.</td>
                </tr>
              ) : userMatches.map((m) => (
                <tr key={m.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-8 py-6 text-slate-300 font-mono text-xs">
                    {m.match_date}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black tracking-tighter border ${m.match_type === MatchType.BR ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-blue-500/10 text-blue-400 border-blue-500/20'}`}>
                      {m.match_type}
                    </span>
                  </td>
                  <td className="px-8 py-6 font-black text-white text-lg">
                    {m.total_kills}
                  </td>
                  <td className="px-8 py-6 text-right">
                    <a href={m.screenshot} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-indigo-400 hover:text-white font-black text-xs uppercase transition-all bg-indigo-500/10 px-4 py-2 rounded-xl">
                      <Eye size={14} />
                      View
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <h2 className="text-2xl font-black text-white italic uppercase tracking-tighter">Mission Debrief</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Match Date</label>
                  <input 
                    type="date"
                    required
                    value={newMatch.match_date}
                    onChange={e => setNewMatch({...newMatch, match_date: e.target.value})}
                    className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-4 py-4 text-white font-bold outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Type</label>
                  <select 
                    value={newMatch.match_type}
                    onChange={e => setNewMatch({...newMatch, match_type: e.target.value as MatchType})}
                    className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-4 py-4 text-white font-bold outline-none focus:border-indigo-500 appearance-none"
                  >
                    <option value={MatchType.BR}>BR</option>
                    <option value={MatchType.CS}>CS</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Eliminations</label>
                <input 
                  type="number" 
                  required 
                  min="0"
                  value={newMatch.total_kills}
                  onChange={e => setNewMatch({...newMatch, total_kills: Number(e.target.value)})}
                  className="w-full bg-slate-800 border-2 border-slate-700 rounded-2xl px-4 py-4 text-white font-black text-xl outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Screenshot Proof</label>
                <div className="relative group">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="w-full aspect-video bg-slate-800 border-2 border-dashed border-slate-700 rounded-2xl flex flex-col items-center justify-center text-slate-500 group-hover:border-indigo-500 transition-all overflow-hidden">
                    {newMatch.screenshot ? (
                      <img src={newMatch.screenshot} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <Upload size={40} className="mb-4 text-indigo-500" />
                        <span className="text-xs font-black uppercase tracking-widest">Select Intelligence Image</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-600/30 transition-all uppercase tracking-widest text-sm italic">
                Broadcast Results
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
