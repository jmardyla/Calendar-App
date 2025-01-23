import { Injectable } from '@angular/core';
import { FirestoreService } from './firestore.service';
import { FirestoreAvailability } from '../models/firestore';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AbsenceHandlerService {
  constructor(private firestore: FirestoreService) {}

  async handleAbsence(date: string): Promise<void> {
    await this.deleteAvailabilities(date);
    await this.cancelAppointments(date);
  }

  private async deleteAvailabilities(date: string): Promise<void> {
    const availabilities = await this.firestore.getDocuments('availabilities').pipe(
      map(availabilities => availabilities.filter(a => 
        new Date((a as FirestoreAvailability).date).toISOString().split('T')[0] === date
      ))
    ).toPromise();

    if (availabilities && availabilities.length > 0) {
      const promises = availabilities.map(availability => 
        this.firestore.deleteDocument('availabilities', availability['id'])
      );
      await Promise.all(promises);
    }
  }

  private async cancelAppointments(date: string): Promise<void> {
    const appointments = await this.firestore.getDocuments('appointments').pipe(
      map(appointments => appointments.filter(apt => 
        new Date(apt.date).toISOString().split('T')[0] === date
      ))
    ).toPromise();

    if (appointments && appointments.length > 0) {
      const promises = appointments.map(apt => 
        this.firestore.updateDocument('appointments', apt.id, {
          ...apt,
          status: 'cancelled'
        })
      );
      await Promise.all(promises);
    }
  }
}
