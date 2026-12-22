import { Check, X } from 'lucide-react';
import { ORDER_STEPS } from '../../utils/orderStatus';
import { fmtDateTime } from '../../utils/dates';

// Visual tracking timeline. Reached steps are filled in, with the date from the order history.
export default function OrderTimeline({ order }) {
  const history = order.statusHistory || [];
  const cancelled = order.orderStatus === 'cancelled';
  const currentIdx = ORDER_STEPS.findIndex(([s]) => s === order.orderStatus);
  const entry = (s) => [...history].reverse().find((h) => h.status === s);

  const steps = ORDER_STEPS.map(([status, label], i) => ({
    status, label, at: entry(status)?.at, note: entry(status)?.note,
    done: cancelled ? Boolean(entry(status)) : i <= currentIdx,
    current: !cancelled && i === currentIdx,
  }));
  const visible = cancelled ? steps.filter((s) => s.done) : steps;
  const cancelEntry = entry('cancelled');

  return (
    <ol className="ml-3 space-y-5 border-l-2 border-slate-200">
      {visible.map((s) => (
        <li key={s.status} className="relative pl-6">
          <span className={`absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full text-white ${s.done ? 'bg-brand-blue' : 'bg-slate-200'} ${s.current ? 'ring-4 ring-brand-blue/20' : ''}`}>
            {s.done && <Check className="h-3.5 w-3.5" />}
          </span>
          <p className={`text-sm font-bold ${s.done ? 'text-brand-navy' : 'text-slate-400'}`}>{s.label}</p>
          {s.at && <p className="text-xs text-slate-500">{fmtDateTime(s.at)}</p>}
          {s.note && s.done && <p className="text-xs text-slate-500">{s.note}</p>}
        </li>
      ))}
      {cancelled && (
        <li className="relative pl-6">
          <span className="absolute -left-[13px] top-0 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white"><X className="h-3.5 w-3.5" /></span>
          <p className="text-sm font-bold text-red-600">Cancelled</p>
          {cancelEntry?.at && <p className="text-xs text-slate-500">{fmtDateTime(cancelEntry.at)}</p>}
          {(cancelEntry?.note || order.cancellation?.reason) && <p className="text-xs text-slate-500">{cancelEntry?.note || order.cancellation.reason}</p>}
        </li>
      )}
    </ol>
  );
}