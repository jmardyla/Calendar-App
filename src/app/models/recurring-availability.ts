import { TimeSlot } from './time-slot';

export interface RecurringAvailability {
  startDate: string;
  endDate: string;
  weekDays: {
    [key: string]: boolean;
  };
  timeSlots: TimeSlot[];
}