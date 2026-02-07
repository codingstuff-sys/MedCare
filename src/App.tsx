import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Pill, Calendar, Settings, Activity, Phone, X, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useApp } from './context/AppContext';

import { HomePage } from './pages/HomePage';
import { MedsPage } from './pages/MedsPage';
import { HabitsPage } from './pages/HabitsPage';
import { AppointmentsPage } from './pages/AppointmentsPage';
import { SettingsPage } from './pages/SettingsPage';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

const Navigation = () => {
  const location = useLocation();
  
  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Pill, label: 'Meds', path: '/meds' },
    { icon: Activity, label: 'Habits', path: '/habits' },
    { icon: Calendar, label: 'Visits', path: '/appointments' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 flex justify-around items-center z-40 safe-area-pb">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link 
            key={item.path} 
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center p-2 rounded-xl transition-all min-w-[60px]",
              isActive ? "text-teal-600 bg-teal-50" : "text-gray-500 hover:text-teal-400"
            )}
          >
            <item.icon size={24} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-xs font-medium mt-1">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

function App() {
  const { fontSize, contacts, sosCallMethod } = useApp();
  const [isEmergencyOpen, setIsEmergencyOpen] = useState(false);
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    let interval: any;
    if (isEmergencyOpen && countdown > 0) {
      interval = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (isEmergencyOpen && countdown === 0) {
      // Auto call logic
      if (contacts.length > 0) {
        window.location.href = `${sosCallMethod === 'facetime' ? 'facetime' : 'tel'}:${contacts[0].phone}`;
      }
    }
    return () => clearInterval(interval);
  }, [isEmergencyOpen, countdown, contacts, sosCallMethod]);

  const handleOpenEmergency = () => {
    setCountdown(10);
    setIsEmergencyOpen(true);
  };

  return (
    <Router>
      <div 
        className="min-h-screen bg-stone-50 pb-24 font-sans transition-all duration-200"
        style={{ fontSize: `${fontSize}%` }}
      >
        <header className="bg-teal-700 text-white p-4 shadow-lg flex justify-between items-center sticky top-0 z-30">
          <h1 className="text-xl font-bold tracking-tight">HealthMate</h1>
          <button 
            onClick={handleOpenEmergency}
            className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-sm animate-pulse"
          >
            <Phone size={18} fill="currentColor" /> 
            <span>SOS</span>
          </button>
        </header>

        <main className="container mx-auto max-w-md">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/meds" element={<MedsPage />} />
            <Route path="/habits" element={<HabitsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>

        <Navigation />

        {/* Emergency Modal */}
        {isEmergencyOpen && (
          <div className="fixed inset-0 bg-red-600 z-50 flex flex-col items-center justify-center p-6 text-white animate-fade-in">
            <button 
              onClick={() => setIsEmergencyOpen(false)}
              className="absolute top-6 right-6 p-2 bg-white/20 rounded-full hover:bg-white/30"
            >
              <X size={32} />
            </button>

            <div className="mb-8 p-6 bg-white/10 rounded-full animate-bounce">
              <AlertTriangle size={64} />
            </div>

            <h2 className="text-4xl font-black mb-2 text-center">EMERGENCY</h2>
            <p className="text-xl mb-8 text-center opacity-90">Calling contacts in {countdown} seconds...</p>

            <div className="w-full max-w-sm space-y-4">
              {contacts.map(contact => (
                <a 
                  key={contact.id}
                  href={`${sosCallMethod === 'facetime' ? 'facetime' : 'tel'}:${contact.phone}`}
                  className="block w-full bg-white text-red-600 p-6 rounded-2xl text-center shadow-lg hover:scale-105 transition-transform"
                >
                  <div className="text-2xl font-bold">Call {contact.name}</div>
                  <div className="text-lg opacity-75">{contact.relation}</div>
                  <div className="text-sm mt-1 opacity-50 uppercase tracking-wider font-bold">via {sosCallMethod}</div>
                </a>
              ))}
              
              <a 
                href="tel:911"
                className="block w-full bg-red-800 text-white p-6 rounded-2xl text-center shadow-lg border-2 border-white/20 hover:bg-red-900"
              >
                <div className="text-2xl font-bold">Call 911</div>
              </a>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

export default App;
