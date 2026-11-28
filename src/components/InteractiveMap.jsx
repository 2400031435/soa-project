import React, { useEffect, useRef } from 'react';
import { useTelemetry } from '../context/TelemetryContext';

export default function InteractiveMap({ selectedBinId, onSelectBin }) {
  const mapRef = useRef(null);
  const leafletInstance = useRef(null);
  const markersRef = useRef({});
  const polylineRef = useRef(null);

  const { bins, trucks, activeRoute, emptyBin, simulateFireAlert } = useTelemetry();

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapRef.current || leafletInstance.current) return;

    if (window.L) {
      const L = window.L;
      // Default view center on City Center
      const map = L.map(mapRef.current, {
        center: [37.7830, -122.4080],
        zoom: 14,
        zoomControl: false,
      });

      // Add Dark Matter Tile Layer (CartoDB Dark Matter)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      // Add Zoom Control at bottom right
      L.control.zoom({ position: 'bottomright' }).addTo(map);

      leafletInstance.current = map;
    }
  }, []);

  // Render Smart Bin Markers & Optimized Route Lines
  useEffect(() => {
    const map = leafletInstance.current;
    if (!map || !window.L) return;
    const L = window.L;

    // Clear existing markers
    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    if (polylineRef.current) {
      polylineRef.current.remove();
    }

    // Helper: Marker Color by Bin Status
    const getStatusColor = (status, fillLevel) => {
      if (status === 'OVERFLOW' || fillLevel >= 95) return '#ef4444'; // Rose
      if (status === 'CRITICAL' || fillLevel >= 80) return '#f59e0b'; // Amber
      if (fillLevel >= 60) return '#3b82f6'; // Blue
      return '#10b981'; // Emerald
    };

    // Render Smart Bin Markers
    bins.forEach((bin) => {
      const color = getStatusColor(bin.status, bin.fillLevel);
      const isUrgent = bin.status === 'OVERFLOW' || bin.status === 'CRITICAL';

      const customIcon = L.divIcon({
        className: 'custom-bin-pin',
        html: `
          <div style="
            position: relative;
            width: 32px;
            height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(17, 24, 39, 0.9);
            border: 2px solid ${color};
            border-radius: 50%;
            box-shadow: 0 0 12px ${color};
            color: white;
            font-weight: 800;
            font-size: 11px;
            font-family: sans-serif;
            cursor: pointer;
            transition: transform 0.2s;
          " class="${isUrgent ? 'pulse-rose' : ''}">
            <span>${bin.fillLevel}%</span>
            ${bin.tilt ? '<div style="position:absolute; top:-4px; right:-4px; width:10px; height:10px; background:#ef4444; border-radius:50%; border:1px solid white;"></div>' : ''}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([bin.lat, bin.lng], { icon: customIcon }).addTo(map);

      // Bind Popup Content
      const popupHtml = `
        <div style="min-width: 210px; font-family: 'Inter', sans-serif;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <strong style="color: #f3f4f6; font-size: 13px;">${bin.id} - ${bin.name}</strong>
          </div>
          <div style="font-size: 11px; color: #9ca3af; margin-bottom: 8px;">
            Zone: <span style="color:#e5e7eb;">${bin.zone}</span> | Type: <span style="color:#34d399;">${bin.wasteType}</span>
          </div>
          
          <div style="background: rgba(255,255,255,0.05); padding: 8px; border-radius: 6px; margin-bottom: 8px;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px;">
              <span style="color: #9ca3af;">Fill Capacity</span>
              <strong style="color: ${color};">${bin.fillLevel}%</strong>
            </div>
            <div style="width: 100%; height: 6px; background: #374151; border-radius: 999px; overflow: hidden;">
              <div style="width: ${bin.fillLevel}%; height: 100%; background: ${color}; border-radius: 999px;"></div>
            </div>
          </div>

          <div style="display: flex; gap: 8px; font-size: 10px; color: #9ca3af; margin-bottom: 10px;">
            <div>Temp: <strong style="color:#fff;">${bin.temperature}°C</strong></div>
            <div>Battery: <strong style="color:#fff;">${bin.battery}%</strong></div>
            <div>Tilt: <strong style="color:${bin.tilt ? '#ef4444' : '#10b981'};">${bin.tilt ? 'TILTED' : 'OK'}</strong></div>
          </div>

          <button id="btn-empty-${bin.id}" style="
            width: 100%;
            padding: 6px;
            background: #10b981;
            color: #000;
            font-weight: 700;
            font-size: 11px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
          ">
            Dispatch Pickup (Empty Bin)
          </button>
        </div>
      `;

      marker.bindPopup(popupHtml);

      // Attach click event for action inside popup
      marker.on('popupopen', () => {
        const btn = document.getElementById(`btn-empty-${bin.id}`);
        if (btn) {
          btn.onclick = () => {
            emptyBin(bin.id);
            marker.closePopup();
          };
        }
        if (onSelectBin) onSelectBin(bin.id);
      });

      markersRef.current[bin.id] = marker;
    });

    // Render Active Truck Fleet Markers
    trucks.forEach((trk) => {
      const truckIcon = L.divIcon({
        className: 'custom-truck-pin',
        html: `
          <div style="
            width: 36px;
            height: 36px;
            background: #3b82f6;
            border: 2px solid #ffffff;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 14px rgba(59, 130, 246, 0.8);
            color: white;
            font-size: 16px;
          ">
            🚛
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const trkMarker = L.marker([trk.currentLat, trk.currentLng], { icon: truckIcon }).addTo(map);
      trkMarker.bindPopup(`
        <div style="font-size: 12px; color: #fff;">
          <strong>${trk.id}: ${trk.name}</strong><br/>
          Driver: ${trk.driver}<br/>
          Status: <span style="color:#60a5fa;">${trk.status}</span><br/>
          Load: <strong>${trk.capacityUsed}%</strong> capacity
        </div>
      `);
      markersRef.current[`truck-${trk.id}`] = trkMarker;
    });

    // Draw Polyline for AI Optimized Route Path
    if (activeRoute && activeRoute.waypoints && activeRoute.waypoints.length > 1) {
      const routeLatLnts = activeRoute.waypoints.map((w) => [w.lat, w.lng]);
      polylineRef.current = L.polyline(routeLatLnts, {
        color: '#10b981',
        weight: 4,
        opacity: 0.85,
        dashArray: '8, 8',
      }).addTo(map);
    }
  }, [bins, trucks, activeRoute]);

  // Center on selected bin if requested
  useEffect(() => {
    if (selectedBinId && markersRef.current[selectedBinId] && leafletInstance.current) {
      const marker = markersRef.current[selectedBinId];
      leafletInstance.current.setView(marker.getLatLng(), 16, { animate: true });
      marker.openPopup();
    }
  }, [selectedBinId]);

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden glass-panel border border-gray-800">
      
      {/* Map DOM Container */}
      <div ref={mapRef} className="w-full h-full z-10" />

      {/* Map Legend Overlay */}
      <div className="absolute top-4 right-4 z-[400] glass-card p-3 rounded-xl text-xs space-y-2 border border-gray-800 pointer-events-auto">
        <div className="font-bold text-gray-200 text-[11px] uppercase tracking-wider mb-1">
          Telemetry Status
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-glow-emerald"></span>
          <span className="text-gray-300">Normal (&lt;60%)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
          <span className="text-gray-300">Warning (60-80%)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-glow-amber"></span>
          <span className="text-gray-300">Critical (80-95%)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 pulse-rose"></span>
          <span className="text-gray-300">Overflow (&gt;95%)</span>
        </div>
        <div className="flex items-center gap-2 pt-1 border-t border-gray-800">
          <span className="w-4 h-0.5 bg-emerald-400"></span>
          <span className="text-emerald-400 font-medium">AI Route Path</span>
        </div>
      </div>

    </div>
  );
}
