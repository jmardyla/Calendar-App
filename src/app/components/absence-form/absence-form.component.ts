import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AvailabilityService } from '../../services/availability.service';
import { AuthService } from '../../services/auth.service';
import { Absence } from '../../models/absence';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-absence-form',
  templateUrl: './absence-form.component.html',
  styleUrls: ['./absence-form.component.css'],
  standalone: true,
  imports: [FormsModule, CommonModule]
})
export class AbsenceFormComponent {
  @Input() isVisible: boolean = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();
  absenceDate: string = '';

  constructor(
    private availabilityService: AvailabilityService,
    private authService: AuthService
  ) {}

  async submitAbsence() {
    // Get the current doctor's UUID from AuthService
    const currentUser = await this.authService.currentUser$.pipe(take(1)).toPromise();
    
    if (currentUser && currentUser.role === 'doctor') {
      const absence: Absence = {
        date: new Date(this.absenceDate),
        doctor_id: currentUser.uid
      };
      
      await this.availabilityService.addAbsence(absence);
      this.absenceDate = '';
      this.closeForm();
    } else {
      console.error('Only doctors can add absences');
    }
  }

  closeForm() {
    this.isVisible = false;
    this.isVisibleChange.emit(false);
  }
}