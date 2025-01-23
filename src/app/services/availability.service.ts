import { Injectable } from '@angular/core';
import { SingleDayAvailability } from '../models/single-day-availability';
import { RecurringAvailability } from '../models/recurring-availability';
import { Absence } from '../models/absence';
import { FirestoreService } from './firestore.service';
import { AbsenceHandlerService } from './absence-handler.service';
import { FirestoreAvailability, FirestoreAbsence } from '../models/firestore';
import { Observable, map, BehaviorSubject } from 'rxjs';
import { take } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { where } from 'firebase/firestore';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityService {
  private absencesSubject = new BehaviorSubject<Absence[]>([]);
  private availabilitiesSubject = new BehaviorSubject<SingleDayAvailability[]>([]);
  private currentDoctorId: string | null = null;

  constructor(
    private firestore: FirestoreService,
    private absenceHandler: AbsenceHandlerService,
    private authService: AuthService
  ) {
    this.authService.currentUser$.subscribe(user => {
      if (user && user.uid) {
        this.setCurrentDoctor(user.uid);
      }
    });
  }

  setCurrentDoctor(doctorId: string) {
    this.currentDoctorId = doctorId;
    this.loadAbsences(doctorId);
    this.loadAvailabilities(doctorId);
  }

  private ensureCurrentDoctor(): string {
    if (!this.currentDoctorId) {
      throw new Error('No doctor selected');
    }
    return this.currentDoctorId;
  }

  getAbsences(): Observable<Absence[]> {
    return this.absencesSubject.asObservable();
  }

  loadAbsences(doctorId: string): void {
    this.firestore.getDocuments('absences', [
      where('doctor_id', '==', doctorId)
    ]).pipe(
      map(absences => absences.map(absence => 
        this.convertFromFirestoreAbsence(absence as FirestoreAbsence)
      ))
    ).subscribe(absences => {
      this.absencesSubject.next(absences);
    });
  }

  async addAbsence(absence: Absence): Promise<void> {
    const doctorId = this.ensureCurrentDoctor();
    const firestoreAbsence = this.convertToFirestoreAbsence(absence);
    await this.firestore.addDocument('absences', firestoreAbsence);
    await this.updateAvailabilitiesForAbsence(this.formatDate(absence.date));
    this.loadAbsences(doctorId);
  }

  isAbsent(date: Date): boolean {
    const formattedDate = this.formatDate(date);
    return this.absencesSubject.value.some(absence => 
      this.formatDate(absence.date) === formattedDate
    );
  }

  private convertToFirestoreAbsence(absence: Absence): FirestoreAbsence {
    return {
      date: this.formatDate(absence.date),
      doctor_id: absence.doctor_id
    };
  }

  private convertFromFirestoreAbsence(firestoreAbsence: FirestoreAbsence): Absence {
    return {
      date: new Date(firestoreAbsence.date),
      doctor_id: firestoreAbsence.doctor_id
    };
  }

  private convertToFirestoreAvailability(availability: SingleDayAvailability): FirestoreAvailability {
    // Use UTC date string and split to get just the date part
    return {
      date: this.formatDate(availability.date),
      doctor_id: availability.doctor_id,
      timeslots: availability.timeSlots.map(slot => `${slot.start}-${slot.end}`)
    };
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  

  private convertFromFirestoreAvailability(firestoreAvailability: FirestoreAvailability & { id: string }): SingleDayAvailability {
    return {
      id: firestoreAvailability.id,
      date: this.createDateFromString(firestoreAvailability.date),
      doctor_id: firestoreAvailability.doctor_id,
      timeSlots: firestoreAvailability.timeslots.map(slot => {
        const [start, end] = slot.split('-');
        return { start, end };
      })
    };
  }

  private createDateFromString(dateString: string): Date {
    // Create date using UTC to avoid timezone offsets
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  async saveSingleDayAvailability(availability: SingleDayAvailability): Promise<void> {
    const doctorId = this.ensureCurrentDoctor();
    availability.doctor_id = doctorId;
    if (!doctorId) throw new Error('No doctor ID available');
    
    availability.doctor_id = doctorId;

    const existingAvailabilities = await this.fetchAvailabilities()
      .pipe(
        map(availabilities => availabilities.filter(a => 
          this.formatDate(a.date) === this.formatDate(availability.date) &&
          a.doctor_id === availability.doctor_id
        ))
      ).toPromise();

    if (!existingAvailabilities || existingAvailabilities.length === 0) {
      // No existing availability, just save new one
      const firestoreAvailability = this.convertToFirestoreAvailability(availability);
      await this.firestore.addDocument('availabilities', firestoreAvailability);
      this.loadAvailabilities(doctorId);
      return;
    }

    // Check if new availability is completely contained within existing one
    const isContained = existingAvailabilities.some(existing => 
      this.isTimeSlotContained(availability.timeSlots, existing.timeSlots)
    );

    if (isContained) {
      throw new Error('This time slot is already covered by existing availability');
    }

    // Merge overlapping availabilities
    const mergedTimeSlots = this.mergeTimeSlots([
      ...existingAvailabilities.flatMap(e => e.timeSlots),
      ...availability.timeSlots
    ]);

    // Delete existing availabilities
    for (const existing of existingAvailabilities) {
      if (existing.id) {
        await this.firestore.deleteDocument('availabilities', existing.id);
      }
    }

    // Save merged availability
    const mergedAvailability = {
      date: availability.date,
      doctor_id: availability.doctor_id,
      timeSlots: mergedTimeSlots
    };

    const firestoreAvailability = this.convertToFirestoreAvailability(mergedAvailability);
    await this.firestore.addDocument('availabilities', firestoreAvailability);
    this.loadAvailabilities(this.ensureCurrentDoctor());
  }

  private isTimeSlotContained(
    newSlots: { start: string; end: string }[],
    existingSlots: { start: string; end: string }[]
  ): boolean {
    return newSlots.every(newSlot => {
      const newStart = this.timeToMinutes(newSlot.start);
      const newEnd = this.timeToMinutes(newSlot.end);

      return existingSlots.some(existingSlot => {
        const existingStart = this.timeToMinutes(existingSlot.start);
        const existingEnd = this.timeToMinutes(existingSlot.end);

        return newStart >= existingStart && newEnd <= existingEnd;
      });
    });
  }

  private mergeTimeSlots(slots: { start: string; end: string }[]): { start: string; end: string }[] {
    if (slots.length === 0) return [];

    // Convert times to minutes for easier comparison
    const timeRanges = slots.map(slot => ({
      start: this.timeToMinutes(slot.start),
      end: this.timeToMinutes(slot.end)
    }));

    // Sort by start time
    timeRanges.sort((a, b) => a.start - b.start);

    const merged: { start: number; end: number }[] = [timeRanges[0]];

    for (const current of timeRanges.slice(1)) {
      const last = merged[merged.length - 1];

      if (current.start <= last.end) {
        // Merge overlapping slots
        last.end = Math.max(last.end, current.end);
      } else {
        // Add non-overlapping slot
        merged.push(current);
      }
    }

    // Convert back to time strings
    return merged.map(range => ({
      start: this.minutesToTime(range.start),
      end: this.minutesToTime(range.end)
    }));
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  }

  getAvailabilityUpdates(): Observable<SingleDayAvailability[]> {
    return this.availabilitiesSubject.asObservable();
  }

  loadAvailabilities(doctorId: string): void {
    this.firestore.getDocuments('availabilities', [
      where('doctor_id', '==', doctorId)
    ]).pipe(
      map(availabilities => availabilities.map(availability => 
        this.convertFromFirestoreAvailability(availability as FirestoreAvailability & { id: string })
      ))
    ).subscribe(availabilities => {
      this.availabilitiesSubject.next(availabilities);
    });
  }


  private fetchAvailabilities(): Observable<SingleDayAvailability[]> {
    if (!this.currentDoctorId) {
      throw new Error('No doctor selected');
    }
    return this.firestore.getDocuments('availabilities', [
      where('doctor_id', '==', this.currentDoctorId)
    ]).pipe(
      map(availabilities => availabilities.map(availability => 
        this.convertFromFirestoreAvailability(availability as FirestoreAvailability & { id: string })
      ))
    );
  }

  private convertRecurringToSingleDay(recurring: RecurringAvailability): SingleDayAvailability[] {
    const doctorId = this.ensureCurrentDoctor();
    const singleDayAvailabilities: SingleDayAvailability[] = [];
    const start = new Date(recurring.startDate);
    const end = new Date(recurring.endDate);

    for (let date = start; date <= end; date.setDate(date.getDate() + 1)) {
      const dayName = this.getDayName(date.getDay());
      if (recurring.weekDays[dayName]) {
        singleDayAvailabilities.push({
          date: date,
          doctor_id: doctorId,
          timeSlots: recurring.timeSlots
        });
      }
    }
    return singleDayAvailabilities;
  }

  async saveRecurringAvailability(availability: RecurringAvailability): Promise<void> {
    const doctorId = this.ensureCurrentDoctor();
    const singleDayAvailabilities = this.convertRecurringToSingleDay(availability);
    const savePromises = singleDayAvailabilities.map(availability => {
      const firestoreAvailability = this.convertToFirestoreAvailability(availability);
      return this.firestore.addDocument('availabilities', firestoreAvailability);
    });
    await Promise.all(savePromises);
    this.loadAvailabilities(doctorId);
  }

  isSlotAvailable(date: Date, time: string): Observable<boolean> {
    return this.availabilitiesSubject.pipe(
      map(availabilities => {
        const dateToCheck = new Date(date);
        dateToCheck.setHours(0, 0, 0, 0);
        
        const availability = availabilities.find(a => {
          const availDate = new Date(a.date);
          availDate.setHours(0, 0, 0, 0);
          return availDate.getTime() === dateToCheck.getTime();
        });
        
        if (!availability) return false;
        return this.isTimeInSlots(time, availability.timeSlots);
      })
    );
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

  async updateAvailabilitiesForAbsence(date: string): Promise<void> {
    await this.absenceHandler.handleAbsence(date);
  }
}