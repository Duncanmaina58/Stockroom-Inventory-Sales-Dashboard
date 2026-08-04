import clsx from 'clsx';

interface ShelfGaugeProps {
  quantity: number;
  threshold: number;
}

/**
 * Renders stock level as a row of small "shelf slots" filling left to right —
 * a nod to a physical warehouse shelf rather than a generic progress bar.
 */
const SLOT_COUNT = 8;

const ShelfGauge = ({ quantity, threshold }: ShelfGaugeProps) => {
  const capacity = Math.max(threshold * 2, 1);
  const ratio = Math.min(quantity / capacity, 1);
  const filledSlots = quantity <= 0 ? 0 : Math.max(1, Math.round(ratio * SLOT_COUNT));

  const status = quantity <= 0 ? 'out' : quantity <= threshold ? 'low' : 'good';
  const colors = {
    good: 'bg-stock-good',
    low: 'bg-stock-low',
    out: 'bg-stock-out',
  };
  const labels = {
    good: 'In stock',
    low: 'Low stock',
    out: 'Out of stock',
  };

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-[2px]" aria-hidden="true">
        {Array.from({ length: SLOT_COUNT }).map((_, i) => (
          <span
            key={i}
            className={clsx('h-3 w-1.5 rounded-[1px]', i < filledSlots ? colors[status] : 'bg-ledger-line')}
          />
        ))}
      </div>
      <span
        className={clsx(
          'text-xs font-medium',
          status === 'good' && 'text-stock-good',
          status === 'low' && 'text-stock-low',
          status === 'out' && 'text-stock-out'
        )}
      >
        {labels[status]}
      </span>
    </div>
  );
};

export default ShelfGauge;
