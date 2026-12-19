import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { User, KeyRound, AlertCircle, Clock, LogIn } from 'lucide-react';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import AuthShell from '../components/auth/AuthShell';
import authService from '../services/authService';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState(location.state?.username || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const signupMessage = location.state?.signupMessage;

  if (authService.isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (event) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const result = await authService.login(username, password);
    setLoading(false);

    if (result.success) {
      const target = location.state?.from?.pathname || '/dashboard';
      navigate(target, { replace: true });
    } else {
      // 403 = the account exists but is pending, suspended or blocked.
      setError({ message: result.message, pending: result.status === 403 });
    }
  };

  const demoAside = (
    <div className="p-4 bg-[#0A0A0A] border border-white/10 rounded-2xl space-y-2">
      <span className="text-[11px] font-mono-id font-bold uppercase tracking-widest text-cyan-400 block">
        Local demo administrator
      </span>
      <p className="text-xs font-mono-id text-zinc-300">
        Username <span className="text-white">admin</span> · Password <span className="text-white">admin123</span>
      </p>
      <p className="text-[11px] font-mono-id text-zinc-500">Development only. Production uses ADMIN_PASSWORD from .env.</p>
    </div>
  );

  return (
    <AuthShell aside={demoAside}>
      <div className="space-y-7">
        <div>
          <h1 className="text-3xl page-title">Sign in</h1>
          <p className="text-sm text-zinc-400 font-mono-id mt-2">
            Your role is taken from your verified account.
          </p>
        </div>

        {signupMessage && !error && (
          <div className="p-3.5 bg-cyan-950/40 border border-cyan-500/40 rounded-xl text-xs text-cyan-200 flex items-start gap-2 font-mono-id">
            <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{signupMessage}</span>
          </div>
        )}

        {error && (
          <div
            className={`p-3.5 rounded-xl text-xs flex items-start gap-2 font-mono-id border ${
              error.pending
                ? 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                : 'bg-red-950/50 border-red-500/40 text-red-300'
            }`}
          >
            {error.pending ? <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
            <span>{error.message}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Username"
            placeholder="e.g. vikram.singh"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            icon={User}
            autoComplete="username"
            mono
            required
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={KeyRound}
            autoComplete="current-password"
            mono
            required
          />
          <Button type="submit" size="lg" variant="primary" icon={LogIn} disabled={loading} className="w-full mt-2">
            {loading ? 'AUTHENTICATING...' : 'SIGN IN'}
          </Button>
        </form>

        <div className="pt-5 border-t border-white/10 flex items-center justify-between text-xs font-mono-id">
          <span className="text-zinc-500">New officer?</span>
          <Link to="/signup" className="text-cyan-400 hover:text-cyan-300 font-bold">
            CREATE ACCOUNT →
          </Link>
        </div>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
