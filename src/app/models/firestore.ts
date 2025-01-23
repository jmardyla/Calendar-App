export interface FirestoreAvailability {
    date: string;
    doctor_id: string;
    timeslots: string[];
  }
  
  export interface FirestoreAbsence {
    date: string;
    doctor_id: string;
  }
  
  export interface FirestoreAppointment {
    date: string;
    doctor_id: string;
    duration: number;
    notes: string;
    patient_id: string;
    phoneNumber: string;
    time: string;
    type: string;
  }