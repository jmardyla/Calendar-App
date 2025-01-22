import { Injectable } from '@angular/core';
import { Appointment } from '../models/appointment';
import { AvailabilityService } from './availability.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private appointments: Appointment[] = [];

  constructor(private availabilityService: AvailabilityService) {}

  createAppointment(appointment: Omit<Appointment, 'id'>): boolean {
    // Check if the time slot(s) are available
    if (!this.isTimeSlotAvailable(appointment.date, appointment.time, appointment.duration)) {
      return false;
    }

    const newAppointment: Appointment = {
      ...appointment,
      id: this.generateId()
    };

    this.appointments.push(newAppointment);
    return true;
  }

  getAppointments(date: Date): Appointment[] {
    return this.appointments.filter(appointment => 
      this.isSameDay(new Date(appointment.date), date)
    );
  }

  getAppointmentsForTimeSlot(date: Date, time: string): Appointment | null {
    return this.appointments.find(apt => {
      const aptDate = new Date(apt.date);
      const isSameDay = aptDate.getDate() === date.getDate() &&
                       aptDate.getMonth() === date.getMonth() &&
                       aptDate.getFullYear() === date.getFullYear();
      
      if (!isSameDay) return false;

      const [timeHour, timeMinute] = time.split(':').map(Number);
      const [aptHour, aptMinute] = apt.time.split(':').map(Number);
      const timeInMinutes = timeHour * 60 + timeMinute;
      const aptStartInMinutes = aptHour * 60 + aptMinute;
      const aptEndInMinutes = aptStartInMinutes + apt.duration;

      return timeInMinutes >= aptStartInMinutes && timeInMinutes < aptEndInMinutes;
    }) || null;
  }

  isTimeSlotBooked(date: Date, time: string): boolean {
    return this.getAppointmentsForTimeSlot(date, time) !== null;
  }

  private isTimeSlotAvailable(date: Date, startTime: string, duration: number): boolean {
    const [hours, minutes] = startTime.split(':').map(Number);
    const endTime = new Date(date);
    endTime.setHours(hours);
    endTime.setMinutes(minutes + duration);

    // Check if the entire duration is within available time slots
    for (let time = new Date(date); time < endTime; time.setMinutes(time.getMinutes() + 30)) {
      const timeString = `${time.getHours().toString().padStart(2, '0')}:${
        time.getMinutes().toString().padStart(2, '0')}`;
      
      // Check both availability and existing appointments
      if (!this.availabilityService.isSlotAvailable(date, timeString) ||
          this.isSlotBooked(date, timeString)) {
        return false;
      }
    }

    return true;
  }

  private isSlotBooked(date: Date, time: string): boolean {
    return this.appointments.some(appointment => {
      if (!this.isSameDay(new Date(appointment.date), date)) {
        return false;
      }

      const [appointmentHours, appointmentMinutes] = appointment.time.split(':').map(Number);
      const [checkHours, checkMinutes] = time.split(':').map(Number);

      const appointmentStart = appointmentHours * 60 + appointmentMinutes;
      const appointmentEnd = appointmentStart + appointment.duration;
      const checkTime = checkHours * 60 + checkMinutes;

      return checkTime >= appointmentStart && checkTime < appointmentEnd;
    });
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  deleteAppointment(id: string): boolean {
    const initialLength = this.appointments.length;
    this.appointments = this.appointments.filter(apt => apt.id !== id);
    return initialLength !== this.appointments.length;
  }

  updateAppointment(appointment: Appointment): boolean {
    const index = this.appointments.findIndex(apt => apt.id === appointment.id);
    if (index === -1) return false;

    // Check if the new time slot is available (excluding the current appointment)
    const otherAppointments = this.appointments.filter(apt => apt.id !== appointment.id);
    const isAvailable = !otherAppointments.some(apt => 
      this.hasTimeConflict(apt, appointment)
    );

    if (!isAvailable) return false;

    this.appointments[index] = appointment;
    return true;
  }

  private hasTimeConflict(apt1: Appointment, apt2: Appointment): boolean {
    if (!this.isSameDay(new Date(apt1.date), new Date(apt2.date))) {
      return false;
    }

    const [start1Hours, start1Minutes] = apt1.time.split(':').map(Number);
    const [start2Hours, start2Minutes] = apt2.time.split(':').map(Number);

    const start1 = start1Hours * 60 + start1Minutes;
    const end1 = start1 + apt1.duration;
    const start2 = start2Hours * 60 + start2Minutes;
    const end2 = start2 + apt2.duration;

    return (start1 < end2 && end1 > start2);
  }
}
