import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Complaints from './pages/Complaints';
import VehicleManagement from './pages/VehicleManagement';
import LoginPage from './pages/LoginPage';
import { 
  BINS_DATA, 
  COMPLAINTS_DATA, 
  VEHICLES_DATA,
  fetchBins,
  fetchComplaints,
  fetchVehicles 
} from './services/api';
import { ShieldCheck, Lock, User, CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('citizen'); // 'citizen', 'admin', 'complaints', 'vehicles', 'login'
  const [currentRole, setCurrentRole] = useState('citizen'); // 'citizen', 'admin'
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [userName, setUserName] = useState('Citizen');

  // Core Data States initialized with static sample data
  const [bins, setBins] = useState(BINS_DATA);
  const [complaints, setComplaints] = useState(COMPLAINTS_DATA);
  const [vehicles, setVehicles] = useState(VEHICLES_DATA);

  // Async load mock API data on mount (Ready for Spring Boot connection)
  useEffect(() => {
    async function loadData() {
      try {
        const binList = await fetchBins();
        const compList = await fetchComplaints();
        const vehList = await fetchVehicles();
        if (binList && binList.length > 0) setBins(binList);
        if (compList && compList.length > 0) setComplaints(compList);
        if (vehList && vehList.length > 0) setVehicles(vehList);
      } catch (err) {
        console.log('Using static sample telemetry data.');
      }
    }
    loadData();
  }, []);

  // Citizen Complaint Submission Handler
  const handleAddComplaint = (newComplaint) => {
    const formatted = {
      id: Math.floor(Math.random() * 9000) + 1000,
      ...newComplaint
    };
    setComplaints(prev => [formatted, ...prev]);
  };

  // Admin Bin Handlers
  const handleAddBin = (newBin) => {
    setBins(prev => [newBin, ...prev]);
  };

  const handleUpdateBin = (updatedBin) => {
    setBins(prev => prev.map(b => b.id === updatedBin.id ? updatedBin : b));
  };

  const handleDeleteBin = (binId) => {
    setBins(prev => prev.filter(b => b.id !== binId));
  };

  const handleSimulateBinFill = (binId) => {
    setBins(prev => prev.map(b => {
      if (b.id === binId) {
        const nextFill = Math.min(100, b.fillLevel + 15);
        return {
          ...b,
          fillLevel: nextFill,
          lastUpdated: 'Just now (Simulated)'
        };
      }
      return b;
    }));
  };

  // Complaint Management Handlers
  const handleUpdateComplaintStatus = (complaintId, newStatus) => {
    setComplaints(prev => prev.map(c => c.id === complaintId ? { ...c, status: newStatus } : c));
  };

  const handleDeleteComplaint = (complaintId) => {
    setComplaints(prev => prev.filter(c => c.id !== complaintId));
  };

  // Fleet Vehicle Management Handlers
  const handleAddVehicle = (newVehicle) => {
    setVehicles(prev => [...prev, newVehicle]);
  };

  const handleUpdateVehicleStatus = (vehicleId, newStatus) => {
    setVehicles(prev => prev.map(v => v.id === vehicleId ? { ...v, status: newStatus } : v));
  };

  // Role Login Success Handler from LoginPage
  const handleLoginSuccess = (role, user) => {
    setCurrentRole(role);
    setUserName(user);
    if (role === 'admin') {
      setActiveTab('admin');
    } else {
      setActiveTab('citizen');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-emerald-500 selection:text-slate-950 flex flex-col">
      
      {/* Global Telemetry Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        openLoginModal={() => setActiveTab('login')}
      />

      {/* Main Dynamic View Switching */}
      <main className="flex-1">
        {activeTab === 'login' && (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onContinueAsGuest={() => {
              setCurrentRole('citizen');
              setActiveTab('citizen');
            }}
          />
        )}

        {activeTab === 'citizen' && (
          <CitizenDashboard
            bins={bins}
            complaints={complaints}
            onSubmitComplaint={handleAddComplaint}
          />
        )}

        {activeTab === 'admin' && currentRole === 'admin' && (
          <AdminDashboard
            bins={bins}
            vehicles={vehicles}
            onAddBin={handleAddBin}
            onUpdateBin={handleUpdateBin}
            onDeleteBin={handleDeleteBin}
            onSimulateBin={handleSimulateBinFill}
          />
        )}

        {activeTab === 'complaints' && currentRole === 'admin' && (
          <Complaints
            complaints={complaints}
            onUpdateStatus={handleUpdateComplaintStatus}
            onDeleteComplaint={handleDeleteComplaint}
          />
        )}

        {activeTab === 'vehicles' && currentRole === 'admin' && (
          <VehicleManagement
            vehicles={vehicles}
            onAddVehicle={handleAddVehicle}
            onUpdateVehicleStatus={handleUpdateVehicleStatus}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Smart City Waste Management Telemetry Portal • Municipal Project #37</span>
          <span className="text-emerald-400 font-semibold">Spring Boot + React Architecture</span>
        </div>
      </footer>

    </div>
  );
}
