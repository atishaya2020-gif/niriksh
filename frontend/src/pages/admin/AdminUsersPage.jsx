import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Toast from '../../components/ui/Toast';
import LoadingState from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import userService from '../../services/userService';

const STATUS_FILTERS = ['ALL', 'PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'BLOCKED'];

export const AdminUsersPage = () => {
  const { currentUser } = useOutletContext() || {};
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setUsers(await userService.getUsers());
    } catch (err) {
      setError(err.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleAction = async (user, newStatus) => {
    setBusyId(user.id);
    try {
      const updated = await userService.updateUserStatus(user.id, newStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: updated.status } : u)));
      setToast({ type: 'success', message: `${user.name} is now ${updated.status}.` });
    } catch (err) {
      setToast({ type: 'error', message: err.message || 'Update failed.' });
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = users.filter((u) => u.status === 'PENDING_VERIFICATION').length;
  const visible = filter === 'ALL' ? users : users.filter((u) => u.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl page-title">Administration • User Management</h1>
          <p className="text-sm text-zinc-400 font-mono-id mt-2">
            Verify new officer accounts and manage access statuses. Roles are chosen at signup.
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={RefreshCw} onClick={loadUsers} disabled={loading}>
          Refresh
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3 py-1.5 rounded-full border text-[11px] font-mono-id font-bold tracking-wider cursor-pointer transition-colors ${
              filter === status
                ? 'border-cyan-500/60 bg-cyan-400/10 text-cyan-200'
                : 'border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
            }`}
          >
            {status.replace('_', ' ')}
            {status === 'PENDING_VERIFICATION' && pendingCount > 0 && (
              <span className="ml-1.5 px-1.5 rounded-full bg-cyan-400 text-black">{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState message="Loading system user registry..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadUsers} />
      ) : (
        <Table
          headers={['Officer Name', 'Employee ID', 'Department', 'System Role', 'State', 'Status', 'Last Active', 'Management Actions']}
        >
          {visible.length === 0 && (
            <tr>
              <td colSpan={8} className="px-5 py-10 text-center text-sm font-mono-id text-zinc-500">
                No users with this status.
              </td>
            </tr>
          )}
          {visible.map((u) => {
            const isSelf = currentUser?.id === u.id;
            const busy = busyId === u.id;
            return (
              <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-5 py-5">
                  <p className="text-[15px] font-semibold text-white">{u.name}</p>
                  <p className="text-[11px] font-mono-id text-zinc-500">@{u.username}</p>
                </td>
                <td className="px-5 py-5 font-mono-id font-bold text-white">{u.employee_id}</td>
                <td className="px-5 py-5 text-sm font-mono-id text-zinc-200 max-w-[220px]">{u.department}</td>
                <td className="px-5 py-5 text-sm font-mono-id font-bold text-white">{u.role}</td>
                <td className="px-5 py-5 text-sm font-mono-id text-zinc-200">{u.state}</td>
                <td className="px-5 py-5">
                  <Badge status={u.status} size="sm" />
                </td>
                <td className="px-5 py-5 text-sm font-mono-id text-zinc-200 whitespace-nowrap">{u.last_active}</td>
                <td className="px-5 py-5">
                  {isSelf ? (
                    <span className="text-[11px] font-mono-id text-zinc-500">Your account</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      {u.status === 'ACTIVE' ? (
                        <>
                          <Button variant="secondary" size="sm" disabled={busy} onClick={() => handleAction(u, 'SUSPENDED')}>
                            Suspend
                          </Button>
                          <Button variant="danger" size="sm" disabled={busy} onClick={() => handleAction(u, 'BLOCKED')}>
                            Block
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button variant="cyan" size="sm" disabled={busy} onClick={() => handleAction(u, 'ACTIVE')}>
                            {u.status === 'PENDING_VERIFICATION' ? 'Approve' : 'Approve / Restore'}
                          </Button>
                          {u.status === 'PENDING_VERIFICATION' && (
                            <Button variant="danger" size="sm" disabled={busy} onClick={() => handleAction(u, 'BLOCKED')}>
                              Reject
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </Table>
      )}

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
};

export default AdminUsersPage;
