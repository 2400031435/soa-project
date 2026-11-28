import React from 'react';
import { MapPin, AlertTriangle, Edit3, Trash2, RefreshCw, Zap, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function BinCard({ bin, role, onReport, onEdit, onDelete, onSimulate, isSelected, onSelect }) {
  // Determine fill color & status badge
  let fillBg = 'bg-emerald-500';
  let badgeStyle = 'bg-emerald-950/80 text-emerald-400 border-emerald-800';
  let statusText = 'Normal';

  if (bin.fillLevel >= 85) {
    fillBg = 'bg-rose-500 animate-pulse';
    badgeStyle = 'bg-rose-950/90 text-rose-400 border-rose-800';
    statusText = 'Urgent Overflow';
  } else if (bin.fillLevel >= 70) {
    fillBg = 'bg-amber-500';
    badgeStyle = 'bg-amber-950/90 text-amber-400 border-amber-800';
    statusText = 'High Fill Warning';
  }

  return (
    <div
      onClick={onSelect}
      className={`relative group bg-slate-900/90 border rounded-2xl p-5 shadow-xl transition-all duration-300 hover:shadow-2xl hover:scale-[1.01] cursor-pointer ${
        isSelected
          ? 'border-emerald-500 ring-2 ring-emerald-500/30 bg-slate-850'
          : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      {/* Top Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <h3 className="text-xl font-bold text-white tracking-wide">{bin.name || `Bin #${bin.id}`}</h3>
            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${badgeStyle}`}>
              {statusText}
            </span>
          </div>
          <div className="flex items-center text-slate-400 text-sm mt-1.5 space-x-1">
            <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{bin.location}</span>
          </div>
        </div>

        {/* Waste Type pill */}
        <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
          {bin.type || 'General'}
        </span>
      </div>

      {/* Fill Level Meter */}
      <div className="mt-5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-semibold uppercase text-slate-400 tracking-wider">
            Fill Percentage
          </span>
          <span className="text-lg font-extrabold text-white">
            {bin.fillLevel}% <span className="text-xs font-normal text-slate-400">full</span>
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
          <div
            className={`h-full rounded-full transition-all duration-700 ${fillBg}`}
            style={{ width: `${Math.min(bin.fillLevel, 100)}%` }}
          />
        </div>
      </div>

      {/* Stats Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <div>
          <span>Last Updated: </span>
          <span className="text-slate-200 font-medium">{bin.lastUpdated || 'Just now'}</span>
        </div>
        <div>
          <span>Capacity: </span>
          <span className="text-slate-200 font-medium">{bin.capacity || '1000 L'}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex items-center gap-2">
        {role === 'citizen' ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onReport(bin);
            }}
            className="w-full py-2 px-3 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-rose-950/30 flex items-center justify-center space-x-1.5"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Report Overflow</span>
          </button>
        ) : (
          <>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSimulate(bin.id);
              }}
              className="flex-1 py-1.5 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium border border-slate-700 flex items-center justify-center space-x-1"
              title="Simulate Telemetry Fill (+15%)"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Simulate</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(bin);
              }}
              className="py-1.5 px-2.5 bg-blue-950/60 hover:bg-blue-900/80 text-blue-400 rounded-lg text-xs font-medium border border-blue-800/60 flex items-center justify-center space-x-1"
              title="Edit Bin Details"
            >
              <Edit3 className="w-3 h-3" />
              <span>Edit</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(bin.id);
              }}
              className="py-1.5 px-2.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-400 rounded-lg text-xs font-medium border border-rose-800/60 flex items-center justify-center space-x-1"
              title="Delete Bin"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
