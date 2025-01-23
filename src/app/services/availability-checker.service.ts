import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { FirestoreService } from './firestore.service';
import { FirestoreAvailability } from '../models/firestore';

@Injectable({
  providedIn: 'root'
})
export class AvailabilityCheckerService {
  constructor(private firestore: FirestoreService) {}

  isSlotAvailable(date: Date, time: string): Observable<boolean> {
    return this.firestore.getDocuments('availabilities').pipe(
      map(availabilities => {
        const dateToCheck = new Date(date);
        dateToCheck.setHours(0, 0, 0, 0);
        
        const availability = availabilities.find(a => {
          const availDate = new Date((a as FirestoreAvailability).date);
          availDate.setHours(0, 0, 0, 0);
          return availDate.getTime() === dateToCheck.getTime();
        }) as FirestoreAvailability;
        
        if (!availability) return false;
        
        return this.isTimeInSlots(time, availability.timeslots.map(slot => {
          const [start, end] = slot.split('-');
          return { start, end };
        }));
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
}
