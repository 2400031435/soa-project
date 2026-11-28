import React from 'react';
import { 
  LayoutDashboard, 
  Map, 
  Trash2, 
  Route, 
  Truck, 
  BarChart3, 
  BellAlert, 
  Radio,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useTelemetry } from '../context/TelemetryContext';

export default function Sidebar() {
  const { activeTab, setActiveTab, bins, alerts } = useTelemetry();

  const overflowCount = bins.filter(b => b.status === 'OVERFLOW' || b.status === 'CRITICAL').length;
  const alertCount = alerts.length;

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, badge: null },
    { id: 'map', label: 'Live GIS City Map', icon: Map, badge: null },
    { id: 'bins', label: 'Smart Bins Telemetry', icon: Trash2, badge: overflowCount > 0 ? `${overflowCount} Urgent` : null, badgeColor: 'bg-rose-500/20 text-rose-400 border-rose-500/30' },
    { id: 'routes', label: 'AI Route Solver', icon: Route, badge: 'AI Auto', badgeColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
    { id: 'fleet', label: 'Fleet & Dispatch', icon: Truck, badge: null },
    { id: 'analytics', label: 'ESG Waste Analytics', icon: BarChart3, badge: null },
    { id: 'alerts', label: 'Incident Desk', icon: Radio, badge: alertCount > 0 ? alertCount : null, badgeColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  ];

  return (
    <aside className="w-64 glass-panel border-r border-gray-800 flex flex-col justify-between hidden md:flex shrink-0">
      
      <div className="p-4 space-y-6">
        
        {/* Navigation Header / Category */}
        <div>
          <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">
            Operational Hub
          </p>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-600/30 to-teal-600/10 text-emerald-300 border border-emerald-500/30 shadow-glow-emerald'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/60 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-emerald-400' : 'text-gray-400 group-hover:text-gray-300'}`} />
                    <span>{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.badge && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${item.badgeColor || 'bg-gray-800 text-gray-300 border-gray-700'}`}>
                        {item.badge}
                      </span>
                    )}
                    <ChevronRight className={`w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-all ${isActive ? 'opacity-100 text-emerald-400' : 'text-gray-500'}`} />
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* AI Quick Route Callout Banner */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-emerald-900/40 via-teal-900/20 to-gray-900 border border-emerald-500/20 relative overflow-hidden">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>AI Dynamic Routing</span>
          </div>
          <p className="text-[11px] text-gray-300 leading-relaxed mb-3">
            Real-time VRP algorithm active. Minimizing diesel emissions & maximizing collection yield.
          </p>
          <button
            onClick={() => setActiveTab('routes')}
            className="w-full py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-all shadow-glow-emerald"
          >
            View Optimized Path
          </button>
        </div>

      </div>

      {/* Footer System info */}
      <div className="p-4 border-t border-gray-800 text-xs text-gray-400">
        <div className="flex items-center justify-between text-[11px]">
          <span>City IoT Mesh v2.4</span>
          <span className="text-emerald-400 font-medium">Online</span>
        </div>
      </div>

    </aside>
  );
}
