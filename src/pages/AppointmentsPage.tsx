import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, MapPin, Clock, Plus, Trash2, Stethoscope, Pencil } from 'lucide-react';
import { formatTo12Hour } from '../utils/time';
import { Appointment } from '../types';

export const AppointmentsPage: React.FC = () => {
  const { appointments, addAppointment, updateAppointment, deleteAppointment } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    doctorName: '',
    reason: '',
    address: '',
    date: '',
    time: ''
  });

  const openAdd = () => {
    setEditingId(null);
    setForm({ doctorName: '', reason: '', address: '', date: '', time: '' });
    setIsModalOpen(true);
  };

  const openEdit = (appt: Appointment) => {
    setEditingId(appt.id);
    setForm({
      doctorName: appt.doctorName,
      reason: appt.reason,
      address: appt.address,
      date: appt.date,
      time: appt.time
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateAppointment(editingId, form);
    } else {
      addAppointment(form);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="p-4 pb-24 relative min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Appointments</h2>
      </div>

      <div className="space-y-4">
        {appointments
          .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .map(appt => (
            <div key={appt.id} className="bg-white p-5 rounded-2xl shadow-sm border border-stone-100 relative group">
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => openEdit(appt)}
                  className="text-gray-300 hover:text-teal-600"
                >
                  <Pencil size={18} />
                </button>
                <button 
                  onClick={() => deleteAppointment(appt.id)}
                  className="text-gray-300 hover:text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="flex items-start gap-4">
                <div className="bg-teal-100 p-3 rounded-xl text-teal-600">
                  <Stethoscope size={24} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-gray-900">{appt.doctorName}</h3>
                  <p className="text-teal-600 font-medium">{appt.reason}</p>
                  
                  <div className="mt-3 space-y-2 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} className="text-gray-400" />
                      <span>{new Date(appt.date).toLocaleDateString()}</span>
                      <span className="text-gray-300">|</span>
                      <Clock size={16} className="text-gray-400" />
                      <span>{formatTo12Hour(appt.time)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={16} className="text-gray-400" />
                      <span>{appt.address}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
        {appointments.length === 0 && (
          <div className="text-center py-10 text-gray-400">
            <p>No upcoming appointments.</p>
          </div>
        )}
      </div>

      <button 
        onClick={openAdd}
        className="fixed bottom-24 right-6 w-14 h-14 bg-teal-600 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-teal-700 hover:scale-105 transition-all z-40"
      >
        <Plus size={32} />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl animate-slide-up">
            <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Appointment' : 'Add Appointment'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Doctor Name</label>
                <input 
                  required
                  value={form.doctorName}
                  onChange={e => setForm({...form, doctorName: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="Dr. Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                <input 
                  required
                  value={form.reason}
                  onChange={e => setForm({...form, reason: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="Checkup"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input 
                  required
                  value={form.address}
                  onChange={e => setForm({...form, address: e.target.value})}
                  className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  placeholder="123 Medical Center"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input 
                    type="date"
                    required
                    value={form.date}
                    onChange={e => setForm({...form, date: e.target.value})}
                    className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                  <input 
                    type="time"
                    required
                    value={form.time}
                    onChange={e => setForm({...form, time: e.target.value})}
                    className="w-full p-3 bg-stone-50 rounded-xl border-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 p-3 bg-stone-100 rounded-xl font-semibold text-gray-700"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 p-3 bg-teal-600 text-white rounded-xl font-semibold shadow-lg shadow-teal-200"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
