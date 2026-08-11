interface StatusBadgeProps {
  status: 'DRAFT' | 'CONFIRMED' | 'CANCELLED' | 'ACTIVE' | 'INACTIVE' | 'LEAD' | 'IN' | 'OUT' | 'UNPAID' | 'PAID';
  text?: string;
}

export function StatusBadge({ status, text }: StatusBadgeProps) {
  const styles = {
    DRAFT: 'bg-neutral-50 text-neutral-600 border border-neutral-200/60',
    CONFIRMED: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    CANCELLED: 'bg-red-50 text-red-700 border border-red-100',
    ACTIVE: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    INACTIVE: 'bg-neutral-50 text-neutral-400 border border-neutral-200/40',
    LEAD: 'bg-amber-50 text-amber-700 border border-amber-100',
    IN: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    OUT: 'bg-red-50 text-red-700 border border-red-100',
    UNPAID: 'bg-amber-50 text-amber-700 border border-amber-100',
    PAID: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  };

  const displayText = text || status;

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status]}`}>
      {displayText}
    </span>
  );
}