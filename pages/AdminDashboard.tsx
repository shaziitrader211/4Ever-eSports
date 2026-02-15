
import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Wallet, 
  Trophy, 
  Activity, 
  Plus, 
  Trash2, 
  Calendar,
  Sword,
  ShieldCheck,
  TrendingUp,
  LayoutGrid,
  Eye,
  Filter,
  Search,
  BarChart3,
  UserPlus,
  ShieldAlert,
  X
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { db } from '../services/db';
import { TeamType, UserRole, MatchType, Player } from '../types';

type TabType = 'users' | 'performance' | 'investment' | 'prizes' | 'player_records' | 'charts';

export const AdminDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('users');
  
  // Filtering & Search states
  const [teamFilter, setTeamFilter] = useState<string>('All');
  const [playerSearch, setPlayerSearch] = useState<string>('');
  
  // Forms
  const [userForm, setUserForm] = useState<Omit<Player, 'role'>>({ name: '', player_id: '', password: '', team: TeamType.ELITES });
  const [invForm, setInvForm] = useState({ team: TeamType.ELITES, amount: 0, date: new Date().toISOString().split('T')[0] });
  const [perfForm, setPerfForm] = useState({ team: TeamType.ELITES, total_kills: 0, total_score: 0, booyah: false, date: new Date().toISOString().split('T')[0] });
  const [prizeForm, setPrizeForm] = useState({ team: TeamType.ELITES, tournament_name: '', prize_amount: 0, date: new Date().toISOString().split('T')[0] });

  // Data Loading
  const players = db.getPlayers().filter(p => p.role === UserRole.PLAYER);
  const stats = db.getStats();
  const investments = db.getInvestments().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const performances = db.getPerformance().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const prizes = db.getPrizes().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const playerMatches = db.getMatches().sort((a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime());

  // Filtered Lists
  const filteredUsers = useMemo(() => 
    players.filter(p => (teamFilter === 'All' || p.team === teamFilter) && (p.name.toLowerCase().includes(playerSearch.toLowerCase()) || p.player_id.toLowerCase().includes(playerSearch.toLowerCase()))),
  [players, teamFilter, playerSearch]);

  const filteredPlayerMatches = useMemo(() => 
    playerMatches.filter(m => (teamFilter === 'All' || m.team === teamFilter) && (m.player_name.toLowerCase().includes(playerSearch.toLowerCase()) || m.player_id.toLowerCase().includes(playerSearch.toLowerCase()))),
  [playerMatches, teamFilter, playerSearch]);

  // Analytics
  const chartData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    const sorted = [...playerMatches].sort((a, b) => new Date(a.match_date).getTime() - new Date(b.match_date).getTime());
    sorted.forEach(m => {
      if (teamFilter === 'All' || m.team === teamFilter) {
        dataMap[m.match_date] = (dataMap[m.match_date] || 0) + m.total_kills;
      }
    });
    return Object.entries(dataMap).map(([date, kills]) => ({ date, kills }));
  }, [playerMatches, teamFilter]);

  // Actions
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const role = userForm.team === TeamType.MANAGEMENT ? UserRole.ADMIN : UserRole.PLAYER;
    db.savePlayer({ ...userForm, role });
    setUserForm({ name: '', player_id: '', password: '', team: TeamType.ELITES });
    window.location.reload();
  };

  const handleAddInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    db.addInvestment({ id: Math.random().toString(36).substr(2, 9), ...invForm });
    setInvForm({ ...invForm, amount: 0 });
    window.location.reload();
  };

  const handleAddPerformance = (e: React.FormEvent) => {
    e.preventDefault();
    db.addPerformance({ id: Math.random().toString(36).substr(2, 9), ...perfForm });
    setPerfForm({ ...perfForm, total_kills: 0, total_score: 0, booyah: false });
    window.location.reload();
  };

  const handleAddPrize = (e: React.FormEvent) => {
    e.preventDefault();
    db.addPrize({ id: Math.random().toString(36).substr(2, 9), ...prizeForm });
    setPrizeForm({ ...prizeForm, tournament_name: '', prize_amount: 0 });
    window.location.reload();
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-500">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.teamStats.map((teamStat) => (
          <div key={teamStat.team} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden group">
            <div className="absolute -right-4 -bottom-4 text-indigo-500/10 group-hover:text-indigo-500/20 transition-all"><Trophy size={120} /></div>
            <div className="relative z-10">
              <h3 className="text-lg font-black text-white mb-4 uppercase tracking-tighter italic flex items-center gap-2">
                <ShieldCheck className="text-indigo-500" size={18} /> {teamStat.team}
              </h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 uppercase font-bold">Invested</span>
                  <span className="text-rose-400 font-black">RS {teamStat.totalInvestment.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 uppercase font-bold">Prizes</span>
                  <span className="text-emerald-400 font-black">RS {teamStat.totalPrize.toLocaleString()}</span>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-sm">
                  <span className="text-slate-300 font-black uppercase italic">Net</span>
                  <span className={`font-black ${teamStat.totalPrize - teamStat.totalInvestment >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    RS {(teamStat.totalPrize - teamStat.totalInvestment).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-center items-center">
          <Users className="text-indigo-500 mb-2" size={32} />
          <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">Active Players</p>
          <p className="text-4xl font-black text-white italic">{stats.totalPlayers}</p>
        </div>
      </div>

      {/* Main Tabbed Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex bg-slate-950/50 p-2 border-b border-slate-800 overflow-x-auto custom-scrollbar">
          {(['users', 'investment', 'performance', 'prizes', 'player_records', 'charts'] as TabType[]).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 min-w-[120px] py-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white shadow-lg italic scale-[1.02]' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {tab.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="p-8">
          {/* Section 1: User Management */}
          {activeTab === 'users' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end bg-slate-950/30 p-6 rounded-2xl border border-slate-800">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Team</label>
                  <select value={userForm.team} onChange={e => setUserForm({...userForm, team: e.target.value as TeamType})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold"><option value={TeamType.ELITES}>4Ever Elites</option><option value={TeamType.ESPORTS}>4Ever eSports</option><option value={TeamType.MANAGEMENT}>Management</option></select>
                </div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Name</label>
                  <input type="text" required value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" />
                </div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">ID</label>
                  <input type="text" required value={userForm.player_id} onChange={e => setUserForm({...userForm, player_id: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" />
                </div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Password</label>
                  <input type="password" required value={userForm.password} onChange={e => setUserForm({...userForm, password: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" />
                </div>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 px-6 rounded-xl text-xs uppercase italic tracking-widest transition-all">Add User</button>
              </form>
              <div className="overflow-x-auto"><table className="w-full text-left text-xs">
                <thead className="text-slate-500 uppercase font-black tracking-widest border-b border-slate-800"><tr className="px-4 py-3"><th className="px-4 py-3">Player</th><th className="px-4 py-3">ID</th><th className="px-4 py-3">Team</th><th className="px-4 py-3 text-right">Action</th></tr></thead>
                <tbody className="divide-y divide-slate-800">{filteredUsers.map(u => (
                  <tr key={u.player_id} className="hover:bg-slate-800/20"><td className="px-4 py-3 font-bold text-white">{u.name}</td><td className="px-4 py-3 font-mono text-slate-400">{u.player_id}</td><td className="px-4 py-3">{u.team}</td><td className="px-4 py-3 text-right">
                    <button onClick={() => { if(confirm('Delete user?')) { db.deletePlayer(u.player_id); window.location.reload(); } }} className="text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                  </td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {/* Section 2: Investment */}
          {activeTab === 'investment' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleAddInvestment} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-slate-950/30 p-6 rounded-2xl border border-slate-800">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Team</label>
                  <select value={invForm.team} onChange={e => setInvForm({...invForm, team: e.target.value as TeamType})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold"><option value={TeamType.ELITES}>4Ever Elites</option><option value={TeamType.ESPORTS}>4Ever eSports</option></select>
                </div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Date</label><input type="date" value={invForm.date} onChange={e => setInvForm({...invForm, date: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Amount (RS)</label><input type="number" required value={invForm.amount} onChange={e => setInvForm({...invForm, amount: Number(e.target.value)})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <button type="submit" className="bg-rose-600 hover:bg-rose-500 text-white font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest transition-all">Add Investment</button>
              </form>
              <table className="w-full text-left text-xs border-collapse">
                <thead className="text-slate-500 uppercase font-black border-b border-slate-800"><tr className="px-4 py-3"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Amount</th><th className="px-4 py-3 text-right">Delete</th></tr></thead>
                <tbody className="divide-y divide-slate-800">{investments.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-800/20"><td className="px-4 py-3 text-slate-300">{inv.date}</td><td className="px-4 py-3 text-white font-bold">{inv.team}</td><td className="px-4 py-3 font-black text-rose-400">RS {inv.amount.toLocaleString()}</td><td className="px-4 py-3 text-right">
                    <button onClick={() => { db.deleteInvestment(inv.id); window.location.reload(); }} className="text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                  </td></tr>
                ))}</tbody>
              </table>
            </div>
          )}

          {/* Section 3: Team Performance */}
          {activeTab === 'performance' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleAddPerformance} className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end bg-slate-950/30 p-6 rounded-2xl border border-slate-800">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Team</label><select value={perfForm.team} onChange={e => setPerfForm({...perfForm, team: e.target.value as TeamType})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold"><option value={TeamType.ELITES}>4Ever Elites</option><option value={TeamType.ESPORTS}>4Ever eSports</option></select></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Date</label><input type="date" value={perfForm.date} onChange={e => setPerfForm({...perfForm, date: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Kills</label><input type="number" value={perfForm.total_kills} onChange={e => setPerfForm({...perfForm, total_kills: Number(e.target.value)})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Score</label><input type="number" value={perfForm.total_score} onChange={e => setPerfForm({...perfForm, total_score: Number(e.target.value)})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="flex items-center gap-2 py-4"><input type="checkbox" checked={perfForm.booyah} onChange={e => setPerfForm({...perfForm, booyah: e.target.checked})} className="w-4 h-4 accent-indigo-600"/><label className="text-[10px] font-black text-slate-500 uppercase">Booyah</label></div>
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest transition-all">Save Report</button>
              </form>
              <table className="w-full text-left text-xs"><thead className="text-slate-500 uppercase font-black border-b border-slate-800"><tr className="px-4 py-3"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Kills</th><th className="px-4 py-3">Score</th><th className="px-4 py-3">Booyah</th><th className="px-4 py-3 text-right">Del</th></tr></thead>
                <tbody className="divide-y divide-slate-800">{performances.map(p => (
                  <tr key={p.id} className="hover:bg-slate-800/20"><td className="px-4 py-3 text-slate-300">{p.date}</td><td className="px-4 py-3 text-white font-bold">{p.team}</td><td className="px-4 py-3 font-black text-indigo-400">{p.total_kills}</td><td className="px-4 py-3 font-black text-slate-100">{p.total_score}</td><td className="px-4 py-3">{p.booyah ? <span className="text-yellow-500 font-black italic">WIN</span> : '-'}</td><td className="px-4 py-3 text-right">
                    <button onClick={() => { db.deletePerformance(p.id); window.location.reload(); }} className="text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                  </td></tr>
                ))}</tbody>
              </table>
            </div>
          )}

          {/* Section 4: Prize Won */}
          {activeTab === 'prizes' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <form onSubmit={handleAddPrize} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end bg-slate-950/30 p-6 rounded-2xl border border-slate-800">
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Team</label><select value={prizeForm.team} onChange={e => setPrizeForm({...prizeForm, team: e.target.value as TeamType})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold"><option value={TeamType.ELITES}>4Ever Elites</option><option value={TeamType.ESPORTS}>4Ever eSports</option></select></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Date</label><input type="date" value={prizeForm.date} onChange={e => setPrizeForm({...prizeForm, date: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Tournament</label><input type="text" value={prizeForm.tournament_name} onChange={e => setPrizeForm({...prizeForm, tournament_name: e.target.value})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <div className="space-y-2"><label className="text-[10px] font-black text-slate-500 uppercase">Prize (RS)</label><input type="number" required value={prizeForm.prize_amount} onChange={e => setPrizeForm({...prizeForm, prize_amount: Number(e.target.value)})} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold" /></div>
                <button type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white font-black py-3 px-6 rounded-xl text-xs uppercase tracking-widest transition-all">Add Prize</button>
              </form>
              <table className="w-full text-left text-xs"><thead className="text-slate-500 uppercase font-black border-b border-slate-800"><tr className="px-4 py-3"><th className="px-4 py-3">Date</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Tournament</th><th className="px-4 py-3">Prize</th><th className="px-4 py-3 text-right">Del</th></tr></thead>
                <tbody className="divide-y divide-slate-800">{prizes.map(p => (
                  <tr key={p.id} className="hover:bg-slate-800/20"><td className="px-4 py-3 text-slate-300">{p.date}</td><td className="px-4 py-3 text-white font-bold">{p.team}</td><td className="px-4 py-3 text-slate-400">{p.tournament_name}</td><td className="px-4 py-3 font-black text-emerald-400">RS {p.prize_amount.toLocaleString()}</td><td className="px-4 py-3 text-right">
                    <button onClick={() => { db.deletePrize(p.id); window.location.reload(); }} className="text-slate-600 hover:text-rose-500 transition-colors"><Trash2 size={16} /></button>
                  </td></tr>
                ))}</tbody>
              </table>
            </div>
          )}

          {/* Section 5: Player Uploaded Records */}
          {activeTab === 'player_records' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <div className="flex flex-col md:flex-row gap-4 justify-between bg-slate-950/30 p-6 rounded-2xl border border-slate-800">
                <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} /><input type="text" placeholder="Search Player Name/ID..." value={playerSearch} onChange={e => setPlayerSearch(e.target.value)} className="w-full bg-slate-800 border-2 border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white text-xs font-bold" /></div>
                <div className="flex gap-4"><select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-3 text-white text-xs font-bold"><option value="All">All Teams</option><option value={TeamType.ELITES}>Elites</option><option value={TeamType.ESPORTS}>eSports</option></select></div>
              </div>
              <div className="overflow-x-auto"><table className="w-full text-left text-xs"><thead className="text-slate-500 uppercase font-black border-b border-slate-800"><tr className="px-4 py-3"><th className="px-4 py-3">Player</th><th className="px-4 py-3">Team</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Kills</th><th className="px-4 py-3 text-right">Screenshot</th></tr></thead>
                <tbody className="divide-y divide-slate-800">{filteredPlayerMatches.map(m => (
                  <tr key={m.id} className="hover:bg-slate-800/20"><td className="px-4 py-3"><div className="font-black text-white">{m.player_name}</div><div className="text-[10px] text-slate-500">{m.player_id}</div></td><td className="px-4 py-3 font-bold">{m.team}</td><td className="px-4 py-3 text-slate-400">{m.match_date}</td><td className="px-4 py-3 font-bold text-indigo-400">{m.match_type}</td><td className="px-4 py-3 font-black text-lg text-white">{m.total_kills}</td><td className="px-4 py-3 text-right"><a href={m.screenshot} target="_blank" rel="noreferrer" className="text-indigo-400 hover:text-white uppercase font-black tracking-tighter text-[10px] bg-indigo-500/10 px-3 py-1.5 rounded-lg border border-indigo-500/20">View Image</a></td></tr>
                ))}</tbody>
              </table></div>
            </div>
          )}

          {/* Section 6: Performance Chart */}
          {activeTab === 'charts' && (
            <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-300">
              <div className="bg-slate-950/30 p-6 rounded-2xl border border-slate-800 flex justify-between items-center">
                <h3 className="text-sm font-black uppercase italic tracking-widest text-slate-300">Total Kills Analysis</h3>
                <select value={teamFilter} onChange={e => setTeamFilter(e.target.value)} className="bg-slate-800 border-2 border-slate-700 rounded-xl px-4 py-2 text-white text-xs font-bold"><option value="All">Overall</option><option value={TeamType.ELITES}>Elites Only</option><option value={TeamType.ESPORTS}>eSports Only</option></select>
              </div>
              <div className="h-[400px] w-full bg-slate-950/20 rounded-2xl p-4 border border-slate-800">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs><linearGradient id="colorKills" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="date" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px', color: '#fff' }} />
                    <Area type="monotone" dataKey="kills" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorKills)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
