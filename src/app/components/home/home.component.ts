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
    .add-availability-button {
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 10px 20px;
    background-color: #3498db;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  }
  
  .add-availability-button:hover {
    background-color: #2980b9;
  }
  
  .add-absence-button {
    position: fixed;
    bottom: 20px;
    right: 160px;
    padding: 10px 20px;
    background-color: #f44336;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  }
  
  .add-absence-button:hover {
    background-color: #d32f2f;
  }
  `]
})
export class HomeComponent {
  showAvailabilityForm = false;
  showAbsenceForm = false;

  constructor(public authService: AuthService) {}
}