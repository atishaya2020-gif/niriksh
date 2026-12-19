import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Building2, KeyRound, Lock, User, UserPlus, IdCard } from 'lucide-react';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import AuthShell from '../components/auth/AuthShell';
import authService from '../services/authService';
import { SIGNUP_ROLE_OPTIONS } from '../config/permissions';

const STATE_OPTIONS = [
  'Punjab',
  'Haryana',
  'Delhi',
  'Chandigarh',
  'Himachal Pradesh',
  'Rajasthan',
  'Uttar Pradesh'
].map((state) => ({ value: state, label: state }));

const EMPTY_FORM = {
  fullName: '',
  username: '',
  password: '',
  confirmPassword: '',
  requestedRole: SIGNUP_ROLE_OPTIONS[1].value,
  department: '',
  state: 'Punjab'
};

export const SignupPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await authService.signup(form);
    setLoading(false);

    if (result.success) {
      navigate('/login', {
        replace: true,
        state: { username: form.username, signupMessage: result.message }
      });
    } else {
      setError(result.message);
    }
  };

  const roleAside = (
    <div className="p-4 bg-[#0A0A0A] border border-white/10 rounded-2xl space-y-2">
      <span className="text-[11px] font-mono-id font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
        <Lock className="w-3.5 h-3.5" /> How roles work
      </span>
      <ul className="text-xs font-mono-id text-zinc-400 space-y-1.5 list-disc pl-4">
        <li>You choose your role once, here.</li>
        <li>An administrator verifies the account before first sign-in.</li>
        <li>After that the role is locked. Only an administrator can correct it.</li>
      </ul>
    </div>
  );

  return (
    <AuthShell aside={roleAside}>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl page-title">Create account</h1>
          <p className="text-sm text-zinc-400 font-mono-id mt-2">Register as an investigation officer</p>
        </div>

        {error && (
          <div className="p-3.5 bg-red-950/50 border border-red-500/40 rounded-xl text-xs text-red-300 flex items-start gap-2 font-mono-id">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Full name" placeholder="e.g. Vikramaditya Singh" value={form.fullName} onChange={update('fullName')} icon={IdCard} required minLength={2} />

          <Input
            label="Username"
            placeholder="letters, numbers, . _ -"
            value={form.username}
            onChange={update('username')}
            icon={User}
            autoComplete="username"
            pattern="[A-Za-z0-9._\-]{3,100}"
            title="3 or more letters, numbers, dots, dashes or underscores"
            mono
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Password" type="password" placeholder="min 8 characters" value={form.password} onChange={update('password')} icon={KeyRound} autoComplete="new-password" mono required />
            <Input label="Confirm password" type="password" placeholder="repeat password" value={form.confirmPassword} onChange={update('confirmPassword')} icon={KeyRound} autoComplete="new-password" mono required />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select label="System role" value={form.requestedRole} onChange={update('requestedRole')} options={SIGNUP_ROLE_OPTIONS} />
            <Select label="State" value={form.state} onChange={update('state')} options={STATE_OPTIONS} />
          </div>

          <Input label="Department" placeholder="e.g. Cyber Crime & Network Intelligence" value={form.department} onChange={update('department')} icon={Building2} />

          <Button type="submit" size="lg" variant="primary" icon={UserPlus} disabled={loading} className="w-full mt-2">
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </Button>
        </form>

        <div className="pt-5 border-t border-white/10 flex items-center justify-between text-xs font-mono-id">
          <span className="text-zinc-500">Already registered?</span>
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-bold">
            SIGN IN →
          </Link>
        </div>
      </div>
    </AuthShell>
  );
};

export default SignupPage;
