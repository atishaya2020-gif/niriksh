import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import transparentLogo from '../../assets/niriksh-logo.png';
import healthService from '../../services/healthService';

/** Shared two-column frame for the sign-in and sign-up pages. */
export const AuthShell = ({ children, aside }) => {
  const [backend, setBackend] = useState('CHECKING');

  useEffect(() => {
    healthService.checkHealth().then((result) => setBackend(result.status));
  }, []);

  const backendStyle =
    backend === 'ONLINE'
      ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40'
      : backend === 'CHECKING'
        ? 'text-zinc-400 border-white/10 bg-white/[0.03]'
        : 'text-red-400 border-red-500/40 bg-red-950/40';

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-zinc-100 flex items-center justify-center p-4 sm:p-6 cyber-grid">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] bg-[#0E0E0E] border border-white/10 rounded-3xl overflow-hidden">
        <div className="flex flex-col justify-between gap-8 p-8 sm:p-10 border-b lg:border-b-0 lg:border-r border-white/10">
          <div className="space-y-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-mono-id text-zinc-500 hover:text-zinc-200 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> BACK TO ENTRY
            </Link>

            <div className="flex items-center gap-4">
              <img
                src={transparentLogo}
                alt="NIRIKSH logo"
                className="w-16 h-16 object-contain drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]"
              />
              <div>
                <p className="text-3xl font-black tracking-[0.12em] text-cyan-400 font-mono-id leading-none">NIRIKSH</p>
                <p className="text-xs font-mono-id text-zinc-300 tracking-wider mt-2">CYBER COMMAND</p>
              </div>
            </div>

            <p className="text-sm text-zinc-400 font-mono-id leading-relaxed">
              AI-powered criminal network analysis for investigators. Secure, role-based access to case
              intelligence.
            </p>
          </div>

          <div className="space-y-4">
            {aside}
            <div className="flex items-center justify-between gap-3 text-[11px] font-mono-id">
              <span className="text-zinc-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-cyan-400" /> AUTHORIZED PERSONNEL ONLY
              </span>
              <span className={`px-2.5 py-1 rounded-full border font-bold tracking-wider ${backendStyle}`}>
                API {backend}
              </span>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-10 flex flex-col justify-center">{children}</div>
      </div>
    </div>
  );
};

export default AuthShell;
