
import React, { useMemo } from 'react';
import { 
  Trophy, 
  Target, 
  Calendar, 
  Trash2, 
  ExternalLink, 
  History,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';
import { db } from '../services/db';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

export const MatchHistory: React.FC = () => {
  const { user } = useAuth();
  const allMatches = db.getMatches();

  const filteredMatches = useMemo(() => {
    // FIX: Changed 'date' to 'created_date' to match the Match interface (line 22)
    if (user?.role === UserRole.ADMIN) return [...allMatches].sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());
    // FIX: Changed 'date' to 'created_date' to match the Match interface (line 23)
    return allMatches.filter(m => m.player_id === user?.player_id).sort((a, b) => new Date(b.created_date).getTime() - new Date(a.created_date).getTime());
  }, [allMatches, user]);

  const handleDelete = (id: string) => {
    if (confirm('Delete this match record?')) {
      db.deleteMatch(id);
      window.location.reload(); // Quick refresh to update
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Full Match Ledger</h1>
        <div className="text-slate-500 text-sm">Showing {filteredMatches.length} Records</div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredMatches.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-20 text-center">
            <History className="mx-auto text-slate-700 mb-4" size={48} />
            <p className="text-slate-500 font-medium">No activity data found in the system.</p>
          </div>
        ) : (
          filteredMatches.map((m) => (
            <div key={m.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden group hover:border-slate-700 transition-all">
              <div className="p-5 flex flex-col md:flex-row gap-6">
                {/* Visual Thumbnail */}
                <div className="w-full md:w-48 h-32 rounded-xl bg-slate-800 overflow-hidden shrink-0 border border-slate-700 flex items-center justify-center">
                  {m.screenshot ? (
                    <img src={m.screenshot} alt="Match Proof" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-slate-600" size={32} />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                    <div>
                      {/* FIX: Changed 'tournament_name' (missing in Match type) to 'match_type' */}
                      <h3 className="text-xl font-bold text-slate-100 mb-1">{m.match_type} Match</h3>
                      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                        {/* FIX: Changed 'date' to 'created_date' to match Match interface */}
                        <span className="flex items-center gap-1.5"><Calendar size={14} /> {new Date(m.created_date).toLocaleDateString()}</span>
                        <span className="text-slate-700">|</span>
                        <span className="bg-slate-800 px-2 py-0.5 rounded uppercase font-bold text-[10px] tracking-widest text-slate-400">
                          {m.player_name} ({m.team})
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                      <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Total Kills</p>
                      <p className="text-slate-100 font-bold flex items-center gap-1.5">
                        <Target size={14} className="text-indigo-400" />
                        {/* FIX: Changed 'kills' to 'total_kills' to match Match interface */}
                        {m.total_kills}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex md:flex-col justify-end gap-2 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6">
                  {user?.role === UserRole.ADMIN && (
                    <button 
                      onClick={() => handleDelete(m.id)}
                      className="flex-1 md:flex-none p-3 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all"
                      title="Delete Record"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                  {m.screenshot && (
                    <a 
                      href={m.screenshot} 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex-1 md:flex-none p-3 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all text-center flex justify-center"
                      title="View Proof"
                    >
                      <ExternalLink size={20} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
