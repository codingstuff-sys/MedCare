export interface Medication {
  id: string;
  name: string;
  time: string;
  color: string;
  shape: 'round' | 'oval' | 'capsule' | 'square';
  takenToday: boolean;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
}

export interface GlucoseReading {
  id: string;
  value: number;
  date: string;
  time: string;
}

export interface Appointment {
  id: string;
  doctorName: string;
  reason: string;
  address: string;
  date: string;
  time: string;
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}
