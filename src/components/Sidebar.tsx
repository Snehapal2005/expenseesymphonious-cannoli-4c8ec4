import { Link, useRouterState } from '@tanstack/react-router';
import { clearAuth, useAuth } from '../lib/auth-store';
import { useNavigate } from '@tanstack/react-router';
import {
  LayoutDashboard,
  Receipt,
  PlusCircle,
  LogOut,
  Sun,
  Moon,
  TrendingUp,
  X,
} from 'lucide-react';

interface SidebarProps {
  onClose?: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/expenses', icon: Receipt, label: 'Expenses' },
  { to: '/expenses/new', icon: PlusCircle, label: 'Add Expense' },
];

export function Sidebar({ onClose, darkMode, onToggleDark }: SidebarProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  function handleLogout() {
    clearAuth();
    navigate({ to: '/login' });
  }

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-700/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <TrendingUp size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">ExpenseAI</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden p-1 rounded hover:bg-slate-700">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active = currentPath === to;
          return (
            <Link
              key={to}
              to={to}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t border-slate-700/50 space-y-1">
        <button
          onClick={onToggleDark}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 w-full transition-all"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {darkMode ? 'Light Mode' : 'Dark Mode'}
        </button>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-red-900/40 w-full transition-all"
        >
          <LogOut size={18} />
          Logout
        </button>

        {user && (
          <div className="mt-2 px-3 py-2 rounded-lg bg-slate-800/50">
            <p className="text-xs text-slate-500">Signed in as</p>
            <p className="text-sm font-medium text-white truncate">{user.username}</p>
          </div>
        )}
      </div>
    </div>
  );
}
