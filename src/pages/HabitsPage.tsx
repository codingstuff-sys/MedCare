import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Flame, Droplets, Activity } from 'lucide-react';
import { clsx } from 'clsx';

export const HabitsPage: React.FC = () => {
  const { habits, addHabit, toggleHabit, glucoseReadings, addGlucoseReading } = useApp();
  
  const [isAddingHabit, setIsAddingHabit] = useState(false);
  const [newHabitName, setNewHabitName] = useState('');
  
  const [glucoseValue, setGlucoseValue] = useState('');
  const [isAddingGlucose, setIsAddingGlucose] = useState(false);

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newHabitName) {
      addHabit(newHabitName);
      setNewHabitName('');
      setIsAddingHabit(false);
    }
  };

  const handleAddGlucose = (e: React.FormEvent) => {
    e.preventDefault();
    if (glucoseValue) {
      addGlucoseReading({
        value: parseFloat(glucoseValue),
        date: new Date().toISOString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      setGlucoseValue('');
      setIsAddingGlucose(false);
    }
  };

  const getGlucoseStatus = (value: number) => {
    if (value < 70) return { label: 'Low', color: 'text-red-500' };
    if (value > 180) return { label: 'High', color: 'text-orange-500' };
    return { label: 'Normal', color: 'text-green-500' };
  };

  return (
    <div className="p-4 space-y-8 pb-24">
      
      {/* Habits Section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Droplets className="text-teal-500" /> Habits
          </h2>
          <button onClick={() => setIsAddingHabit(true)} className="text-teal-600 font-semibold text-sm">+ Add</button>
        </div>

        <div className="space-y-3">
          {habits.map(habit => (
            <div key={habit.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg">{habit.name}</h3>
                <div className="flex items-center gap-1 text-amber-500 text-sm font-medium">
                  <Flame size={16} fill="currentColor" />
                  <span>{habit.streak} day streak</span>
                </div>
              </div>
              <button
                onClick={() => toggleHabit(habit.id)}
                className={clsx(
                  "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all",
                  habit.completedToday 
                    ? "bg-teal-500 border-teal-500 text-white" 
                    : "border-gray-300 text-gray-300 hover:border-teal-400"
                )}
              >
                {habit.completedToday && <CheckIcon />}
              </button>
            </div>
          ))}
          {habits.length === 0 && <p className="text-gray-400 text-center py-4">No habits yet.</p>}
        </div>

        {isAddingHabit && (
          <form onSubmit={handleAddHabit} className="mt-4 bg-stone-50 p-4 rounded-xl flex gap-2">
            <input
              type="text"
              value={newHabitName}
              onChange={e => setNewHabitName(e.target.value)}
              placeholder="Habit name (e.g. Drink Water)"
              className="flex-1 p-2 bg-white rounded-lg border border-gray-200"
              autoFocus
            />
            <button type="submit" className="bg-teal-500 text-white px-4 rounded-lg font-medium">Add</button>
          </form>
        )}
      </section>

      {/* Diabetes Tracker Section */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Activity className="text-rose-500" /> Diabetes Tracker
          </h2>
          <button onClick={() => setIsAddingGlucose(!isAddingGlucose)} className="text-teal-600 font-semibold text-sm">
            {isAddingGlucose ? 'Cancel' : 'Log Reading'}
          </button>
        </div>

        {isAddingGlucose && (
          <form onSubmit={handleAddGlucose} className="bg-rose-50 p-4 rounded-2xl mb-4 border border-rose-100">
            <label className="block text-sm text-rose-800 mb-2 font-medium">Blood Glucose (mg/dL)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={glucoseValue}
                onChange={e => setGlucoseValue(e.target.value)}
                placeholder="120"
                className="flex-1 p-3 bg-white rounded-xl border-none text-lg"
                autoFocus
              />
              <button type="submit" className="bg-rose-500 text-white px-6 rounded-xl font-bold shadow-md">
                Save
              </button>
            </div>
          </form>
        )}

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="max-h-60 overflow-y-auto">
            {glucoseReadings.length > 0 ? (
              <table className="w-full text-left">
                <thead className="bg-stone-50 text-gray-500 text-xs uppercase sticky top-0">
                  <tr>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Level</th>
                    <th className="p-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {[...glucoseReadings].reverse().map(reading => {
                    const status = getGlucoseStatus(reading.value);
                    return (
                      <tr key={reading.id}>
                        <td className="p-3 text-sm">
                          <div className="font-medium text-gray-900">{new Date(reading.date).toLocaleDateString()}</div>
                          <div className="text-gray-400 text-xs">{reading.time}</div>
                        </td>
                        <td className="p-3 font-bold text-gray-800">{reading.value}</td>
                        <td className={clsx("p-3 text-sm font-medium", status.color)}>
                          {status.label}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <p className="text-center py-8 text-gray-400">No readings recorded.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const CheckIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
