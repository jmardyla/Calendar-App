import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AvailabilityService } from '../../services/availability.service';
import { SingleDayAvailability } from '../../models/single-day-availability';
import { RecurringAvailability } from '../../models/recurring-availability';
import { TimeSlot } from '../../models/time-slot';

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

  singleDayAvailability: SingleDayAvailability = { date: '', timeSlots: [{ start: '', end: '' }] };
  recurringAvailability: RecurringAvailability = { startDate: '', endDate: '', weekDays: {}, timeSlots: [{ start: '', end: '' }] };
  weekDays = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek'];
  timeOptions: string[] = [];

  constructor(private availabilityService: AvailabilityService) {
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
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }

  submitAvailability() {
    this.availabilityService.saveSingleDayAvailability(this.singleDayAvailability);
    this.availabilityService.saveRecurringAvailability(this.recurringAvailability);
    this.singleDayAvailability = { date: '', timeSlots: [{ start: '', end: '' }] };
    this.recurringAvailability = { startDate: '', endDate: '', weekDays: {}, timeSlots: [{ start: '', end: '' }] };
    this.closeForm();
  }
}