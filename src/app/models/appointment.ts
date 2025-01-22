export interface Appointment {
  id: string;
  date: Date;
  time: string;
  duration: number;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  visitType: string;
  sex: 'male' | 'female';
  age: number;
  notes?: string;
}
