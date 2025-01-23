export interface Appointment {
  id: string;
  date: Date;
  time: string;
  duration: number;
  patient_id: string;
  doctor_id: string;
  status: 'scheduled' | 'cancelled' | 'completed';
  notes: string;
  phoneNumber: string;
  type: string;
  firstName: string;
  lastName: string;
  sex: 'male' | 'female';
  age: number;
}