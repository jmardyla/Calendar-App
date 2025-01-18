// src/app/components/appointment-form/appointment-form.component.ts
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AvailabilityService } from '../../services/availability.service';

@Component({
  selector: 'app-appointment-form',
  template: `
    <div class="modal-overlay" *ngIf="isVisible">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Book Appointment</h2>
          <button class="close-button" (click)="closeModal()">&times;</button>
        </div>
        <form (ngSubmit)="onSubmit()">
          <div>
            <label for="name">Name:</label>
            <input type="text" id="name" [(ngModel)]="appointment.name" name="name" required>
          </div>
          <div>
            <label for="email">Email:</label>
            <input type="email" id="email" [(ngModel)]="appointment.email" name="email" required>
          </div>
          <div>
            <label for="phone">Phone:</label>
            <input type="tel" id="phone" [(ngModel)]="appointment.phone" name="phone" required>
          </div>
          <div>
            <label for="notes">Notes:</label>
            <textarea id="notes" [(ngModel)]="appointment.notes" name="notes"></textarea>
          </div>
          <div>
            <label for="duration">Duration (30 min slots):</label>
            <select id="duration" [(ngModel)]="appointment.duration" name="duration" required>
              <option value="1">30 minutes</option>
              <option value="2">1 hour</option>
              <option value="3">1.5 hours</option>
              <option value="4">2 hours</option>
            </select>
          </div>
          <button type="submit">Book Appointment</button>
        </form>
      </div>
    </div>
  `,
  styleUrls: ['./appointment-form.component.css'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class AppointmentFormComponent implements OnInit {
  @Input() isVisible = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();
  
  appointment = {
    name: '',
    email: '',
    phone: '',
    notes: '',
    date: '',
    time: '',
    duration: 1
  };

  constructor(private availabilityService: AvailabilityService) {}

  ngOnInit() {
    this.availabilityService.getAppointmentClickObservable().subscribe(
      ({date, time}) => {
        console.log(date.toISOString().split('T')[0]);
        this.isVisible = true;
        this.appointment.date = date.toISOString().split('T')[0];
        this.appointment.time = time;
      }
    );
  }

  closeModal() {
    this.isVisible = false;
    this.isVisibleChange.emit(false);
    this.resetForm();
  }

  onSubmit() {
    if (this.availabilityService.canBookConsecutiveSlots(
      new Date(this.appointment.date),
      this.appointment.time,
      Number(this.appointment.duration)
    )) {
      this.availabilityService.bookAppointment(this.appointment);
      this.closeModal();
    } else {
      alert('Cannot book consecutive slots for the requested duration. Please choose a different time or duration.');
    }
  }

  private resetForm() {
    this.appointment = {
      name: '',
      email: '',
      phone: '',
      notes: '',
      date: '',
      time: '',
      duration: 1
    };
  }
}