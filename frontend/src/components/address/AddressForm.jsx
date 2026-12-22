import { useState } from 'react';
import { LocateFixed } from 'lucide-react';
import PlaceSearch from './PlaceSearch';
import MapPicker from './MapPicker';
import { INDIAN_STATES } from '../../utils/indianStates';
import { mapsConfigured, parseComponents, reverseGeocode } from '../../services/googleMaps';

const TYPES = [['home', 'Home'], ['college', 'College'], ['office', 'Office'], ['other', 'Other']];
const EMPTY = {
  addressType: 'home', fullName: '', mobileNumber: '', houseNumber: '', street: '', area: '', landmark: '',
  city: '', district: '', state: '', pinCode: '', isDefault: false, latitude: null, longitude: null,
};
const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue focus:ring-4 focus:ring-brand-blue/20';

// Only copies the fields Google actually returned, so nothing the customer typed is erased by blanks.
const nonEmpty = (parsed, includeHouse) =>
  Object.fromEntries(
    Object.entries(parsed).filter(([k, val]) => val && k !== 'formatted' && (includeHouse || k !== 'houseNumber'))
  );

export default function AddressForm({ initial, defaultName = '', defaultMobile = '', onSave, onCancel, saving, error }) {
  const [v, setV] = useState({ ...EMPTY, fullName: defaultName, mobileNumber: defaultMobile, ...initial });
  const [errors, setErrors] = useState({});
  const [locMsg, setLocMsg] = useState({ text: '', error: false });
  const [locating, setLocating] = useState(false);

  const set = (key, value) => setV((c) => ({ ...c, [key]: value }));
  const hasPin = Number.isFinite(v.latitude) && Number.isFinite(v.longitude);

  // Looks up the address for a point on the map and fills the location fields.
  const fillFrom = async (lat, lng, includeHouse, okText) => {
    if (!mapsConfigured) {
      setLocMsg({ text: 'Location noted. Address lookup is not set up, so please type your address below.', error: false });
      return;
    }
    const parsed = await reverseGeocode(lat, lng);
    if (!parsed) {
      setLocMsg({ text: 'We could not find an address for this spot. Please type it in below.', error: true });
      return;
    }
    setV((c) => ({ ...c, ...nonEmpty(parsed, includeHouse) }));
    setLocMsg({ text: okText, error: false });
  };

  const locateMe = () => {
    setLocMsg({ text: '', error: false });
    if (!navigator.geolocation) {
      setLocMsg({ text: 'Your browser does not support location. Please search or type your address.', error: true });
      return;
    }
    setLocating(true);
    // The browser shows its own permission prompt here. Nothing is read before the customer allows it.
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        set('latitude', latitude);
        set('longitude', longitude);
        await fillFrom(latitude, longitude, true, 'We filled in your address from your current location. Please check it and add your house or door number.');
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        const messages = {
          1: 'Location permission was denied. You can search for your address or type it below instead.',
          2: 'Your location is not available right now. Please search or type your address.',
          3: 'Finding your location took too long. Please try again, or type your address.',
        };
        setLocMsg({ text: messages[err.code] || messages[2], error: true });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const onPlace = ({ lat, lng, components }) => {
    setV((c) => ({ ...c, latitude: lat, longitude: lng, ...nonEmpty(parseComponents(components), true) }));
    setLocMsg({ text: 'Address filled in. Please check it, and drag the map pin if it is not exactly right.', error: false });
  };

  const onPinMoved = async (lat, lng) => {
    set('latitude', lat);
    set('longitude', lng);
    await fillFrom(lat, lng, false, 'Address updated from the map pin. Please check the details below.');
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    const t = (k) => String(v[k] ?? '').trim();
    if (t('fullName').length < 2) errs.fullName = 'Enter the full name of the person receiving the order.';
    if (!/^[6-9]\d{9}$/.test(t('mobileNumber'))) errs.mobileNumber = 'Enter a valid 10-digit mobile number.';
    if (!t('houseNumber')) errs.houseNumber = 'Enter the house or door number.';
    if (!t('street')) errs.street = 'Enter the street name.';
    if (!t('area')) errs.area = 'Enter the area or locality.';
    if (!t('city')) errs.city = 'Enter the city.';
    if (!INDIAN_STATES.includes(v.state)) errs.state = 'Choose a state.';
    if (!/^[1-9]\d{5}$/.test(t('pinCode'))) errs.pinCode = 'Enter a valid 6-digit PIN code.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...v, latitude: v.latitude ?? '', longitude: v.longitude ?? '' });
  };

  const field = (key, label, opts = {}) => (
    <div className={opts.className}>
      <label htmlFor={`addr-${key}`} className="mb-1 block text-sm font-semibold text-brand-navy">
        {label}{opts.optional && <span className="font-normal text-slate-400"> (optional)</span>}
      </label>
      <input
        id={`addr-${key}`}
        className={`${input} ${errors[key] ? 'border-red-400' : ''}`}
        value={v[key] ?? ''}
        onChange={(e) => set(key, opts.digits ? e.target.value.replace(/\D/g, '') : e.target.value)}
        autoComplete={opts.autoComplete}
        maxLength={opts.maxLength}
        inputMode={opts.digits ? 'numeric' : undefined}
        aria-invalid={Boolean(errors[key])}
      />
      {errors[key] && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{errors[key]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <section className="space-y-3 rounded-2xl bg-brand-mist p-4">
        <h3 className="text-base font-bold">Find your location (optional)</h3>
        {mapsConfigured && <PlaceSearch onSelect={onPlace} onError={(text) => setLocMsg({ text, error: true })} />}
        <button type="button" onClick={locateMe} disabled={locating} className="btn-secondary !py-2.5">
          <LocateFixed className="h-4 w-4" />{locating ? 'Finding you…' : 'Use My Current Location'}
        </button>
        <p className="text-xs text-slate-500">Your location is used only to fill in this address. It is requested only when you press the button, and saved only if you save the address.</p>
        {locMsg.text && <p className={`text-sm font-semibold ${locMsg.error ? 'text-red-600' : 'text-brand-green'}`} role="status">{locMsg.text}</p>}
        {mapsConfigured && hasPin && <MapPicker lat={v.latitude} lng={v.longitude} onMove={onPinMoved} />}
      </section>

      <section className="space-y-4">
        <div>
          <p className="mb-1 text-sm font-semibold text-brand-navy">Address type</p>
          <div className="flex flex-wrap gap-2">
            {TYPES.map(([value, label]) => (
              <button type="button" key={value} onClick={() => set('addressType', value)} aria-pressed={v.addressType === value}
                      className={`rounded-full border px-4 py-2 text-sm font-semibold ${v.addressType === value ? 'border-brand-blue bg-brand-blue text-white' : 'border-slate-200 text-slate-600 hover:border-brand-blue'}`}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {field('fullName', 'Full name', { autoComplete: 'name', maxLength: 100 })}
          <div>
            <label htmlFor="addr-mobileNumber" className="mb-1 block text-sm font-semibold text-brand-navy">Mobile number</label>
            <div className="flex gap-2">
              <span className="flex items-center rounded-xl bg-brand-mist px-3 text-sm font-semibold text-brand-navy">+91</span>
              <input id="addr-mobileNumber" className={`${input} ${errors.mobileNumber ? 'border-red-400' : ''}`} value={v.mobileNumber} maxLength={10} inputMode="numeric"
                     autoComplete="tel-national" onChange={(e) => set('mobileNumber', e.target.value.replace(/\D/g, ''))} aria-invalid={Boolean(errors.mobileNumber)} />
            </div>
            {errors.mobileNumber && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{errors.mobileNumber}</p>}
          </div>
          {field('houseNumber', 'House / door number', { maxLength: 100 })}
          {field('street', 'Street name', { maxLength: 150 })}
          {field('area', 'Area / locality', { maxLength: 150 })}
          {field('landmark', 'Landmark', { optional: true, maxLength: 150 })}
          {field('city', 'City', { autoComplete: 'address-level2', maxLength: 80 })}
          {field('district', 'District', { optional: true, maxLength: 80 })}
          <div>
            <label htmlFor="addr-state" className="mb-1 block text-sm font-semibold text-brand-navy">State</label>
            <select id="addr-state" className={`${input} ${errors.state ? 'border-red-400' : ''}`} value={v.state} onChange={(e) => set('state', e.target.value)} aria-invalid={Boolean(errors.state)}>
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errors.state && <p className="mt-1 text-xs font-medium text-red-600" role="alert">{errors.state}</p>}
          </div>
          {field('pinCode', 'PIN code', { digits: true, maxLength: 6, autoComplete: 'postal-code' })}
          <div>
            <label className="mb-1 block text-sm font-semibold text-brand-navy">Country</label>
            <input className={`${input} bg-slate-50`} value="India" readOnly />
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" className="h-4 w-4 accent-brand-blue" checked={v.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />
          Make this my default address
        </label>
      </section>

      {error && <p className="rounded-2xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
      <div className="flex gap-3">
        <button className="btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save address'}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}