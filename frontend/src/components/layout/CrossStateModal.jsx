import React, { useState } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Toast from '../ui/Toast';

const STATES = ['Punjab', 'Haryana', 'Delhi', 'Rajasthan', 'Himachal Pradesh', 'Chandigarh', 'Uttar Pradesh'];

export const CrossStateModal = ({ isOpen, onClose, currentState }) => {
  const targetOptions = STATES.filter((state) => state !== currentState).map((state) => ({ value: state, label: state }));
  const [targetState, setTargetState] = useState(targetOptions[0]?.value || 'Haryana');
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState('7');
  const [scope, setScope] = useState('READ_ONLY');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2000);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="REQUEST CROSS-STATE INTELLIGENCE ACCESS"
        subtitle={`Your home state: ${currentState || "Not set"} • Requesting multi-jurisdictional scope`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-white/[0.03] border border-white/10 rounded-xl text-xs text-zinc-200">
            <span className="font-bold text-cyan-400 font-mono-id block mb-1">
              PROTOTYPE ACCESS CONTROL SIMULATION
            </span>
            This form is a prototype: the backend does not yet have a cross-state access API, so the request is not saved.
          </div>

          <Select
            label="Requested Target State"
            value={targetState}
            onChange={(e) => setTargetState(e.target.value)}
            options={targetOptions}
          />

          <Input
            label="Investigative Reason / Case Reference"
            placeholder="e.g. Shared logistics vehicle PB10XX1234 cross-border tracking"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Duration (Days)"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              options={[
                { value: '3', label: '3 Days' },
                { value: '7', label: '7 Days' },
                { value: '14', label: '14 Days' },
                { value: '30', label: '30 Days' }
              ]}
            />

            <Select
              label="Access Scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              options={[
                { value: 'READ_ONLY', label: 'Read-Only Case Network' },
                { value: 'FULL_ANALYTICAL', label: 'Full Analytical & Ingestion Scope' }
              ]}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <Button variant="secondary" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="cyan" type="submit">
              Submit Access Request
            </Button>
          </div>
        </form>
      </Modal>

      {submitted && (
        <Toast
          type="success"
          message="Prototype only: request recorded on screen, not sent to the backend."
        />
      )}
    </>
  );
};

export default CrossStateModal;
