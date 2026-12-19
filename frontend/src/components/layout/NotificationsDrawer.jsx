import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Radio, ShieldAlert, FileText } from 'lucide-react';
import Drawer from '../ui/Drawer';

export const NotificationsDrawer = ({ isOpen, onClose, notifications = [], error = '', onMarkAllRead }) => {
  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="SYSTEM NOTIFICATIONS"
      subtitle="Real-Time Investigation Alerts & Requests"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <span className="text-xs font-mono-id text-zinc-300/70">
            {notifications.filter((n) => !n.read).length} unread of {notifications.length}
          </span>
          <button onClick={onMarkAllRead} className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-mono-id cursor-pointer">
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        </div>

        {error && (
          <p className="text-xs font-mono-id text-red-400 border border-red-500/30 bg-red-950/30 rounded-lg p-3">{error}</p>
        )}
        {!error && notifications.length === 0 && (
          <p className="text-xs font-mono-id text-zinc-500 py-8 text-center">No notifications yet.</p>
        )}

        <div className="space-y-2.5">
          {notifications.map((ntf) => (
            <Link
              key={ntf.id}
              to={ntf.link}
              onClick={onClose}
              className={`block p-3 rounded-xl border transition-all ${
                !ntf.read
                  ? 'bg-cyan-400/[0.04] border-cyan-500/25'
                  : 'bg-[#0A0A0A] border-white/10 text-zinc-300/70'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white/[0.03] rounded-lg text-zinc-300 mt-0.5">
                  {ntf.type === 'ALERT' ? (
                    <Radio className="w-4 h-4 text-red-400" />
                  ) : ntf.type === 'ACCESS' ? (
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                  ) : (
                    <FileText className="w-4 h-4 text-cyan-400" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs font-bold text-zinc-100">{ntf.title}</h5>
                    <span className="text-[10px] font-mono-id text-zinc-500">
                      {ntf.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300/80 mt-1 font-mono-id line-clamp-2">
                    {ntf.message}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </Drawer>
  );
};

export default NotificationsDrawer;
