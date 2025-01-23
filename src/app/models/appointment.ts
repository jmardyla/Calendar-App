export interface Appointment {
  id: string;
  date: Date;
  doctor_id: number;
  duration: number;
  notes: string;
  patient_id: number;
  phoneNumber: string;
  time: string;
  type: string;
  firstName: string;
  lastName: string;
  sex: 'male' | 'female';
  age: number;
}