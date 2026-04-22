import React from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white/90 shadow-sm backdrop-blur ${className}`}>
    {children}
  </section>
);

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    loading?: boolean;
  }
> = ({ variant = 'primary', className = '', loading = false, children, disabled, ...props }) => {
  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-slate-900 text-white hover:bg-slate-700',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
    ghost: 'bg-transparent text-slate-700 hover:bg-slate-100',
    danger: 'bg-red-600 text-white hover:bg-red-500',
    success: 'bg-emerald-600 text-white hover:bg-emerald-500',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : null}
      {children}
    </button>
  );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({ className = '', ...props }) => (
  <input
    className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-offset-2 transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/20 ${className}`}
    {...props}
  />
);

export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = ({ className = '', ...props }) => (
  <select
    className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-offset-2 transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/20 ${className}`}
    {...props}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({ className = '', ...props }) => (
  <textarea
    className={`w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none ring-offset-2 transition placeholder:text-slate-400 focus:border-slate-900 focus:ring-2 focus:ring-slate-900/20 ${className}`}
    {...props}
  />
);

export const Label: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <label className={`mb-1.5 block text-sm font-medium text-slate-700 ${className}`}>{children}</label>
);

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}> = ({ children, variant = 'neutral' }) => {
  const variants = {
    neutral: 'bg-slate-100 text-slate-700 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  };

  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${variants[variant]}`}>{children}</span>;
};

export const Alert: React.FC<{
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}> = ({ type, title, message }) => {
  const variants = {
    success: { card: 'border-emerald-200 bg-emerald-50', text: 'text-emerald-800', icon: CheckCircle2 },
    error: { card: 'border-red-200 bg-red-50', text: 'text-red-800', icon: AlertCircle },
    warning: { card: 'border-amber-200 bg-amber-50', text: 'text-amber-800', icon: AlertTriangle },
    info: { card: 'border-cyan-200 bg-cyan-50', text: 'text-cyan-800', icon: Info },
  };

  const config = variants[type];
  const Icon = config.icon;

  return (
    <div className={`rounded-xl border px-4 py-3 ${config.card}`}>
      <div className="flex gap-3">
        <Icon size={18} className={config.text} />
        <div>
          <h3 className={`text-sm font-semibold ${config.text}`}>{title}</h3>
          <p className={`mt-0.5 text-sm ${config.text}`}>{message}</p>
        </div>
      </div>
    </div>
  );
};

export const LoadingSpinner: React.FC<{ label?: string; className?: string }> = ({ label = 'Loading data...', className = '' }) => (
  <div className={`flex min-h-[220px] items-center justify-center ${className}`}>
    <div className="text-center">
      <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-700" />
      <p className="text-sm text-slate-500">{label}</p>
    </div>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-8 py-10 text-center">
    <div className="mb-3 rounded-2xl bg-white p-3 text-slate-500 shadow-sm">{icon}</div>
    <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 max-w-lg text-sm text-slate-500">{description}</p>
    {action ? <div className="mt-5">{action}</div> : null}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  title: string;
  description?: string;
  children: React.ReactNode;
  onClose: () => void;
  widthClassName?: string;
}> = ({ open, title, description, children, onClose, widthClassName = 'max-w-2xl' }) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 py-8 backdrop-blur-sm">
      <div className={`max-h-full w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl ${widthClassName}`}>
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            title="Close"
            type="button"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  description: string;
  actions?: React.ReactNode;
}> = ({ title, description, actions }) => (
  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  </div>
);

export const StatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string | number;
  hint?: string;
}> = ({ icon, label, value, hint }) => (
  <Card className="p-5">
    <div className="flex items-center justify-between">
      <div className="rounded-xl bg-slate-100 p-2.5 text-slate-700">{icon}</div>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
    </div>
    <p className="mt-4 text-2xl font-bold text-slate-900">{value}</p>
    {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
  </Card>
);

export const PaginationControls: React.FC<{
  page: number;
  pages: number;
  onPrev: () => void;
  onNext: () => void;
}> = ({ page, pages, onPrev, onNext }) => (
  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
    <p className="text-sm text-slate-500">
      Page {page} of {Math.max(pages, 1)}
    </p>
    <div className="flex items-center gap-2">
      <Button variant="secondary" onClick={onPrev} disabled={page <= 1}>
        Previous
      </Button>
      <Button variant="secondary" onClick={onNext} disabled={page >= pages}>
        Next
      </Button>
    </div>
  </div>
);
