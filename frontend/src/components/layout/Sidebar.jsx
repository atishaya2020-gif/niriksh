import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FileSpreadsheet,
  Network,
  Users,
  Bell,
  FileCode2,
  FileText,
  ShieldCheck,
  KeyRound,
  History,
  Radio,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Layers
} from 'lucide-react';
import transparentLogo from '../../assets/niriksh-logo.png';
import { hasPermission, PERMISSIONS } from '../../config/permissions';

export const Sidebar = ({ collapsed, setCollapsed, userRole }) => {
  const mainNav = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, perm: PERMISSIONS.VIEW_DASHBOARD },
    { label: 'Cases', path: '/cases', icon: FolderKanban, perm: PERMISSIONS.VIEW_CASES },
    { label: 'Data Intake', path: '/data-intake', icon: FileSpreadsheet, highlight: true, perm: PERMISSIONS.UPLOAD_DATA },
    { label: 'Entities', path: '/entities', icon: Users, perm: PERMISSIONS.VIEW_ENTITIES },
    { label: 'Network Analysis', path: '/network', icon: Network, perm: PERMISSIONS.VIEW_NETWORK },
    { label: 'Alerts', path: '/alerts', icon: Radio, perm: PERMISSIONS.VIEW_ALERTS },
    { label: 'Evidence', path: '/evidence', icon: FileCode2, perm: PERMISSIONS.VIEW_EVIDENCE },
    { label: 'Reports', path: '/reports', icon: FileText, perm: PERMISSIONS.GENERATE_REPORT },
    { label: 'Notifications', path: '/notifications', icon: Bell }
  ].filter((item) => !item.perm || hasPermission(userRole, item.perm));

  const adminNav = [
    { label: 'Users', path: '/admin/users', icon: Users, perm: PERMISSIONS.MANAGE_USERS },
    { label: 'Access Control', path: '/admin/access-control', icon: ShieldCheck, perm: PERMISSIONS.MANAGE_ROLES },
    { label: 'Invitations', path: '/admin/invitations', icon: KeyRound, perm: PERMISSIONS.MANAGE_USERS },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: History, perm: PERMISSIONS.VIEW_AUDIT_LOGS }
  ];

  const filteredAdminNav = adminNav.filter((item) => hasPermission(userRole, item.perm));

  const linkClass = (isActive, highlight) =>
    `relative flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-semibold transition-colors ${
      isActive
        ? 'bg-cyan-400/[0.08] text-white border border-cyan-500/40 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-cyan-400'
        : highlight && !collapsed
          ? 'text-white border border-cyan-500/30 bg-cyan-400/[0.03] hover:bg-cyan-400/[0.07]'
          : 'text-zinc-200 border border-transparent hover:bg-white/5'
    }`;

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-40 flex flex-col border-r border-white/10 bg-[#0A0A0A] transition-all duration-300 ${
        collapsed ? 'w-20' : 'w-[300px]'
      }`}
    >
      {/* Header / Brand */}
      <div className="flex items-center justify-between px-4 h-[84px] border-b border-white/10">
        <NavLink to="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <img
            src={transparentLogo}
            alt="NIRIKSH Logo"
            className="w-11 h-11 object-contain drop-shadow-[0_0_8px_rgba(34,211,238,0.45)]"
          />
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-[0.12em] text-cyan-400 font-mono-id leading-none">
                NIRIKSH
              </span>
              <span className="text-[11px] font-mono-id text-zinc-300 tracking-wider mt-1.5">
                CYBER COMMAND
              </span>
            </div>
          )}
        </NavLink>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-6 space-y-6">
        <div>
          {!collapsed && (
            <p className="px-3 mb-3 text-[12px] font-bold uppercase tracking-[0.2em] text-zinc-300 font-mono-id">
              Investigation Suite
            </p>
          )}
          <nav className="space-y-1.5">
            {mainNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) => linkClass(isActive, item.highlight)}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {!collapsed && (
                    <span className="truncate flex-1">{item.label}</span>
                  )}
                  {!collapsed && item.highlight && (
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {filteredAdminNav.length > 0 && (
          <div className="pt-5 border-t border-white/10">
            {!collapsed && (
              <p className="px-3 mb-3 text-[12px] font-bold uppercase tracking-[0.2em] text-zinc-300 font-mono-id">
                Administration
              </p>
            )}
            <nav className="space-y-1.5">
              {filteredAdminNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => linkClass(isActive, item.highlight)}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </div>

      {/* Footer Banner */}
      {!collapsed && (
        <div className="p-3 m-3 bg-[#0E0E0E] border border-white/10 rounded-xl text-center">
          <span className="text-[11px] font-mono-id text-zinc-400 tracking-wider block">
            DEMO MODE • SYNTHETIC DATA
          </span>
          <span className="text-[11px] font-mono-id text-cyan-400 font-bold block mt-1">
            SIH 2026 PROTOTYPE
          </span>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
