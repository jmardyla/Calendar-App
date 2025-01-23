export interface User {
    uid: string;
    email: string;
    firstName: string;
    lastName: string;
    role: 'patient' | 'doctor' | 'admin';
    phoneNumber?: string;
    specialization?: string; // for doctors
  }