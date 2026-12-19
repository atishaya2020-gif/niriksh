import React, { useState, useEffect } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { ChevronRight, Plus } from 'lucide-react';
import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import SearchInput from '../components/ui/SearchInput';
import GlassCard from '../components/ui/GlassCard';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import caseService from '../services/caseService';
import NewCaseModal from '../components/cases/NewCaseModal';
import authService from '../services/authService';
import { hasPermission, PERMISSIONS } from '../config/permissions';

export const CasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const navigate = useNavigate();
  const context = useOutletContext();
  const role = (context?.currentUser || authService.getCurrentUser())?.role;
  const canCreate = hasPermission(role, PERMISSIONS.CREATE_CASE);

  const loadCases = async () => {
    setLoading(true);
    setError(null);
    try {
      setCases(await caseService.getCases({ search }));
    } catch (requestError) {
      setError(requestError);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadCases, 200);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h1 className="text-3xl page-title">Case Investigations Registry</h1>
          <p className="text-sm text-zinc-400 font-mono-id mt-2">Backend case files available to the authenticated investigator</p>
        </div>
        {canCreate && (
          <Button variant="primary" icon={Plus} onClick={() => setNewCaseOpen(true)}>
            NEW CASE
          </Button>
        )}
      </div>

      <GlassCard hoverEffect={false} className="p-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search by case number, title, or description..."
        />
      </GlassCard>

      {loading && <LoadingState message="Fetching investigation files..." />}
      {!loading && error && <ErrorState message={error.message} onRetry={loadCases} />}
      {!loading && !error && cases.length === 0 && <EmptyState title="No cases found" message={canCreate ? 'Click NEW CASE to open your first investigation.' : 'No backend case files match the current search.'} />}
      {!loading && !error && cases.length > 0 && (
        <Table headers={['Case Number', 'Case Title', 'Description', 'Created', 'Action']}>
          {cases.map((caseData) => (
            <tr
              key={caseData.id}
              onClick={() => navigate(`/cases/${caseData.id}`)}
              className="hover:bg-white/5 transition-colors cursor-pointer"
            >
              <td className="px-4 py-3.5 font-mono-id font-bold text-cyan-300">{caseData.case_number}</td>
              <td className="px-4 py-3.5 font-semibold text-zinc-100">{caseData.title}</td>
              <td className="px-4 py-3.5 text-xs text-zinc-300 font-mono-id">{caseData.description || 'No description provided'}</td>
              <td className="px-4 py-3.5 text-xs font-mono-id text-zinc-500">{caseData.last_updated}</td>
              <td className="px-4 py-3.5"><Button variant="outline" size="sm" icon={ChevronRight}>Open</Button></td>
            </tr>
          ))}
        </Table>
      )}

      <NewCaseModal
        isOpen={newCaseOpen}
        onClose={() => setNewCaseOpen(false)}
        onCreated={(created) => {
          setNewCaseOpen(false);
          navigate(`/data-intake?caseId=${created.id}`);
        }}
      />
    </div>
  );
};

export default CasesPage;
