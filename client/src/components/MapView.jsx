import { useEffect, useRef } from 'react';

const MapView = ({ latitude, longitude, city, country, ip }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    // Check if Leaflet is loaded
    if (typeof window.L === 'undefined') {
      console.error('Leaflet library not loaded');
      return;
    }

    // Initialize map only once
    if (!mapInstanceRef.current && mapRef.current) {
      mapInstanceRef.current = window.L.map(mapRef.current).setView([latitude, longitude], 13);

      // Add OpenStreetMap tile layer
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);

      // Add custom marker icon
      const customIcon = window.L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
      });

      // Add marker with popup
      markerRef.current = window.L.marker([latitude, longitude], { icon: customIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="text-align: center;">
            <strong style="font-size: 14px;">${city}, ${country}</strong><br/>
            <span style="font-size: 12px; font-family: monospace;">${ip}</span>
          </div>
        `)
        .openPopup();
    } else if (mapInstanceRef.current) {
      // Update existing map view and marker
      mapInstanceRef.current.setView([latitude, longitude], 13);
      
      if (markerRef.current) {
        markerRef.current.setLatLng([latitude, longitude]);
        markerRef.current.setPopupContent(`
          <div style="text-align: center;">
            <strong style="font-size: 14px;">${city}, ${country}</strong><br/>
            <span style="font-size: 12px; font-family: monospace;">${ip}</span>
          </div>
        `);
        markerRef.current.openPopup();
      }
    }

    // Cleanup function
    return () => {
      // Don't remove the map on every render, only on unmount
    };
  }, [latitude, longitude, city, country, ip]);

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-lg">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">
          Location Map
        </h3>
        <p className="mt-1 max-w-2xl text-sm text-gray-500">
          Visual representation of the IP location
        </p>
      </div>
      <div className="border-t border-gray-200">
        <div 
          ref={mapRef} 
          className="w-full h-96"
          style={{ minHeight: '384px' }}
        ></div>
      </div>
    </div>
  );
};

export default MapView;