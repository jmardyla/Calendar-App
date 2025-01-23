import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Appointment } from '../models/appointment';
import { FirestoreService } from './firestore.service';
import { AvailabilityCheckerService } from './availability-checker.service';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private appointmentsSubject = new BehaviorSubject<Appointment[]>([]);
  appointmentsChanged = this.appointmentsSubject.asObservable();

  constructor(
    private firestore: FirestoreService,
    private availabilityChecker: AvailabilityCheckerService
  ) {
    this.loadAppointments();
  }

  loadAppointments() {
    this.firestore.getDocuments('appointments')
      .subscribe(appointments => {
        const parsedAppointments = appointments.map(apt => ({
          ...apt,
          date: new Date(apt.date),
          status: apt.status || 'scheduled'
        })) as Appointment[];
        this.appointmentsSubject.next(parsedAppointments);
      });
  }

  async cancelAppointmentsForDate(date: string): Promise<void> {
    const appointments = this.appointmentsSubject.value.filter(apt => 
      apt.date.toISOString().split('T')[0] === date
    );

    const updatePromises = appointments.map(apt => 
      this.firestore.updateDocument('appointments', apt.id, {
        ...apt,
        date: apt.date.toISOString().split('T')[0],
        status: 'cancelled'
      })
    );

    await Promise.all(updatePromises);
    this.loadAppointments();
  }

  getAllAppointments(): Appointment[] {
    return this.appointmentsSubject.value;
  }

  async createAppointment(appointment: Omit<Appointment, 'id'>): Promise<boolean> {
    if (!await this.isTimeSlotAvailable(appointment.date, appointment.time, appointment.duration)) {
      return false;
    }

    const firestoreAppointment = {
      ...appointment,
      date: appointment.date.toISOString().split('T')[0]
    };

    try {
      await this.firestore.addDocument('appointments', firestoreAppointment);
      this.loadAppointments(); // Reload appointments after adding new one
      return true;
    } catch (error) {
      console.error('Error creating appointment:', error);
      return false;
    }
  }

  private async isTimeSlotAvailable(date: Date, startTime: string, duration: number): Promise<boolean> {
    // Check each 30-minute slot within the appointment duration
    const slots = duration / 30;
    const [startHour, startMinute] = startTime.split(':').map(Number);
    
    for (let i = 0; i < slots; i++) {
      const currentMinutes = startHour * 60 + startMinute + (i * 30);
      const currentTime = `${Math.floor(currentMinutes / 60).toString().padStart(2, '0')}:${
        (currentMinutes % 60).toString().padStart(2, '0')}`;
      
      const isAvailable = await new Promise<boolean>(resolve => {
        this.availabilityChecker.isSlotAvailable(date, currentTime)
          .subscribe((available: boolean) => resolve(available));
      });

      if (!isAvailable) return false;
    }

    // Check for conflicts with existing appointments
    const existingAppointments = this.appointmentsSubject.value;
    const hasConflict = existingAppointments.some(apt => 
      this.hasTimeConflict(apt, { date, time: startTime, duration })
    );

    return !hasConflict;
  }

  private hasTimeConflict(
    existing: Appointment, 
    new_: { date: Date; time: string; duration: number }
  ): boolean {
    if (!this.isSameDay(new Date(existing.date), new_.date)) {
      return false;
    }

    const [existingStartHour, existingStartMinute] = existing.time.split(':').map(Number);
    const [newStartHour, newStartMinute] = new_.time.split(':').map(Number);

    const existingStart = existingStartHour * 60 + existingStartMinute;
    const existingEnd = existingStart + existing.duration;
    const newStart = newStartHour * 60 + newStartMinute;
    const newEnd = newStart + new_.duration;

    return (newStart < existingEnd && newEnd > existingStart);
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  async deleteAppointment(id: string): Promise<boolean> {
    try {
      await this.firestore.deleteDocument('appointments', id);
      this.loadAppointments(); // Reload appointments after deleting one
      return true;
    } catch (error) {
      console.error('Error deleting appointment:', error);
      return false;
    }
  }

  async updateAppointment(appointment: Appointment): Promise<boolean> {
    const otherAppointments = this.appointmentsSubject.value.filter(apt => apt.id !== appointment.id);
    const isAvailable = !otherAppointments.some(apt => 
      this.hasTimeConflict(apt, appointment)
    );

    if (!isAvailable) return false;

    const firestoreAppointment = {
      ...appointment,
      date: appointment.date.toISOString().split('T')[0]
    };

    try {
      await this.firestore.updateDocument('appointments', appointment.id, firestoreAppointment);
      this.loadAppointments(); // Reload appointments after updating one
      return true;
    } catch (error) {
      console.error('Error updating appointment:', error);
      return false;
    }
  }
}
