import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AvailabilityService } from '../../services/availability.service';
import { SingleDayAvailability } from '../../models/single-day-availability';
import { RecurringAvailability } from '../../models/recurring-availability';
import { TimeSlot } from '../../models/time-slot';
import { AuthService } from '../../services/auth.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-availability-form',
  templateUrl: './availability-form.component.html',
  styleUrls: ['./availability-form.component.css'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class AvailabilityFormComponent {
  @Input() isVisible = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();

  // Internal form model with the structure the form uses
  private formSingleDayAvailability = {
    date: '',
    timeSlots: [{ start: '', end: '' }]
  };

  // Getter/setter to handle conversion between form model and API model
  get singleDayAvailability() {
    return this.formSingleDayAvailability;
  }
  set singleDayAvailability(value) {
    this.formSingleDayAvailability = value;
  }

  recurringAvailability: RecurringAvailability = { startDate: '', endDate: '', weekDays: {}, timeSlots: [{ start: '', end: '' }] };
  weekDays = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek'];
  timeOptions: string[] = [];
  errorMessage: string | null = null;

  constructor(
    private availabilityService: AvailabilityService,
    private authService: AuthService
  ) {
    this.generateTimeOptions();
  }

  private generateTimeOptions() {
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        this.timeOptions.push(
          `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
        );
      }
    }
  }

  getValidEndTimes(startTime: string): string[] {
    if (!startTime) return this.timeOptions;
    
    const startIndex = this.timeOptions.indexOf(startTime);
    return this.timeOptions.slice(startIndex + 1);
  }

  validateTimeSlot(slot: TimeSlot): boolean {
    if (!slot.start || !slot.end) return false;
    
    const [startHour, startMinute] = slot.start.split(':').map(Number);
    const [endHour, endMinute] = slot.end.split(':').map(Number);
    
    const startTime = new Date();
    startTime.setHours(startHour, startMinute, 0);
    
    const endTime = new Date();
    endTime.setHours(endHour, endMinute, 0);
    
    return endTime > startTime;
  }

  onTimeChange(slot: TimeSlot) {
    slot.isValid = this.validateTimeSlot(slot);
  }

  canSubmitForm(): boolean {
    const allSingleDayValid = this.singleDayAvailability.timeSlots.every(
      slot => this.validateTimeSlot(slot)
    );
    const allRecurringValid = this.recurringAvailability.timeSlots.every(
      slot => this.validateTimeSlot(slot)
    );
    return allSingleDayValid && allRecurringValid;
  }

  addSingleDayTimeSlot() {
    this.singleDayAvailability.timeSlots.push({ start: '', end: '' });
  }

  removeSingleDayTimeSlot(index: number) {
    this.singleDayAvailability.timeSlots.splice(index, 1);
  }

  addRecurringTimeSlot() {
    this.recurringAvailability.timeSlots.push({ start: '', end: '' });
  }

  removeRecurringTimeSlot(index: number) {
    this.recurringAvailability.timeSlots.splice(index, 1);
  }

  closeForm() {
    this.errorMessage = null;
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }

  async submitAvailability() {
    if (this.canSubmitForm()) {
      alert('Please ensure all time slots have valid start and end times');
      return;
    }

    const currentUser = await this.authService.currentUser$.pipe(take(1)).toPromise();
    if (!currentUser) {
      throw new Error('User must be authenticated to submit availability');
    }

    try {
      const apiSingleDayAvailability: SingleDayAvailability = {
        date: this.createDateFromString(this.formSingleDayAvailability.date),
        doctor_id: currentUser.uid,
        timeSlots: this.formSingleDayAvailability.timeSlots.map(slot => ({ start: slot.start, end: slot.end }))
      };

      await this.availabilityService.saveSingleDayAvailability(apiSingleDayAvailability);
      await this.availabilityService.saveRecurringAvailability(this.recurringAvailability);
      
      // Reset form and close only if successful
      this.formSingleDayAvailability = {
        date: '',
        timeSlots: [{ start: '', end: '' }]
      };
      this.recurringAvailability = { startDate: '', endDate: '', weekDays: {}, timeSlots: [{ start: '', end: '' }] };
      this.errorMessage = null;
      this.closeForm();
    } catch (error) {
      this.errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    }
  }

  private createDateFromString(dateString: string): Date {
    const [year, month, day] = dateString.split('-').map(Number);
    // Create date in local timezone
    return new Date(year, month - 1, day);
  }
}