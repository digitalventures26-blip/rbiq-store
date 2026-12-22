import { useEffect, useRef } from 'react';
import { loadMapsLibrary } from '../../services/googleMaps';

// Google's Place Autocomplete widget (Places API New), limited to India.
export default function PlaceSearch({ onSelect, onError }) {
  const hostRef = useRef(null);
  const selectRef = useRef(onSelect);
  const errorRef = useRef(onError);

  useEffect(() => {
    selectRef.current = onSelect;
    errorRef.current = onError;
  });

  useEffect(() => {
    let element = null;
    let cancelled = false;

    const handler = async (event) => {
      try {
        const place = event.placePrediction ? event.placePrediction.toPlace() : event.place;
        await place.fetchFields({ fields: ['addressComponents', 'location', 'formattedAddress'] });
        selectRef.current({
          lat: place.location.lat(),
          lng: place.location.lng(),
          components: place.addressComponents,
          formatted: place.formattedAddress,
        });
      } catch {
        if (errorRef.current) errorRef.current('Could not read that place. Please try another one, or type the address below.');
      }
    };

    (async () => {
      try {
        const places = await loadMapsLibrary('places');
        if (cancelled || !hostRef.current) return;
        element = new places.PlaceAutocompleteElement({ includedRegionCodes: ['in'] });
        element.style.width = '100%';
        element.style.colorScheme = 'light';
        element.addEventListener('gmp-select', handler);
        element.addEventListener('gmp-placeselect', handler); // older widget versions
        hostRef.current.appendChild(element);
      } catch {
        if (errorRef.current) errorRef.current('Address search is unavailable right now. You can type the address below.');
      }
    })();

    return () => {
      cancelled = true;
      if (element) element.remove();
    };
  }, []);

  return <div ref={hostRef} className="min-h-[2.75rem]" />;
}