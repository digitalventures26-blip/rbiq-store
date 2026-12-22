import { Pencil, Trash2 } from 'lucide-react';

const TYPE_LABEL = { home: 'Home', college: 'College', office: 'Office', other: 'Other' };

// selectable: used at checkout (radio style). Otherwise shows manage buttons.
export default function AddressCard({ address, selectable = false, selected = false, onSelect, onEdit, onDelete, onMakeDefault }) {
  const line1 = [address.houseNumber, address.street, address.area].filter(Boolean).join(', ');
  const line2 = [address.city, address.district, address.state].filter(Boolean).join(', ');

  const body = (
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-brand-blue/10 px-2.5 py-0.5 text-xs font-bold text-brand-blue">{TYPE_LABEL[address.addressType] || 'Home'}</span>
        {address.isDefault && <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-bold text-brand-green">Default</span>}
      </div>
      <p className="mt-2 font-bold text-brand-navy">{address.fullName}</p>
      <p className="mt-1 text-sm text-slate-600">{line1}</p>
      {address.landmark && <p className="text-sm text-slate-500">Near {address.landmark}</p>}
      <p className="text-sm text-slate-600">{line2} – {address.pinCode}</p>
      <p className="mt-1 text-sm text-slate-500">Mobile: +91 {address.mobileNumber}</p>
    </div>
  );

  if (selectable) {
    return (
      <label className={`card flex cursor-pointer items-start gap-3 p-4 transition ${selected ? 'border-brand-blue ring-2 ring-brand-blue/30' : 'hover:border-brand-blue/40'}`}>
        <input type="radio" name="delivery-address" className="mt-1 h-4 w-4 accent-brand-blue" checked={selected} onChange={() => onSelect(address)} />
        {body}
        {onEdit && (
          <button type="button" onClick={(e) => { e.preventDefault(); onEdit(address); }} className="rounded-full p-2 text-brand-blue hover:bg-brand-mist" aria-label="Edit address"><Pencil className="h-4 w-4" /></button>
        )}
      </label>
    );
  }

  return (
    <div className="card flex flex-col gap-3 p-4">
      {body}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
        <button onClick={() => onEdit(address)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-brand-blue hover:bg-brand-mist"><Pencil className="h-4 w-4" />Edit</button>
        <button onClick={() => onDelete(address)} className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-red-500 hover:bg-red-50"><Trash2 className="h-4 w-4" />Delete</button>
        {!address.isDefault && <button onClick={() => onMakeDefault(address)} className="ml-auto text-sm font-semibold text-brand-blue hover:underline">Set as default</button>}
      </div>
    </div>
  );
}