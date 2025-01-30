import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AppointmentService } from '../../services/appointment.service';
import { AuthService } from '../../services/auth.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './appointment-form.component.html',
  styleUrl: './appointment-form.component.css'
})
export class AppointmentFormComponent implements OnInit {
  @Input() selectedSlot: { date: Date; time: string } | null = null;
  @Input() isVisible = false;
  @Input() doctorId: string | null = null;
  @Output() isVisibleChange = new EventEmitter<boolean>();
  @Output() appointmentComplete = new EventEmitter<void>();

  appointmentForm: FormGroup;
  visitTypes = ['pierwsza wizyta', 'wizyta kontrolna', 'choroba przewlekła', 'konsultacja'];

  constructor(
    private fb: FormBuilder,
    private appointmentService: AppointmentService,
    private authService: AuthService
  ) {
    this.appointmentForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
      visitType: ['', Validators.required],
      duration: [1, Validators.required],
      sex: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(0), Validators.max(120)]],
      notes: ['']
    });
  }

  ngOnInit() {
    // Use currentUser$ Observable instead of currentUserSubject
    this.authService.currentUser$.pipe(take(1)).subscribe(currentUser => {
      if (currentUser) {
        this.appointmentForm.patchValue({
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          phoneNumber: currentUser.phoneNumber
        });
      }
    });
  }

  async onSubmit() {
    if (this.appointmentForm.valid && this.selectedSlot && this.doctorId) {
      const formValue = this.appointmentForm.value;
      
      // Get current user data from Observable
      const currentUser = await this.authService.currentUser$.pipe(take(1)).toPromise();
      
      const appointment = {
        ...formValue,
        date: this.selectedSlot.date,
        time: this.selectedSlot.time,
        doctor_id: this.doctorId,
        patient_id: currentUser?.uid,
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

  close() {
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }
}