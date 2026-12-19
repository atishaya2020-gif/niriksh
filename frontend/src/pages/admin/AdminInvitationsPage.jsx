import React, { useState } from 'react';
import { KeyRound, Plus, Copy, CheckCircle2 } from 'lucide-react';
import GlassCard from '../../components/ui/GlassCard';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Table from '../../components/ui/Table';
import Badge from '../../components/ui/Badge';
import Toast from '../../components/ui/Toast';

export const AdminInvitationsPage = () => {
  const [tokens, setTokens] = useState([
    { id: 'INV-1', code: 'NIRIKSH-PRO-2026', role: 'SENIOR_INVESTIGATOR', state: 'Punjab', status: 'ACTIVE', created: '10 Mar 2025' },
    { id: 'INV-2', code: 'NIRIKSH-PB-9912', role: 'INVESTIGATOR', state: 'Punjab', status: 'ACTIVE', created: '12 Mar 2025' },
    { id: 'INV-3', code: 'NIRIKSH-HR-3321', role: 'STATE_OFFICER', state: 'Haryana', status: 'EXPIRED', created: '01 Jan 2025' }
  ]);

  const [toast, setToast] = useState('');

  const generateToken = () => {
    const newCode = `NIRIKSH-AUTH-${Math.floor(1000 + Math.random() * 9000)}`;
    const newToken = {
      id: `INV-${tokens.length + 1}`,
      code: newCode,
      role: 'INVESTIGATOR',
      state: 'Punjab',
      status: 'ACTIVE',
      created: 'Just now'
    };
    setTokens((prev) => [newToken, ...prev]);
    setToast(`Generated invitation token: ${newCode}`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl page-title">
            ADMINISTRATION • INVITATION TOKENS
          </h1>
          <p className="text-sm text-zinc-400 font-mono-id mt-2">
            Generate secure invitation token keys for government officer signup verification
          </p>
        </div>

        <Button variant="cyan" icon={Plus} onClick={generateToken}>
          Generate New Token Code
        </Button>
      </div>

      <Table headers={['Token Code', 'Assigned Role', 'Jurisdiction State', 'Status', 'Created Date', 'Action']}>
        {tokens.map((t) => (
          <tr key={t.id} className="hover:bg-white/5 font-mono-id text-xs">
            <td className="px-4 py-3.5 font-bold text-cyan-300">{t.code}</td>
            <td className="px-4 py-3.5 text-zinc-200">{t.role}</td>
            <td className="px-4 py-3.5 text-zinc-300">{t.state}</td>
            <td className="px-4 py-3.5">
              <Badge status={t.status} size="sm" />
            </td>
            <td className="px-4 py-3.5 text-zinc-500">{t.created}</td>
            <td className="px-4 py-3.5">
              <Button
                variant="secondary"
                size="sm"
                icon={Copy}
                onClick={() => {
                  navigator.clipboard.writeText(t.code);
                  setToast(`Copied ${t.code} to clipboard.`);
                }}
              >
                Copy
              </Button>
            </td>
          </tr>
        ))}
      </Table>

      {toast && <Toast type="success" message={toast} onClose={() => setToast('')} />}
    </div>
  );
};

export default AdminInvitationsPage;
