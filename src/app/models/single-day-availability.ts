import { TimeSlot } from './time-slot';

export interface SingleDayAvailability {
  date: string;
  timeSlots: TimeSlot[];
}