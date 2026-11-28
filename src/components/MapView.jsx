import React, { useState } from 'react';
import { MapPin, Navigation, Compass, AlertCircle, Layers, Eye } from 'lucide-react';

export default function MapView({ bins, selectedBin, onSelectBin, onReportBin }) {
  const [viewMode, setViewMode] = useState('all'); // 'all', 'urgent'

  const filteredBins = viewMode === 'urgent' 
    ? bins.filter(b => b.fillLevel >= 85)
    : bins;

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 md:p-6 shadow-2xl relative overflow-hidden flex flex-col h-[520px]">
      
      {/* Map Header Control Overlay */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 z-10 bg-slate-950/80 p-3 rounded-2xl border border-slate-800 backdrop-blur-md">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
            <Compass className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white tracking-wide">Live Telemetry GIS Map</h4>
            <p className="text-xs text-slate-400">Smart City Sensor Grid • Real-time Bin Markers</p>
          </div>
        </div>

        {/* Filter Toggle Buttons */}
        <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setViewMode('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'all'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Bins ({bins.length})
          </button>
          <button
            onClick={() => setViewMode('urgent')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 ${
              viewMode === 'urgent'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-rose-400'
            }`}
          >
            <AlertCircle className="w-3 h-3" />
            <span>Urgent Only ({bins.filter(b => b.fillLevel >= 85).length})</span>
          </button>
        </div>
      </div>

      {/* Interactive Map Visual Grid (Mock GIS Canvas) */}
      <div className="relative flex-1 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-slate-800/80 overflow-hidden shadow-inner flex items-center justify-center">
        
        {/* Decorative Grid Lines */}
        <div 
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#10b981 1px, transparent 1px), radial-gradient(#3b82f6 1px, transparent 1px)`,
            backgroundSize: `32px 32px`,
            backgroundPosition: `0 0, 16px 16px`
          }}
        />

        {/* Decorative Roads / Map Paths */}
        <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
          <path d="M 50 100 Q 200 150 400 80 T 700 250 T 900 400" stroke="#3b82f6" strokeWidth="4" fill="none" strokeDasharray="6,6" />
          <path d="M 100 450 C 300 200 500 500 800 150" stroke="#10b981" strokeWidth="3" fill="none" />
          <path d="M 300 50 L 300 480" stroke="#64748b" strokeWidth="2" strokeDasharray="4,4" fill="none" />
          <circle cx="400" cy="80" r="12" fill="#3b82f6" fillOpacity="0.2" />
        </svg>

        {/* Legend */}
        <div className="absolute bottom-3 left-3 bg-slate-950/90 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 space-y-1 z-10 backdrop-blur-sm shadow-lg">
          <div className="font-semibold text-slate-400 uppercase tracking-wider text-[10px] mb-1">Map Legend</div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
            <span>Normal (&lt; 70%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
            <span>Warning (70% - 84%)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping inline-block"></span>
            <span>Urgent Overflow (&ge; 85%)</span>
          </div>
        </div>

        {/* Render Interactive Bin Pins on Map */}
        {filteredBins.map((bin, index) => {
          // Compute pseudo lat/lng percentage placement on canvas based on ID
          const posX = bin.lng ? ((bin.lng - 78.4) * 500 + 40) % 80 + 10 : (20 + (index * 22) % 75);
          const posY = bin.lat ? ((17.5 - bin.lat) * 500 + 30) % 70 + 15 : (25 + (index * 18) % 65);

          const isSelected = selectedBin?.id === bin.id;
          let pinBg = 'bg-emerald-500 shadow-emerald-500/50';
          let ringColor = 'ring-emerald-400';

          if (bin.fillLevel >= 85) {
            pinBg = 'bg-rose-500 shadow-rose-500/50 animate-bounce';
            ringColor = 'ring-rose-400';
          } else if (bin.fillLevel >= 70) {
            pinBg = 'bg-amber-500 shadow-amber-500/50';
            ringColor = 'ring-amber-400';
          }

          return (
            <div
              key={bin.id}
              onClick={() => onSelectBin(bin)}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 transition-all duration-300 cursor-pointer group z-20"
              style={{ left: `${posX}%`, top: `${posY}%` }}
            >
              {/* Pulsing Aura if selected or urgent */}
              {(isSelected || bin.fillLevel >= 85) && (
                <div className={`absolute -inset-2 rounded-full ${pinBg} opacity-40 animate-ping pointer-events-none`} />
              )}

              {/* Marker Pin */}
              <div
                className={`relative flex items-center justify-center p-2 rounded-full ${pinBg} text-slate-950 font-black text-xs shadow-lg transition-transform group-hover:scale-125 ${
                  isSelected ? `ring-4 ${ringColor} scale-125` : ''
                }`}
              >
                <MapPin className="w-5 h-5 text-slate-950 fill-slate-950" />
                <span className="absolute -top-6 bg-slate-950 text-white text-[10px] font-bold px-1.5 py-0.5 rounded border border-slate-700 shadow whitespace-nowrap">
                  #{bin.id} ({bin.fillLevel}%)
                </span>
              </div>

              {/* Tooltip Popup on Hover/Select */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-8 hidden group-hover:block w-48 bg-slate-950 border border-slate-800 rounded-xl p-3 shadow-2xl z-30 pointer-events-auto">
                <div className="font-bold text-white text-xs">{bin.name || `Bin #${bin.id}`}</div>
                <div className="text-[11px] text-slate-400 truncate">{bin.location}</div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Fill Level:</span>
                  <span className={`font-bold ${bin.fillLevel >= 85 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {bin.fillLevel}%
                  </span>
                </div>
                {onReportBin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onReportBin(bin);
                    }}
                    className="mt-2 w-full py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[10px] font-bold"
                  >
                    Report Issue
                  </button>
                )}
              </div>
            </div>
          );
        })}

      </div>

    </div>
  );
}
