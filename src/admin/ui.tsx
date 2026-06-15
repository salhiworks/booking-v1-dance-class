import { ReactNode } from 'react';

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="text-[10px] uppercase tracking-[0.32em] text-ink-500">{eyebrow}</div>
        <h1 className="display-heading mt-2 text-3xl sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-2 max-w-2xl text-ink-600">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`card-surface ${className}`}>{children}</div>
  );
}

export function Empty({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-12 text-center">
      {icon && <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-plum-100 text-plum-700">{icon}</div>}
      <h3 className="font-display text-xl text-ink-900">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
