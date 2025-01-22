import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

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
  durations = [30, 60, 90];

  constructor(private fb: FormBuilder) {
    this.appointmentForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      visitType: ['', Validators.required],
      duration: [30, Validators.required],
      sex: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(0), Validators.max(120)]],
      notes: ['']
    });
  }

  close() {
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }

  onSubmit() {
    if (this.appointmentForm.valid && this.selectedSlot) {
      // Here you would call your service to save the appointment
      console.log({
        ...this.appointmentForm.value,
        date: this.selectedSlot.date,
        time: this.selectedSlot.time
      });
      this.appointmentComplete.emit();
    }
  }
}
