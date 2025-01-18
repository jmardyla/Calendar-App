import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CalendarComponent } from './components/calendar/calendar.component';
import { AvailabilityFormComponent } from './components/availability-form/availability-form.component';
import { AbsenceFormComponent } from './components/absence-form/absence-form.component';
import { AppointmentFormComponent } from './components/appointment-form/appointment-form.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: true,
  imports: [RouterOutlet, CommonModule, CalendarComponent, AvailabilityFormComponent, AbsenceFormComponent, AppointmentFormComponent]
})
export class AppComponent {
  title = 'paw-projekt';
  showAvailabilityForm = false;
  showAbsenceForm = false;
  showAppointmentForm = false;

  handleAppointment(appointment: any) {
    console.log('Appointment booked:', appointment);
    // Handle the appointment data (e.g., save it to a server or update the calendar)
  }
}