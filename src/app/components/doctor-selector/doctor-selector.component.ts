import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-doctor-selector',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="doctor-selector">
      <label for="doctor">Select Doctor:</label>
      <select id="doctor" (change)="onDoctorChange($event)">
        <option value="">Choose a doctor</option>
        <option *ngFor="let doctor of doctors$ | async" [value]="doctor.uid">
          Dr. {{ doctor.lastName }}, {{ doctor.firstName }}
        </option>
      </select>
    </div>
  `,
  styles: [`
    .doctor-selector {
      margin: 1rem 0;
      padding: 1rem;
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    select {
      width: 100%;
      padding: 0.5rem;
      margin-top: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
  `]
})
export class DoctorSelectorComponent implements OnInit {
  @Output() doctorSelected = new EventEmitter<string>();
  doctors$: Observable<User[]>;

  constructor(private authService: AuthService) {
    this.doctors$ = this.authService.getDoctors();
  }

  ngOnInit() {
  }

  onDoctorChange(event: Event) {
    const doctorId = (event.target as HTMLSelectElement).value;
    this.doctorSelected.emit(doctorId);
  }
}