export interface SingleDayAvailability {
  id?: string;
  date: Date;
  doctor_id: string;
  timeSlots: { start: string, end: string }[];
}