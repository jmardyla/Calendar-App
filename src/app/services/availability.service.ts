import { Injectable } from '@angular/core';
import { SingleDayAvailability } from '../models/single-day-availability';
import { RecurringAvailability } from '../models/recurring-availability';
import { Absence } from '../models/absence';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityService {
  private singleDayAvailabilities: SingleDayAvailability[] = [];
  private recurringAvailabilities: RecurringAvailability[] = [];
  private absences: Absence[] = [];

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

  addAbsence(absence: Absence): void {
    this.absences.push(absence);
    this.updateAvailabilitiesForAbsence(absence.date);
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

  isAbsent(date: Date): boolean {
    const dateString = date.toISOString().split('T')[0];
    return this.absences.some(absence => absence.date === dateString);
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

  private updateAvailabilitiesForAbsence(date: string): void {
    // Remove single-day availabilities that conflict with the absence
    this.singleDayAvailabilities = this.singleDayAvailabilities.filter(
      availability => availability.date !== date
    );

    // Update recurring availabilities to exclude the absence date
    this.recurringAvailabilities.forEach(availability => {
      const startDate = new Date(availability.startDate);
      const endDate = new Date(availability.endDate);
      const absenceDate = new Date(date);

      if (absenceDate >= startDate && absenceDate <= endDate) {
        const weekDay = absenceDate.toLocaleString('default', { weekday: 'long' });
        availability.weekDays[weekDay] = false;
      }
    });
  }
}