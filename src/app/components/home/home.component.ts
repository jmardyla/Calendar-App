import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarComponent } from '../calendar/calendar.component';
import { AvailabilityFormComponent } from '../availability-form/availability-form.component';
import { AbsenceFormComponent } from '../absence-form/absence-form.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, CalendarComponent, AvailabilityFormComponent, AbsenceFormComponent],
  template: `
    <div class="app-container">
      <app-calendar></app-calendar>
      <button *ngIf="authService.isDoctor()" 
              class="add-availability-button" 
              (click)="showAvailabilityForm = true">
        Add Availability
      </button>
      <button *ngIf="authService.isDoctor()" 
              class="add-absence-button" 
              (click)="showAbsenceForm = true">
        Add Absence
      </button>
      <app-availability-form 
        [(isVisible)]="showAvailabilityForm">
      </app-availability-form>
      <app-absence-form
        [(isVisible)]="showAbsenceForm">
      </app-absence-form>
    </div>
  `,
  styles: [`
    .app-container {
      padding: 20px;
      position: relative;
    }
  `]
})
export class HomeComponent {
  showAvailabilityForm = false;
  showAbsenceForm = false;

  constructor(public authService: AuthService) {}
}