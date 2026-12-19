import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Search,
  Bell,
  User,
  LogOut,
  Settings,
  Shield,
  Globe,
  ChevronDown,
  Lock
} from 'lucide-react';
import Breadcrumbs from './Breadcrumbs';
import authService from '../../services/authService';
import { formatRole } from '../../config/permissions';

const employeeId = (user) => (user?.id ? `EMP${String(user.id).padStart(3, '0')}` : 'EMP---');

export const Navbar = ({
  currentUser,
  onOpenSearch,
  onOpenNotifications,
  onOpenCrossState,
  unreadCount = 0
}) => {
  const [profileOpen, setProfileOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!profileOpen) return undefined;
    const close = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [profileOpen]);

  const handleLogout = async () => {
    await authService.logout();
    navigate('/login', { replace: true });
  };

  const displayName = currentUser?.full_name || currentUser?.username || 'Officer';
  const firstName = displayName.split(' ')[0];

  return (
    <header className="sticky top-0 z-30 h-[70px] border-b border-white/10 bg-[#0A0A0A]/95 backdrop-blur px-4 sm:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 min-w-0">
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-4 py-2 bg-[#0E0E0E] hover:bg-white/5 border border-white/10 rounded-xl text-sm text-zinc-400 hover:text-white transition-colors cursor-pointer font-mono-id"
        >
          <Search className="w-4 h-4 text-cyan-400" />
          <span className="hidden md:inline">Search (Ctrl + K)</span>
        </button>

        <button
          onClick={onOpenCrossState}
          className="hidden sm:flex items-center gap-2 px-3.5 py-2 bg-[#0E0E0E] hover:bg-white/5 border border-white/10 rounded-xl text-sm font-mono-id text-zinc-100 cursor-pointer transition-colors"
          title="Your home state. Click to request access to another state."
        >
          <Globe className="w-4 h-4 text-cyan-400" />
          <span className="font-bold">{currentUser?.state || 'National'}</span>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
        </button>

        {/* Role is fixed by the backend at signup. It is shown, never switchable. */}
        <div
          className="hidden lg:flex items-center gap-2 px-3.5 py-2 bg-[#0E0E0E] border border-white/10 rounded-xl text-sm font-mono-id select-none"
          title="Your role is assigned at signup and verified by an administrator. It cannot be changed here."
        >
          <Shield className="w-4 h-4 text-cyan-400" />
          <span className="text-white font-bold">{formatRole(currentUser?.role)}</span>
          <Lock className="w-3 h-3 text-zinc-500" />
        </div>

        <button
          onClick={onOpenNotifications}
          className="relative p-2.5 text-zinc-300 hover:text-white bg-[#0E0E0E] hover:bg-white/5 rounded-xl border border-white/10 transition-colors cursor-pointer"
          title="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-cyan-400 text-black text-[11px] font-extrabold flex items-center justify-center font-mono-id">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setProfileOpen((open) => !open)}
            className="flex items-center gap-2 pl-1.5 pr-3 py-1.5 bg-[#0E0E0E] hover:bg-white/5 border border-white/10 rounded-xl cursor-pointer transition-colors"
          >
            <span className="w-8 h-8 rounded-full border border-cyan-500/50 bg-cyan-400/10 flex items-center justify-center font-mono-id text-cyan-300 font-bold text-[11px]">
              {displayName.slice(0, 2).toUpperCase()}
            </span>
            <span className="hidden md:flex items-baseline gap-1.5 font-mono-id text-sm">
              <span className="text-cyan-400 text-xs">{employeeId(currentUser)}</span>
              <span className="text-white font-semibold">{firstName}</span>
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0E0E0E] border border-white/10 shadow-2xl shadow-black/60 rounded-xl p-2 z-50 space-y-1">
              <div className="px-3 py-2.5 border-b border-white/10">
                <p className="text-sm font-bold text-white">{displayName}</p>
                <p className="text-[11px] font-mono-id text-zinc-500 mt-0.5">
                  @{currentUser?.username} • {employeeId(currentUser)}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-mono-id font-bold text-cyan-300 bg-cyan-400/10 border border-cyan-500/30 rounded-full px-2 py-0.5">
                  <Lock className="w-3 h-3" /> {formatRole(currentUser?.role)}
                </p>
              </div>

              <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-200 hover:bg-white/5 rounded-lg transition-colors"
              >
                <User className="w-4 h-4 text-zinc-400" /> Official Profile
              </Link>
              <Link
                to="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-zinc-200 hover:bg-white/5 rounded-lg transition-colors"
              >
                <Settings className="w-4 h-4 text-zinc-400" /> Platform Settings
              </Link>

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer text-left"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
