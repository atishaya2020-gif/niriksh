import React, { useState } from 'react';
import { AlertCircle, FilePlus2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import caseService from '../../services/caseService';

const EMPTY = { case_number: '', title: '', description: '' };

/** Form to open a new investigation case through POST /api/cases. */
export const NewCaseModal = ({ isOpen, onClose, onCreated }) => {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const close = () => {
    setForm(EMPTY);
    setError('');
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const created = await caseService.createCase(form);
      setForm(EMPTY);
      onCreated(created);
    } catch (requestError) {
      setError(requestError.message || 'Unable to create case.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Open New Case" subtitle="You get full access to cases you create" maxWidth="max-w-lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-950/50 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-start gap-2 font-mono-id">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        <Input label="Case number" placeholder="e.g. DEMO-001" value={form.case_number} onChange={update('case_number')} mono required maxLength={100} />
        <Input label="Case title" placeholder="e.g. Punjab Cyber Fraud Demo" value={form.title} onChange={update('title')} required maxLength={255} />
        <div className="space-y-1.5">
          <label className="text-[11px] font-semibold uppercase tracking-widest text-zinc-400 font-mono-id">Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={update('description')}
            placeholder="Optional short summary"
            className="w-full bg-[#0A0A0A] text-zinc-100 placeholder-zinc-600 border border-white/10 focus:border-cyan-400/70 focus:ring-1 focus:ring-cyan-400/30 rounded-xl px-4 py-2.5 text-sm outline-none transition-all"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
          <Button type="submit" variant="primary" icon={FilePlus2} disabled={saving}>
            {saving ? 'Creating...' : 'Create Case'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default NewCaseModal;
