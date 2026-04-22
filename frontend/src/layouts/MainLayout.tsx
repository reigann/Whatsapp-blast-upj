import React, { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BarChart3, FileText, LayoutDashboard, LogOut, Menu, MessageSquare, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Campaigns', path: '/campaigns', icon: MessageSquare },
  { label: 'Templates', path: '/templates', icon: FileText },
  { label: 'Contacts', path: '/contacts', icon: Users },
];

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const initial = useMemo(() => {
    const source = user?.fullName || user?.username || 'U';
    return source.charAt(0).toUpperCase();
  }, [user?.fullName, user?.username]);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="relative min-h-screen bg-slate-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.2),transparent_35%),radial-gradient(circle_at_80%_10%,rgba(15,23,42,0.2),transparent_40%)]" />

      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          aria-label="Close navigation"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[280px] border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-slate-200 px-6 py-5">
            <Link to="/dashboard" onClick={closeSidebar} className="flex items-center gap-3">
              <span className="rounded-xl bg-slate-900 p-2 text-white">
                <BarChart3 size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">UPJ</p>
                <p className="text-lg font-bold text-slate-900">WhatsApp Blast</p>
              </div>
            </Link>
          </div>

          <nav className="flex-1 space-y-1 px-4 py-5">
            {navigation.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 p-4">
            <div className="rounded-xl bg-slate-100 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Account</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{user?.fullName || user?.username}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                void logout();
              }}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="relative lg:pl-[280px]">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen((v) => !v)}
                className="rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
                aria-label="Toggle navigation"
              >
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Campaign Operations</p>
                <p className="text-sm font-semibold text-slate-900">{navigation.find((n) => n.path === location.pathname)?.label || 'Overview'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user?.fullName || user?.username}</p>
                <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                {initial}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1600px] p-4 pb-8 sm:p-6">{children}</main>
      </div>
    </div>
  );
};
