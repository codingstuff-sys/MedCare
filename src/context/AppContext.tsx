import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Medication, Habit, Appointment, Contact, GlucoseReading } from '../types';

interface AppContextType {
  medications: Medication[];
  habits: Habit[];
  appointments: Appointment[];
  contacts: Contact[];
  glucoseReadings: GlucoseReading[];
  fontSize: number;
  sosCallMethod: 'phone' | 'facetime';
  
  addMedication: (med: Omit<Medication, 'id' | 'takenToday'>) => void;
  updateMedication: (id: string, med: Partial<Omit<Medication, 'id'>>) => void;
  toggleMedicationTaken: (id: string) => void;
  deleteMedication: (id: string) => void;

  addHabit: (name: string) => void;
  toggleHabit: (id: string) => void;
  
  addAppointment: (appt: Omit<Appointment, 'id'>) => void;
  updateAppointment: (id: string, appt: Partial<Omit<Appointment, 'id'>>) => void;
  deleteAppointment: (id: string) => void;

  addGlucoseReading: (reading: Omit<GlucoseReading, 'id'>) => void;

  addContact: (contact: Omit<Contact, 'id'>) => void;
  deleteContact: (id: string) => void;
  reorderContacts: (newOrder: Contact[]) => void;

  setFontSize: (size: number) => void;
  setSosCallMethod: (method: 'phone' | 'facetime') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Load initial state from localStorage or defaults
  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('medications');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Aspirin', time: '08:00', color: 'bg-red-400', shape: 'round', takenToday: false },
      { id: '2', name: 'Vitamin D', time: '09:00', color: 'bg-yellow-400', shape: 'capsule', takenToday: true },
    ];
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Drink Water', streak: 5, completedToday: false },
      { id: '2', name: 'Morning Walk', streak: 12, completedToday: true },
    ];
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('appointments');
    return saved ? JSON.parse(saved) : [
      { id: '1', doctorName: 'Dr. Smith', reason: 'Checkup', address: '123 Health St', date: '2024-10-25', time: '10:00' },
    ];
  });

  const [contacts, setContacts] = useState<Contact[]>(() => {
    const saved = localStorage.getItem('contacts');
    return saved ? JSON.parse(saved) : [
      { id: '1', name: 'Jane Doe', phone: '555-0123', relation: 'Daughter' },
    ];
  });

  const [glucoseReadings, setGlucoseReadings] = useState<GlucoseReading[]>(() => {
    const saved = localStorage.getItem('glucoseReadings');
    return saved ? JSON.parse(saved) : [];
  });

  const [fontSize, setFontSize] = useState(100);

  const [sosCallMethod, setSosCallMethod] = useState<'phone' | 'facetime'>(() => {
    const saved = localStorage.getItem('sosCallMethod');
    return (saved === 'phone' || saved === 'facetime') ? saved : 'phone';
  });

  // Daily Reset & Reminder Logic
  useEffect(() => {
    // 1. Check for day change
    const checkDayChange = () => {
      const lastOpen = localStorage.getItem('lastOpenDate');
      const today = new Date().toDateString();

      if (lastOpen !== today) {
        // It's a new day, reset daily statuses
        setMedications(meds => meds.map(m => ({ ...m, takenToday: false })));
        setHabits(current => current.map(h => ({
          ...h,
          completedToday: false,
          // If habit wasn't completed yesterday (and it wasn't a fresh start), maybe break streak?
          // For simplicity, we just reset completedToday. Streak logic can be more complex if needed.
        })));
        localStorage.setItem('lastOpenDate', today);
      }
    };

    checkDayChange();

    // 2. Setup interval for checks (every minute)
    const intervalId = setInterval(() => {
      const now = new Date();
      const currentTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); // "14:30"
      
      // Check for day change at midnight
      if (currentTime === '00:00') {
        checkDayChange();
      }

      // Check for medication reminders
      medications.forEach(med => {
        if (med.time === currentTime && !med.takenToday) {
          // Trigger voice reminder
          const utterance = new SpeechSynthesisUtterance(`It is time to take your ${med.name}`);
          window.speechSynthesis.speak(utterance);
        }
      });
      
    }, 60000); // Check every minute

    // Also run immediately to catch if we opened exactly on the minute (optional, but good)
    
    return () => clearInterval(intervalId);
  }, [medications]); // Dependency on medications to have latest state in closure

  // Persistence
  useEffect(() => localStorage.setItem('medications', JSON.stringify(medications)), [medications]);
  useEffect(() => localStorage.setItem('habits', JSON.stringify(habits)), [habits]);
  useEffect(() => localStorage.setItem('appointments', JSON.stringify(appointments)), [appointments]);
  useEffect(() => localStorage.setItem('contacts', JSON.stringify(contacts)), [contacts]);
  useEffect(() => localStorage.setItem('glucoseReadings', JSON.stringify(glucoseReadings)), [glucoseReadings]);
  useEffect(() => localStorage.setItem('sosCallMethod', sosCallMethod), [sosCallMethod]);

  // Actions
  const addMedication = (med: Omit<Medication, 'id' | 'takenToday'>) => {
    const newMed: Medication = {
      ...med,
      id: crypto.randomUUID(),
      takenToday: false,
    };
    setMedications([...medications, newMed]);
  };

  const updateMedication = (id: string, med: Partial<Omit<Medication, 'id'>>) => {
    setMedications(meds => meds.map(m => m.id === id ? { ...m, ...med } : m));
  };

  const toggleMedicationTaken = (id: string) => {
    setMedications(meds => meds.map(m => 
      m.id === id ? { ...m, takenToday: !m.takenToday } : m
    ));
  };

  const deleteMedication = (id: string) => {
    setMedications(meds => meds.filter(m => m.id !== id));
  };

  const addHabit = (name: string) => {
    setHabits([...habits, { id: crypto.randomUUID(), name, streak: 0, completedToday: false }]);
  };

  const toggleHabit = (id: string) => {
    setHabits(current => current.map(h => {
      if (h.id === id) {
        const newCompleted = !h.completedToday;
        return {
          ...h,
          completedToday: newCompleted,
          streak: newCompleted ? h.streak + 1 : h.streak - 1
        };
      }
      return h;
    }));
  };

  const addAppointment = (appt: Omit<Appointment, 'id'>) => {
    setAppointments([...appointments, { ...appt, id: crypto.randomUUID() }]);
  };

  const updateAppointment = (id: string, appt: Partial<Omit<Appointment, 'id'>>) => {
    setAppointments(appts => appts.map(a => a.id === id ? { ...a, ...appt } : a));
  };

  const deleteAppointment = (id: string) => {
    setAppointments(appts => appts.filter(a => a.id !== id));
  };

  const addGlucoseReading = (reading: Omit<GlucoseReading, 'id'>) => {
    setGlucoseReadings([...glucoseReadings, { ...reading, id: crypto.randomUUID() }]);
  };

  const addContact = (contact: Omit<Contact, 'id'>) => {
    setContacts([...contacts, { ...contact, id: crypto.randomUUID() }]);
  };

  const deleteContact = (id: string) => {
    setContacts(prev => prev.filter(c => c.id !== id));
  };

  const reorderContacts = (newOrder: Contact[]) => {
    setContacts(newOrder);
  };

  return (
    <AppContext.Provider value={{
      medications, habits, appointments, contacts, glucoseReadings, fontSize, sosCallMethod,
      addMedication, updateMedication, toggleMedicationTaken, deleteMedication,
      addHabit, toggleHabit,
      addAppointment, updateAppointment, deleteAppointment,
      addGlucoseReading,
      addContact, deleteContact, reorderContacts,
      setFontSize, setSosCallMethod
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
