export interface FirestoreAvailability {
    date: string;
    doctor_id: number;
    timeslots: string[];
  }
  
  export interface FirestoreAbsence {
    date: string;
    doctor_id: number;
  }
  
  export interface FirestoreAppointment {
    date: string;
    doctor_id: number;
    duration: number;
    notes: string;
    patient_id: number;
    phoneNumber: string;
    time: string;
    type: string;
  }