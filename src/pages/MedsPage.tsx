import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Plus, Check, Trash2, Clock, Volume2, Pencil } from 'lucide-react';
import { clsx } from 'clsx';
import { formatTo12Hour } from '../utils/time';
import { Medication } from '../types';

export const MedsPage: React.FC = () => {
  const { medications, addMedication, updateMedication, toggleMedicationTaken, deleteMedication } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [name, setName] = useState('');
  const [time, setTime] = useState('08:00');
  const [color, setColor] = useState('bg-blue-400');
  const [shape, setShape] = useState<'round' | 'oval' | 'capsule' | 'square'>('round');

  const colors = ['bg-rose-400', 'bg-sky-400', 'bg-emerald-400', 'bg-amber-300', 'bg-violet-300', 'bg-pink-300', 'bg-orange-300', 'bg-white border-2 border-gray-300'];
  const shapes = ['round', 'capsule', 'square', 'oval'];

  const openAdd = () => {
    setEditingId(null);
    setName('');
    setTime('08:00');
    setColor('bg-blue-400');
    setShape('round');
    setIsModalOpen(true);
  };

  const openEdit = (med: Medication) => {
    setEditingId(med.id);
    setName(med.name);
    setTime(med.time);
    setColor(med.color);
    setShape(med.shape);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    
    if (editingId) {
      updateMedication(editingId, {
        name,
        time,
        color,
        shape: shape as any,
      });
    } else {
      addMedication({
        name,
        time,
        color,
        shape: shape as any,
      });
    }
    setIsModalOpen(false);
  };

  const playVoice = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="p-4 pb-24 relative min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">My Medications</h2>
        <button 
          onClick={() => playVoice(`You have ${medications.filter(m => !m.takenToday).length} medications left to take today.`)}
          className="p-2 bg-teal-100 text-teal-600 rounded-full"
        >
          <Volume2 size={24} />
        </button>
      </div>

      <div className="space-y-4">
        {medications.sort((a, b) => a.time.localeCompare(b.time)).map((med) => (
          <div 
            key={med.id} 
            className={clsx(
              "p-4 rounded-2xl shadow-sm border transition-all flex items-center justify-between",
              med.takenToday ? "bg-teal-50 border-teal-200 opacity-75" : "bg-white border-gray-100"
            )}
          >
            <div className="flex items-center gap-4 flex-1">
              {/* Shape & Color Preview */}
              <div className={clsx(
                "w-12 h-12 flex items-center justify-center shadow-inner flex-shrink-0",
                med.color,
                med.shape === 'round' && "rounded-full",
                med.shape === 'square' && "rounded-lg",
                med.shape === 'capsule' && "rounded-full w-14",
                med.shape === 'oval' && "rounded-[40%]"
              )}>
                {/* Visual representation */}
              </div>
              
              <div onClick={() => openEdit(med)} className="cursor-pointer flex-1">
                <h3 className={clsx("font-bold text-lg", med.takenToday && "line-through text-gray-400")}>{med.name}</h3>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Clock size={14} />
                  <span>{formatTo12Hour(med.time)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => toggleMedicationTaken(med.id)}
                className={clsx(
                  "p-3 rounded-full transition-colors",
                  med.takenToday 
                    ? "bg-teal-500 text-white" 
                    : "bg-gray-100 text-gray-400 hover:bg-teal-100 hover:text-teal-600"
                )}
              >
                <Check size={24} strokeWidth={3} />
              </button>
              <button 
                onClick={() => openEdit(med)}
                className="p-2 text-gray-300 hover:text-teal-500"
              >
                <Pencil size={18} />
              </button>
              <button 
                onClick={() => deleteMedication(med.id)}
                className="p-2 text-gray-300 hover:text-red-500"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}

        {medications.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p>No medications added yet.</p>
            <p className="text-sm">Tap + to add one.</p>
          </div>
        )}
      </div>

      {/* Floating Add Button */}
      <button 
        onClick={openAdd}
        className="fixed bottom-24 right-6 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-teal-700 hover:scale-105 transition-all z-40"
      >
        <Plus size={32} />
      </button>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl animate-slide-up">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Medication' : 'Add Medication'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Medication Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500 text-lg"
                  placeholder="e.g. Aspirin"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time (Repeats Daily)</label>
                <div className="flex items-center gap-2">
                  <input 
                    type="time" 
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="flex-1 p-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-teal-500 text-lg"
                    required
                  />
                  <span className="text-xs text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">Daily</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {colors.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={clsx(
                        "w-10 h-10 rounded-full transition-transform",
                        c,
                        color === c ? "ring-4 ring-offset-2 ring-teal-500 scale-110" : ""
                      )}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shape</label>
                <div className="flex gap-4">
                  {shapes.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setShape(s as any)}
                      className={clsx(
                        "p-2 rounded-lg border-2 transition-all",
                        shape === s ? "border-teal-500 bg-teal-50" : "border-gray-200"
                      )}
                    >
                      <div className={clsx(
                        "w-8 h-8 bg-gray-300",
                        s === 'round' && "rounded-full",
                        s === 'square' && "rounded-md",
                        s === 'capsule' && "rounded-full w-10",
                        s === 'oval' && "rounded-[40%]"
                      )} />
                      <span className="text-xs text-gray-500 mt-1 capitalize block text-center">{s}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 p-3 bg-gray-100 rounded-xl font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 p-3 bg-teal-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-200"
                >
                  {editingId ? 'Save Changes' : 'Add Med'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
