
import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Trophy, 
  History, 
  LogOut, 
  Menu, 
  X,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = user?.role === UserRole.ADMIN ? [
    { name: 'Organization Hub', icon: <LayoutDashboard size={20} />, path: '/admin-dashboard' },
  ] : [
    { name: 'Combat Deck', icon: <LayoutDashboard size={20} />, path: '/player-dashboard' },
  ];

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 
        transform transition-transform duration-300 ease-in-out lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-xl flex items-center justify-center shadow-2xl shadow-indigo-500/20 ring-2 ring-slate-800">
                <Trophy className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-black italic tracking-tighter leading-tight">
                  4EVER<br/><span className="text-indigo-500">ESPORTS</span>
                </h1>
              </div>
            </div>
          </div>

          <nav className="flex-1 px-4 py-4 space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`
                  flex items-center gap-3 px-6 py-4 rounded-2xl transition-all duration-200
                  ${location.pathname === item.path 
                    ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-500/20 font-black italic uppercase tracking-wider text-xs' 
                    : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200 font-bold uppercase tracking-wider text-xs'}
                `}
              >
                {item.icon}
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>

          <div className="p-6 border-t border-slate-800 bg-slate-900/50">
            <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-950/40 border border-slate-800">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center font-black text-indigo-400 text-sm border border-indigo-500/20 uppercase">
                {user?.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-black uppercase truncate text-slate-200">{user?.name}</p>
                <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-tighter">{user?.role}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-950">
        <header className="h-20 flex items-center justify-between px-8 bg-slate-900/30 border-b border-slate-800 backdrop-blur-md">
          <button 
            className="lg:hidden p-2 text-slate-400"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="flex-1 px-4">
            <h2 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] italic">
              {user?.team}
            </h2>
          </div>
          <div className="flex items-center gap-4">
             <button 
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white rounded-full border border-rose-500/20 transition-all text-[10px] font-black uppercase tracking-widest"
             >
                <LogOut size={14} />
                Logout
             </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
