import { Injectable } from '@angular/core';
import { SingleDayAvailability } from '../models/single-day-availability';
import { RecurringAvailability } from '../models/recurring-availability';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityService {
  private singleDayAvailabilities: SingleDayAvailability[] = [];
  private recurringAvailabilities: RecurringAvailability[] = [];

  saveSingleDayAvailability(availability: SingleDayAvailability): void {
    this.singleDayAvailabilities.push(availability);
  }

  saveRecurringAvailability(availability: RecurringAvailability): void {
    this.recurringAvailabilities.push(availability);
  }

  getSingleDayAvailabilities(): SingleDayAvailability[] {
    return this.singleDayAvailabilities;
  }

  getRecurringAvailabilities(): RecurringAvailability[] {
    return this.recurringAvailabilities;
  }

  isSlotAvailable(date: Date, time: string): boolean {
    // First check single day availabilities
    const dateStr = date.toISOString().split('T')[0];
    const singleDayMatch = this.singleDayAvailabilities.find(
      availability => availability.date === dateStr
    );

    if (singleDayMatch) {
      return this.isTimeInSlots(time, singleDayMatch.timeSlots);
    }

    // Then check recurring availabilities
    const dayOfWeek = this.getDayName(date.getDay());
    const recurringMatch = this.recurringAvailabilities.find(availability => {
      const startDate = new Date(availability.startDate);
      const endDate = new Date(availability.endDate);
      return date >= startDate && 
             date <= endDate && 
             availability.weekDays[dayOfWeek];
    });

    if (recurringMatch) {
      return this.isTimeInSlots(time, recurringMatch.timeSlots);
    }

    return false;
  }

  private isTimeInSlots(time: string, slots: { start: string, end: string }[]): boolean {
    return slots.some(slot => {
      const [slotStartHour, slotStartMinute] = slot.start.split(':').map(Number);
      const [slotEndHour, slotEndMinute] = slot.end.split(':').map(Number);
      const [timeHour, timeMinute] = time.split(':').map(Number);

      const slotStartMinutes = slotStartHour * 60 + slotStartMinute;
      const slotEndMinutes = slotEndHour * 60 + slotEndMinute;
      const timeMinutes = timeHour * 60 + timeMinute;

      return timeMinutes >= slotStartMinutes && timeMinutes < slotEndMinutes;
    });
  }

  private getDayName(dayIndex: number): string {
    const days = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
    return days[dayIndex];
  }
}