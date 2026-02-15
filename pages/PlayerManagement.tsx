
import React, { useState, useEffect } from 'react';
import { 
  UserPlus, 
  Trash2, 
  Shield, 
  Search, 
  X,
  AlertTriangle,
  User
} from 'lucide-react';
import { db } from '../services/db';
import { Player, TeamType, UserRole } from '../types';

export const PlayerManagement: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [newPlayer, setNewPlayer] = useState<Player>({
    name: '',
    player_id: '',
    password: '',
    team: TeamType.ELITES,
    role: UserRole.PLAYER
  });

  useEffect(() => {
    loadPlayers();
  }, []);

  const loadPlayers = () => {
    setPlayers(db.getPlayers());
  };

  const handleDelete = (playerId: string) => {
    if (confirm('Permanently delete this user? All their matches will be erased.')) {
      db.deletePlayer(playerId);
      loadPlayers();
    }
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    // Logic to set role based on team selection
    const role = newPlayer.team === TeamType.MANAGEMENT ? UserRole.ADMIN : UserRole.PLAYER;
    db.savePlayer({ ...newPlayer, role });
    setIsModalOpen(false);
    setNewPlayer({
      name: '',
      player_id: '',
      password: '',
      team: TeamType.ELITES,
      role: UserRole.PLAYER
    });
    loadPlayers();
  };

  const filteredPlayers = players.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.player_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">User Registry</h1>
          <p className="text-slate-400">Add or remove organization members and manage access.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-4 rounded-xl shadow-lg shadow-indigo-600/20 transition-all"
        >
          <UserPlus size={20} />
          Add New User
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
        <input 
          type="text" 
          placeholder="Search by name or ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-2xl pl-12 pr-4 py-4 text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-xl"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-950/50 text-slate-400 uppercase text-xs font-semibold tracking-wider">
              <tr>
                <th className="px-6 py-5">Name</th>
                <th className="px-6 py-5">Player ID</th>
                <th className="px-6 py-5">Team</th>
                <th className="px-6 py-5">Role</th>
                <th className="px-6 py-5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredPlayers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No users found.</td>
                </tr>
              ) : filteredPlayers.map((p) => (
                <tr key={p.player_id} className="hover:bg-slate-800/40 transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-indigo-400 border border-slate-700">
                        {p.name.charAt(0)}
                      </div>
                      <span className="font-bold text-slate-200">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-slate-400 font-mono text-sm">{p.player_id}</span>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      p.team === TeamType.MANAGEMENT ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 
                      p.team === TeamType.ELITES ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 
                      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {p.team}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-xs text-slate-400 capitalize flex items-center gap-1.5 font-bold">
                      {p.role === UserRole.ADMIN ? <Shield size={12} className="text-rose-500" /> : <User size={12} className="text-indigo-400" />}
                      {p.role}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right">
                    {p.role !== UserRole.ADMIN && (
                      <button 
                        onClick={() => handleDelete(p.player_id)}
                        className="p-2 text-slate-500 hover:text-rose-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-in fade-in duration-300">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Add New User</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleAddPlayer} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Team Branch</label>
                <select 
                  value={newPlayer.team}
                  onChange={e => setNewPlayer({...newPlayer, team: e.target.value as TeamType})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value={TeamType.ELITES}>4Ever Elites</option>
                  <option value={TeamType.ESPORTS}>4Ever eSports</option>
                  <option value={TeamType.MANAGEMENT}>Management</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Full Name</label>
                <input 
                  type="text" 
                  required 
                  value={newPlayer.name}
                  onChange={e => setNewPlayer({...newPlayer, name: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Player ID</label>
                <input 
                  type="text" 
                  required 
                  value={newPlayer.player_id}
                  onChange={e => setNewPlayer({...newPlayer, player_id: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-400">Password</label>
                <input 
                  type="password" 
                  required 
                  value={newPlayer.password}
                  onChange={e => setNewPlayer({...newPlayer, password: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-3 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-600/20"
                >
                  Save User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
