import React from 'react';
import { useApp } from '../context/AppContext';
import { Pill, Activity, Calendar, AlertCircle, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatTo12Hour } from '../utils/time';

export const HomePage: React.FC = () => {
  const { medications, habits, appointments } = useApp();

  const pendingMeds = medications.filter(m => !m.takenToday).length;
  const pendingHabits = habits.filter(h => !h.completedToday).length;
  const highestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
  
  // Find appointments for today and tomorrow
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const upcomingAppointments = appointments
    .filter(a => {
      const apptDate = new Date(a.date);
      apptDate.setHours(0, 0, 0, 0);
      return apptDate.getTime() === today.getTime() || apptDate.getTime() === tomorrow.getTime();
    })
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA.getTime() - dateB.getTime();
    });

  return (
    <div className="p-4 space-y-6 pb-24">
      <div className="bg-teal-50 rounded-2xl p-6 shadow-sm border border-teal-100">
        <h2 className="text-2xl font-bold text-teal-800 mb-2">Good Morning!</h2>
        <p className="text-teal-600 text-lg">You're doing great today.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center justify-center text-center">
          <div className="bg-teal-100 p-3 rounded-full mb-2">
            <Pill className="text-teal-600" size={24} />
          </div>
          <span className="text-3xl font-bold text-gray-800">{pendingMeds}</span>
          <span className="text-sm text-gray-500">Meds Left</span>
        </div>
        
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full text-xs font-bold">
            <Flame size={12} fill="currentColor" />
            <span>{highestStreak}</span>
          </div>
          <div className="bg-rose-100 p-3 rounded-full mb-2">
            <Activity className="text-rose-600" size={24} />
          </div>
          <span className="text-3xl font-bold text-gray-800">{pendingHabits}</span>
          <span className="text-sm text-gray-500">Habits Left</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50">
          <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
            <Calendar size={20} className="text-teal-600" /> 
            Up Next (Today & Tomorrow)
          </h3>
          <Link to="/appointments" className="text-teal-600 text-sm font-medium">View All</Link>
        </div>
        <div className="p-4 space-y-4">
          {upcomingAppointments.length > 0 ? (
            upcomingAppointments.map(appt => (
              <div key={appt.id} className="border-b border-gray-50 last:border-0 pb-4 last:pb-0">
                <p className="font-semibold text-lg text-gray-800">{appt.doctorName}</p>
                <p className="text-gray-500">{appt.reason}</p>
                <div className="mt-2 flex items-center gap-2 text-sm text-teal-700 bg-teal-50 w-fit px-2 py-1 rounded-lg">
                  <Calendar size={14} />
                  {new Date(appt.date).toLocaleDateString()} at {formatTo12Hour(appt.time)}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-4 text-gray-400">
              <p>No appointments today or tomorrow</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-stone-100 rounded-2xl p-4 border border-stone-200">
        <h3 className="font-bold text-stone-700 mb-2 flex items-center gap-2">
          <AlertCircle size={20} />
          Daily Tip
        </h3>
        <p className="text-stone-600">
          Don't forget to drink water! Staying hydrated helps your medication work better.
        </p>
      </div>
    </div>
  );
};
