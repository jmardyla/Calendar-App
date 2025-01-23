import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AppointmentService } from '../../services/appointment.service';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './appointment-form.component.html',
  styleUrl: './appointment-form.component.css'
})
export class AppointmentFormComponent {
  @Input() selectedSlot: { date: Date; time: string } | null = null;
  @Input() isVisible = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();
  @Output() appointmentComplete = new EventEmitter<void>();

  appointmentForm: FormGroup;
  visitTypes = ['pierwsza wizyta', 'wizyta kontrolna', 'choroba przewlekła', 'konsultacja'];
  durations = [1, 2, 3]; // 1 = 30min, 2 = 60min, 3 = 90min

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService
  ) {
    this.appointmentForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      visitType: ['', Validators.required],
      duration: [1, Validators.required], // Default to 1 slot (30 minutes)
      sex: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(0), Validators.max(120)]],
      notes: ['']
    });
  }

  close() {
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }

  async onSubmit() {
    if (this.appointmentForm.valid && this.selectedSlot) {
      const formValue = this.appointmentForm.value;
      const appointment = {
        ...formValue,
        date: this.selectedSlot.date,
        time: this.selectedSlot.time,
        doctor_id: 1,
        // Convert duration from number of slots to minutes
        duration: formValue.duration * 30
      };

      const success = await this.appointmentService.createAppointment(appointment);
      
      if (success) {
        this.appointmentComplete.emit();
      } else {
        alert('Failed to create appointment. Please try again.');
      }
    }
  }
}
