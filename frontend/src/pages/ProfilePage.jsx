import React from 'react';
import { useOutletContext } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import Badge from '../components/ui/Badge';
import authService from '../services/authService';
import { employeeIdFor } from '../services/userService';
import { formatRole } from '../config/permissions';

const Field = ({ label, value, accent }) => (
  <div className="p-4 bg-[#0A0A0A] rounded-xl border border-white/10">
    <span className="text-zinc-500 block text-[11px] uppercase tracking-widest">{label}</span>
    <span className={`font-bold text-sm mt-1 block ${accent || 'text-white'}`}>{value || 'Not set'}</span>
  </div>
);

export const ProfilePage = () => {
  const { currentUser } = useOutletContext() || {};
  const user = currentUser || authService.getCurrentUser();
  const name = user?.full_name || user?.username || 'Unavailable';

  return (
    <div className="max-w-4xl space-y-8">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl page-title">Official Profile</h1>
        <p className="text-sm text-zinc-400 font-mono-id mt-2">Account details returned by the Niriksh backend</p>
      </div>

      <GlassCard hoverEffect={false} className="p-8 space-y-6">
        <div className="flex items-center gap-6 pb-6 border-b border-white/10">
          <div className="w-20 h-20 rounded-2xl border border-cyan-500/50 bg-cyan-400/10 flex items-center justify-center font-mono-id text-cyan-300 font-extrabold text-2xl">
            {name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{name}</h2>
            <p className="text-sm font-mono-id text-zinc-400 mt-1">
              @{user?.username} • {user?.id ? employeeIdFor(user.id) : '—'}
            </p>
            <div className="mt-2">
              <Badge status={user?.status || 'ACTIVE'} size="sm" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono-id">
          <Field label="System role" value={formatRole(user?.role)} accent="text-cyan-300" />
          <Field label="Home state" value={user?.state} />
          <Field label="Department" value={user?.department} />
          <Field
            label="Last sign-in"
            value={user?.last_login_at ? new Date(user.last_login_at).toLocaleString() : 'This session'}
          />
        </div>

        <div className="p-4 bg-cyan-950/20 rounded-xl border border-cyan-500/25 text-xs font-mono-id text-zinc-300 flex items-start gap-2">
          <Lock className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
          <span>
            Your role was set when this account was created and verified. It cannot be changed from inside the
            app. If it is wrong, ask an administrator to correct it.
          </span>
        </div>

        <div className="text-[11px] font-mono-id text-zinc-500 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Session validated by the backend.
        </div>
      </GlassCard>
    </div>
  );
};

export default ProfilePage;
