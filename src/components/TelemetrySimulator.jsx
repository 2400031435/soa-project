import React from 'react';
import { 
  X, 
  Flame, 
  Zap, 
  RotateCcw, 
  Gauge, 
  AlertTriangle, 
  Play, 
  Pause,
  Sliders
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

export default function TelemetrySimulator({ isOpen, onClose }) {
  const { 
    bins,
    isSimulating, 
    setIsSimulating, 
    simulationSpeedSec, 
    setSimulationSpeedSec,
    simulateFireAlert,
    simulateRapidFill,
    simulateTiltEvent,
    emptyBin,
    triggerRouteOptimization
  } = useTelemetry();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-lg glass-panel p-6 rounded-2xl border border-gray-700 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-sans">
                IoT Telemetry Simulator
              </h2>
              <p className="text-xs text-gray-400">
                Inject custom sensor events to test live dashboard & dynamic routes
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Simulation Controls */}
        <div className="p-4 rounded-xl bg-gray-900/80 border border-gray-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-300">
            <span>Automatic Sensor Tick</span>
            <span className={isSimulating ? 'text-emerald-400' : 'text-amber-400'}>
              {isSimulating ? 'Active Simulation Running' : 'Simulation Paused'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSimulating(!isSimulating)}
              className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                isSimulating
                  ? 'bg-amber-500 hover:bg-amber-400 text-black'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black shadow-glow-emerald'
              }`}
            >
              {isSimulating ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {isSimulating ? 'Pause Auto Tick' : 'Start Auto Tick'}
            </button>

            <div className="flex items-center gap-1 bg-gray-800 px-3 py-1.5 rounded-xl border border-gray-700 text-xs">
              <Gauge className="w-4 h-4 text-teal-400" />
              <select
                value={simulationSpeedSec}
                onChange={(e) => setSimulationSpeedSec(Number(e.target.value))}
                className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
              >
                <option value={2} className="bg-gray-900">2s Fast</option>
                <option value={5} className="bg-gray-900">5s Normal</option>
                <option value={10} className="bg-gray-900">10s Slow</option>
              </select>
            </div>
          </div>
        </div>

        {/* Manual Event Injection Triggers */}
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Simulate Hazardous & Emergency Telemetry
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* Rapid Fill Trigger */}
            <button
              onClick={simulateRapidFill}
              className="p-3 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-left transition-all flex items-center gap-3 group"
            >
              <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                  Surge Waste Fill
                </div>
                <div className="text-[10px] text-gray-400">
                  Simulate peak public surge (+20% fill)
                </div>
              </div>
            </button>

            {/* Thermal Fire Spike Trigger */}
            <button
              onClick={() => simulateFireAlert(bins[0]?.id)}
              className="p-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-left transition-all flex items-center gap-3 group"
            >
              <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
                <Flame className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-rose-300">
                  Bin Fire Hazard
                </div>
                <div className="text-[10px] text-gray-400">
                  Trigger 68°C thermal alarm
                </div>
              </div>
            </button>

            {/* Vandalism / Tilt Event */}
            <button
              onClick={() => simulateTiltEvent(bins[1]?.id)}
              className="p-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-left transition-all flex items-center gap-3 group"
            >
              <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-amber-300">
                  Bin Vandalism / Tilt
                </div>
                <div className="text-[10px] text-gray-400">
                  Trigger 32° tilt accelerometer
                </div>
              </div>
            </button>

            {/* Clear & Reset All Bins */}
            <button
              onClick={() => {
                bins.forEach(b => emptyBin(b.id));
                triggerRouteOptimization();
              }}
              className="p-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/30 text-left transition-all flex items-center gap-3 group"
            >
              <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                <RotateCcw className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white group-hover:text-blue-300">
                  Reset All Bins
                </div>
                <div className="text-[10px] text-gray-400">
                  Empty all bins to 5% capacity
                </div>
              </div>
            </button>

          </div>
        </div>

        {/* Footer */}
        <div className="pt-2 border-t border-gray-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bold transition-all"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
