import React from 'react';
import { Trash2, ShieldCheck, UserCheck, AlertTriangle, Truck, MapPin, Activity, Sparkles } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, currentRole, setCurrentRole, openLoginModal }) {
  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50 backdrop-blur-lg bg-opacity-95 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Portal Branding with Catchy Name at Side */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('citizen')}>
            <div className="p-2.5 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl shadow-lg shadow-emerald-500/20 text-slate-950 font-bold">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-black text-white tracking-tight flex items-center gap-1.5">
                  <span className="text-emerald-400">EcoClean</span>
                  <span className="text-white">AI</span>
                </h1>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/50">
                  Smart City
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Waste Management Portal
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              onClick={() => setActiveTab('citizen')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2 ${
                activeTab === 'citizen'
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>Citizen Dashboard</span>
            </button>

            {currentRole === 'admin' ? (
              <>
                <button
                  onClick={() => setActiveTab('admin')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2 ${
                    activeTab === 'admin'
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </button>
                <button
                  onClick={() => setActiveTab('complaints')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2 ${
                    activeTab === 'complaints'
                      ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4" />
                  <span>Complaints Desk</span>
                </button>
                <button
                  onClick={() => setActiveTab('vehicles')}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-2 ${
                    activeTab === 'vehicles'
                      ? 'bg-purple-600/20 text-purple-400 border border-purple-500/30 shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Truck className="w-4 h-4" />
                  <span>Fleet & Vehicles</span>
                </button>
              </>
            ) : null}
          </nav>

          {/* Role Switcher & User Action */}
          <div className="flex items-center space-x-3">
            {currentRole === 'admin' ? (
              <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-full border border-slate-700">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-medium text-slate-300">Admin Staff</span>
                <button
                  onClick={() => {
                    setCurrentRole('citizen');
                    setActiveTab('citizen');
                  }}
                  className="ml-2 text-xs text-rose-400 hover:text-rose-300 underline font-semibold"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                onClick={openLoginModal}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-lg shadow-lg shadow-blue-500/20 transition-all border border-blue-400/30 flex items-center space-x-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Login Portal</span>
              </button>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
