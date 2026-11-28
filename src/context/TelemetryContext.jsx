import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_BINS, INITIAL_TRUCKS, INITIAL_ALERTS } from '../data/mockData';
import { solveOptimalRoute } from '../utils/routeOptimizer';

const TelemetryContext = createContext();

export function TelemetryProvider({ children }) {
  const [user, setUser] = useState({
    name: 'Sarah Jenkins',
    email: 'admin@ecopulse.gov',
    role: 'City Administrator',
    roleId: 'admin',
    avatar: '👩‍💼'
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Start logged out so Login screen shows first

  const [bins, setBins] = useState(INITIAL_BINS);
  const [trucks, setTrucks] = useState(INITIAL_TRUCKS);
  const [alerts, setAlerts] = useState(INITIAL_ALERTS);
  const [activeRoute, setActiveRoute] = useState(() => solveOptimalRoute(INITIAL_BINS));
  const [isSimulating, setIsSimulating] = useState(true);
  const [simulationSpeedSec, setSimulationSpeedSec] = useState(5);
  const [lastUpdatedTime, setLastUpdatedTime] = useState(new Date().toLocaleTimeString());
  const [activeTab, setActiveTab] = useState('dashboard');

  const login = (userObj) => {
    setUser(userObj);
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  // Recalculate route whenever bins change
  const triggerRouteOptimization = (customBins = bins) => {
    const route = solveOptimalRoute(customBins);
    setActiveRoute(route);
  };

  // Real-time telemetry simulation interval tick
  useEffect(() => {
    if (!isSimulating || !isAuthenticated) return;

    const timer = setInterval(() => {
      setBins((prevBins) => {
        const nextBins = prevBins.map((bin) => {
          const fillInc = Math.random() * 2;
          let newFill = Math.min(100, Math.round((bin.fillLevel + fillInc) * 10) / 10);
          
          let newStatus = bin.status;
          if (newFill >= 95) newStatus = 'OVERFLOW';
          else if (newFill >= 80) newStatus = 'CRITICAL';
          else if (newFill >= 60) newStatus = 'WARNING';
          else newStatus = 'NORMAL';

          const tempDelta = (Math.random() - 0.48) * 0.4;
          const newTemp = Math.round((bin.temperature + tempDelta) * 10) / 10;

          return {
            ...bin,
            fillLevel: newFill,
            temperature: newTemp,
            status: newStatus,
          };
        });

        triggerRouteOptimization(nextBins);
        return nextBins;
      });

      setLastUpdatedTime(new Date().toLocaleTimeString());
    }, simulationSpeedSec * 1000);

    return () => clearInterval(timer);
  }, [isSimulating, simulationSpeedSec, isAuthenticated]);

  // Action: Empty/Collect specific Bin
  const emptyBin = (binId) => {
    setBins((prev) => {
      const updated = prev.map((b) =>
        b.id === binId
          ? {
              ...b,
              fillLevel: 5,
              status: 'NORMAL',
              tilt: false,
              gasLevel: 8,
              lastEmptied: new Date().toISOString().replace('T', ' ').substring(0, 16),
              predictedFullTime: '24+ hrs',
            }
          : b
      );
      triggerRouteOptimization(updated);
      return updated;
    });

    setAlerts((prev) => prev.filter((a) => a.binId !== binId));
  };

  // Simulator Trigger: Emergency Fire Alert
  const simulateFireAlert = (binId) => {
    const targetBin = bins.find((b) => b.id === binId) || bins[0];
    setBins((prev) =>
      prev.map((b) =>
        b.id === targetBin.id
          ? { ...b, temperature: 68.4, status: 'OVERFLOW', gasLevel: 140 }
          : b
      )
    );

    const newAlert = {
      id: `ALT-${Date.now().toString().slice(-3)}`,
      binId: targetBin.id,
      binName: targetBin.name,
      severity: 'CRITICAL',
      type: 'FIRE & TEMP HAZARD',
      message: `Emergency thermal spike detected (${targetBin.name}): Temp > 68.4°C!`,
      timestamp: 'Just now',
      status: 'UNRESOLVED',
    };

    setAlerts((prev) => [newAlert, ...prev]);
  };

  // Simulator Trigger: Sudden Rapid Fill Event
  const simulateRapidFill = () => {
    setBins((prev) => {
      const updated = prev.map((b) => {
        if (Math.random() > 0.5) {
          const added = Math.floor(Math.random() * 25) + 15;
          const newFill = Math.min(100, b.fillLevel + added);
          let newStatus = b.status;
          if (newFill >= 95) newStatus = 'OVERFLOW';
          else if (newFill >= 80) newStatus = 'CRITICAL';
          return { ...b, fillLevel: newFill, status: newStatus };
        }
        return b;
      });
      triggerRouteOptimization(updated);
      return updated;
    });
  };

  // Simulator Trigger: Tilt Vandalism Event
  const simulateTiltEvent = (binId) => {
    const targetBin = bins.find((b) => b.id === binId) || bins[1];
    setBins((prev) =>
      prev.map((b) => (b.id === targetBin.id ? { ...b, tilt: true, status: 'CRITICAL' } : b))
    );

    const newAlert = {
      id: `ALT-${Date.now().toString().slice(-3)}`,
      binId: targetBin.id,
      binName: targetBin.name,
      severity: 'HIGH',
      type: 'VANDALISM / TILT ALERT',
      message: `Bin accelerometer tipped beyond safety limit angle (32° tilt).`,
      timestamp: 'Just now',
      status: 'UNRESOLVED',
    };

    setAlerts((prev) => [newAlert, ...prev]);
  };

  // Action: Resolve Alert
  const resolveAlert = (alertId) => {
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  return (
    <TelemetryContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        logout,
        bins,
        trucks,
        alerts,
        activeRoute,
        isSimulating,
        setIsSimulating,
        simulationSpeedSec,
        setSimulationSpeedSec,
        lastUpdatedTime,
        activeTab,
        setActiveTab,
        emptyBin,
        simulateFireAlert,
        simulateRapidFill,
        simulateTiltEvent,
        resolveAlert,
        triggerRouteOptimization,
      }}
    >
      {children}
    </TelemetryContext.Provider>
  );
}

export function useTelemetry() {
  const context = useContext(TelemetryContext);
  if (!context) {
    throw new Error('useTelemetry must be used within a TelemetryProvider');
  }
  return context;
}
