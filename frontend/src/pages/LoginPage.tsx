import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Input, Label } from '../components/Common';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    try {
      await login({ username, password });
      navigate('/dashboard');
    } catch (err: any) {
      const apiMessage = err?.response?.data?.message;
      const status = err?.response?.status;
      if (apiMessage) {
        setError(apiMessage);
      } else if (!status) {
        setError('Backend tidak terjangkau. Pastikan server backend berjalan di port 5000.');
      } else {
        setError('Login gagal. Periksa credential dan status backend, lalu coba lagi.');
      }
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(14,165,233,0.22),transparent_28%),radial-gradient(circle_at_80%_0%,rgba(56,189,248,0.15),transparent_35%),radial-gradient(circle_at_50%_90%,rgba(15,23,42,0.7),transparent_55%)]" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-4 py-10 sm:px-8">
        <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-8 text-white shadow-2xl sm:p-10">
            <div className="mb-8 inline-flex rounded-2xl bg-white/10 p-3">
              <ShieldCheck size={26} className="text-cyan-300" />
            </div>
            <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">
              WhatsApp Blast UPJ
              <span className="mt-2 block text-cyan-300">Campaign Console</span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-slate-300 sm:text-base">
              Kelola template, segment kontak, dan eksekusi campaign WhatsApp dari satu dashboard operasional.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Security</p>
                <p className="mt-2 text-sm text-slate-200">JWT authentication, rate limit, dan audit trail.</p>
              </div>
              <div className="rounded-2xl border border-slate-700 bg-slate-800/60 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Operations</p>
                <p className="mt-2 text-sm text-slate-200">Monitoring status message real-time dari backend.</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xl sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-slate-900 p-2 text-white">
                <LockKeyhole size={16} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Sign In</h2>
                <p className="text-sm text-slate-500">Masuk menggunakan akun backend yang aktif.</p>
              </div>
            </div>

            {error ? <Alert type="error" title="Authentication Error" message={error} /> : null}

            <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
              <div>
                <Label>Username</Label>
                <Input
                  type="text"
                  autoComplete="username"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
              </div>

              <Button
                type="submit"
                className="mt-2 w-full"
                loading={isLoading}
                disabled={isLoading || !username.trim() || !password.trim()}
              >
                Sign In
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-500">Default Seed Account</p>
              <div className="mt-2 space-y-1 text-xs text-slate-600">
                <p>
                  Username: <span className="font-semibold text-slate-900">admin</span>
                </p>
                <p>
                  Password: <span className="font-semibold text-slate-900">Admin@12345</span>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
