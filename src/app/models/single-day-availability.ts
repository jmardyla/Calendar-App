export interface SingleDayAvailability {
  id?: string;
  date: Date;
  doctor_id: number;
  timeSlots: { start: string, end: string }[];
}