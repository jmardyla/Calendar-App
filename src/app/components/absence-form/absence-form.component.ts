import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AvailabilityService } from '../../services/availability.service';
import { Absence } from '../../models/absence';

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

  constructor(private availabilityService: AvailabilityService) {}

  submitAbsence() {
    const absence: Absence = { date: new Date(this.absenceDate), doctor_id: '1' }; // Replace '1' with the appropriate doctor_id
    this.availabilityService.addAbsence(absence);
    this.absenceDate = '';
    this.closeForm();
  }

  closeForm() {
    this.isVisibleChange.emit(false);
  }
}