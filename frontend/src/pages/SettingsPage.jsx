import React, { useState } from 'react';
import { Settings, Shield, Bell, Monitor, KeyRound } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Toast from '../components/ui/Toast';

export const SettingsPage = () => {
  const [toast, setToast] = useState('');

  return (
    <div className="max-w-4xl space-y-6">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl page-title">
          PLATFORM PREFERENCES & SETTINGS
        </h1>
        <p className="text-sm text-zinc-400 font-mono-id mt-2">
          Configure intelligence command center display, notification thresholds, and security rules
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono-id text-xs">
        <GlassCard hoverEffect={false} className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
            <Monitor className="w-4 h-4" /> Visual Command Interface
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-xl border border-white/10 cursor-pointer">
              <span>Dark Cyber Holographic Atmosphere</span>
              <input type="checkbox" defaultChecked className="rounded text-zinc-500 focus:ring-cyan-400/30" />
            </label>
            <label className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-xl border border-white/10 cursor-pointer">
              <span>Cytoscape Glowing Outlines</span>
              <input type="checkbox" defaultChecked className="rounded text-zinc-500 focus:ring-cyan-400/30" />
            </label>
          </div>
        </GlassCard>

        <GlassCard hoverEffect={false} className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
            <Bell className="w-4 h-4" /> Alert Thresholds
          </h3>
          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-xl border border-white/10 cursor-pointer">
              <span>Notify on High-Risk Cross-Case Matches</span>
              <input type="checkbox" defaultChecked className="rounded text-zinc-500 focus:ring-cyan-400/30" />
            </label>
            <label className="flex items-center justify-between p-3 bg-[#0A0A0A] rounded-xl border border-white/10 cursor-pointer">
              <span>Notify on High Velocity Wire Transfers</span>
              <input type="checkbox" defaultChecked className="rounded text-zinc-500 focus:ring-cyan-400/30" />
            </label>
          </div>
        </GlassCard>
      </div>

      <Button variant="cyan" onClick={() => setToast('Prototype: these preferences are not saved yet.')}>
        Save Settings
      </Button>

      {toast && <Toast type="success" message={toast} onClose={() => setToast('')} />}
    </div>
  );
};

export default SettingsPage;
