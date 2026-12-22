import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import AddressForm from '../../components/address/AddressForm';
import AddressCard from '../../components/address/AddressCard';
import EmptyState from '../../components/common/emptyState';
import PageLoader from '../../components/common/PageLoader';
import { errorText, listAddresses, makeDefaultAddress, removeAddress, saveAddress } from '../../services/addressService';

// The customer's address book: add, edit, delete and choose the default delivery address.
export default function Addresses() {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState(null); // null = not loaded yet
  const [loadError, setLoadError] = useState('');
  const [editing, setEditing] = useState(null); // null = closed, {} = new, address = editing
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: '', error: false });

  const load = useCallback(async () => {
    try {
      setAddresses(await listAddresses());
      setLoadError('');
    } catch (err) {
      setLoadError(errorText(err, 'Could not load your addresses. Please try again.'));
    }
  }, []);

  useEffect(() => {
    document.title = 'My Addresses – RBIQ';
    (async () => { await load(); })();
  }, [load]);

  const openForm = (address) => {
    setFormError('');
    setMessage({ text: '', error: false });
    setEditing(address);
  };

  const onSave = async (payload) => {
    setSaving(true);
    setFormError('');
    try {
      await saveAddress(editing._id, payload);
      setEditing(null);
      setMessage({ text: 'Address saved.', error: false });
      await load();
    } catch (err) {
      setFormError(errorText(err, 'Could not save the address.'));
    } finally {
      setSaving(false);
    }
  };

  const run = async (action, okText, failText) => {
    setBusy(true);
    setMessage({ text: '', error: false });
    try {
      await action();
      setMessage({ text: okText, error: false });
      await load();
    } catch (err) {
      setMessage({ text: errorText(err, failText), error: true });
    } finally {
      setBusy(false);
    }
  };

  const onDelete = (a) => {
    if (busy || !window.confirm(`Delete the address for ${a.fullName}, ${a.city}?`)) return;
    run(() => removeAddress(a._id), 'Address deleted.', 'Could not delete the address.');
  };
  const onMakeDefault = (a) => {
    if (busy) return;
    run(() => makeDefaultAddress(a._id), 'Default address updated.', 'Could not change the default address.');
  };

  if (addresses === null && !loadError) return <PageLoader />;

  return (
    <div className="container-page max-w-4xl py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">My Addresses</h1>
        {!editing && addresses && <button className="btn-primary" onClick={() => openForm({})}><Plus className="h-4 w-4" />Add new address</button>}
      </div>

      {message.text && <p className={`mt-4 rounded-2xl p-3 text-sm ${message.error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-800'}`} role="status">{message.text}</p>}
      {loadError && (
        <div className="mt-4 rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">
          {loadError} <button className="font-semibold underline" onClick={load}>Try again</button>
        </div>
      )}

      {editing ? (
        <section className="card mt-6 p-5">
          <h2 className="mb-4 text-lg font-bold">{editing._id ? 'Edit address' : 'New address'}</h2>
          <AddressForm
            initial={editing}
            defaultName={user?.displayName || ''}
            defaultMobile={(user?.phoneNumber || '').replace(/^\+91/, '')}
            onSave={onSave}
            onCancel={() => setEditing(null)}
            saving={saving}
            error={formError}
          />
        </section>
      ) : (
        <div className="mt-6">
          {addresses?.length === 0 && <EmptyState title="No saved addresses" message="Add an address to make checkout faster." />}
          {addresses?.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((a) => (
                <AddressCard key={a._id} address={a} onEdit={openForm} onDelete={onDelete} onMakeDefault={onMakeDefault} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
