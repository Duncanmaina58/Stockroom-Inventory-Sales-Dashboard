import { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  tone?: 'default' | 'warning' | 'danger' | 'positive';
  sublabel?: string;
}

const toneStyles: Record<NonNullable<StatCardProps['tone']>, string> = {
  default: 'bg-brand-50 text-brand-600',
  warning: 'bg-amber-50 text-stock-low',
  danger: 'bg-red-50 text-stock-out',
  positive: 'bg-emerald-50 text-stock-good',
};

const StatCard = ({ label, value, icon: Icon, tone = 'default', sublabel }: StatCardProps) => {
  return (
    <div className="card flex items-start justify-between gap-3 p-5">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-ledger-slate">{label}</p>
        <p className="mt-2 font-mono text-2xl font-semibold text-ledger-ink">{value}</p>
        {sublabel && <p className="mt-1 text-xs text-ledger-slate">{sublabel}</p>}
      </div>
      <div className={clsx('rounded-md p-2.5', toneStyles[tone])}>
        <Icon className="h-5 w-5" strokeWidth={2} />
      </div>
    </div>
  );
};

export default StatCard;
