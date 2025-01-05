import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CalendarComponent } from './components/calendar/calendar.component';
import { AvailabilityFormComponent } from './components/availability-form/availability-form.component';
import { AbsenceFormComponent } from './components/absence-form/absence-form.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, CalendarComponent, AvailabilityFormComponent, AbsenceFormComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'paw-projekt';
  showAvailabilityForm = false;
  showAbsenceForm = false;
}