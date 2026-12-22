import { useEffect, useRef } from 'react';
import { MAP_ID, loadMapsLibrary } from '../../services/googleMaps';

const num = (v) => (typeof v === 'function' ? v() : v);

// A map with a draggable pin. Dragging the pin (or clicking the map) reports the new position.
export default function MapPicker({ lat, lng, onMove }) {
  const hostRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const moveRef = useRef(onMove);

  useEffect(() => {
    moveRef.current = onMove;
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [{ Map }, { AdvancedMarkerElement }] = await Promise.all([loadMapsLibrary('maps'), loadMapsLibrary('marker')]);
      if (cancelled || !hostRef.current) return;
      const center = { lat, lng };
      const map = new Map(hostRef.current, { center, zoom: 17, mapId: MAP_ID, disableDefaultUI: true, zoomControl: true, gestureHandling: 'cooperative' });
      const marker = new AdvancedMarkerElement({ map, position: center, gmpDraggable: true });
      marker.addListener('dragend', () => {
        const p = marker.position;
        moveRef.current(num(p.lat), num(p.lng));
      });
      map.addListener('click', (e) => {
        marker.position = e.latLng;
        moveRef.current(e.latLng.lat(), e.latLng.lng());
      });
      mapRef.current = map;
      markerRef.current = marker;
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
    // The map is created once; later position changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mapRef.current && markerRef.current) {
      markerRef.current.position = { lat, lng };
      mapRef.current.panTo({ lat, lng });
    }
  }, [lat, lng]);

  return <div ref={hostRef} className="h-64 w-full overflow-hidden rounded-2xl bg-brand-mist" aria-label="Map showing your delivery location. Drag the pin to adjust." />;
}