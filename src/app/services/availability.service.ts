import { Injectable } from '@angular/core';
import { SingleDayAvailability } from '../models/single-day-availability';
import { RecurringAvailability } from '../models/recurring-availability';
import { Absence } from '../models/absence';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityService {
  private singleDayAvailabilities: SingleDayAvailability[] = [];
  private recurringAvailabilities: RecurringAvailability[] = [];
  private absences: Absence[] = [];
  private appointments: any[] = [];
  private appointmentClickSubject = new Subject<{date: Date, time: string}>();

  private normalizeDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString().split('T')[0];
  }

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

  getAppointmentClickObservable() {
    return this.appointmentClickSubject.asObservable();
  }

  triggerAppointmentClick(date: Date, time: string) {
    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);
    console.log('chuj', normalizedDate);
    this.appointmentClickSubject.next({ date: normalizedDate, time });
    this.appointmentClickSubject.asObservable().subscribe(
      ({date, time}) => {
        console.log('chuj2', date, time);
      }
    );
  }

  bookAppointment(appointment: any) {
    const date = appointment.date;
    const startTime = appointment.time;
    const duration = Number(appointment.duration);
    
    // Book all consecutive slots
    const times = this.getConsecutiveSlotTimes(startTime, duration);
    times.forEach(time => {
      this.appointments.push({
        ...appointment,
        time: time,
        duration: 1 // Each individual slot has duration 1
      });
    });
  }

  getAppointments() {
    return this.appointments;
  }

  isSlotBooked(date: Date, time: string): boolean {
    const normalizedDate = this.normalizeDate(date);
    return this.appointments.some(apt => 
      this.normalizeDate(apt.date) === normalizedDate && apt.time === time
    );
  }

  isSlotAvailable(date: Date, time: string): boolean {
    if (this.isSlotBooked(date, time) || this.isAbsent(date)) {
      return false;
    }

    const normalizedDate = this.normalizeDate(date);
    
    // Check single day availabilities
    const singleDayMatch = this.singleDayAvailabilities.find(
      availability => this.normalizeDate(availability.date) === normalizedDate
    );

    if (singleDayMatch) {
      return this.isTimeInSlots(time, singleDayMatch.timeSlots);
    }

    // Check recurring availabilities
    const dayOfWeek = this.getDayName(date.getDay());
    const recurringMatch = this.recurringAvailabilities.find(availability => {
      const startDate = new Date(availability.startDate);
      const endDate = new Date(availability.endDate);
      const targetDate = new Date(normalizedDate);
      return targetDate >= startDate && 
             targetDate <= endDate && 
             availability.weekDays[dayOfWeek];
    });

    return recurringMatch ? this.isTimeInSlots(time, recurringMatch.timeSlots) : false;
  }

  isAbsent(date: Date): boolean {
    const normalizedDate = this.normalizeDate(date);
    return this.absences.some(absence => this.normalizeDate(absence.date) === normalizedDate);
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
    const normalizedDate = this.normalizeDate(date);

    // Remove single-day availabilities that conflict with the absence
    this.singleDayAvailabilities = this.singleDayAvailabilities.filter(
      availability => this.normalizeDate(availability.date) !== normalizedDate
    );

    // Update recurring availabilities
    this.recurringAvailabilities.forEach(availability => {
      const absenceDate = new Date(normalizedDate);
      const startDate = new Date(availability.startDate);
      const endDate = new Date(availability.endDate);

      if (absenceDate >= startDate && absenceDate <= endDate) {
        const weekDay = absenceDate.toLocaleString('default', { weekday: 'long' });
        availability.weekDays[weekDay] = false;
      }
    });
  }

  canBookConsecutiveSlots(date: Date, startTime: string, numberOfSlots: number): boolean {
    const times = this.getConsecutiveSlotTimes(startTime, numberOfSlots);
    console.log(date);
    return times.every(time => this.isSlotAvailable(date, time) && !this.isSlotBooked(date, time));
  }

  private getConsecutiveSlotTimes(startTime: string, numberOfSlots: number): string[] {
    const [hours, minutes] = startTime.split(':').map(Number);
    const times: string[] = [];
    
    for (let i = 0; i < numberOfSlots; i++) {
      const totalMinutes = hours * 60 + minutes + (i * 30);
      const newHours = Math.floor(totalMinutes / 60);
      const newMinutes = totalMinutes % 60;
      
      if (newHours < 24) { // Don't add times past midnight
        times.push(`${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}`);
      }
    }
    
    return times;
  }
}