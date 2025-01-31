import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { User } from '../../models/user';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="user-list-container">
      <div class="user-section">
        <h2>Doctors</h2>
        <div class="user-grid">
          <div class="user-grid-header">
            <div>Name</div>
            <div>Specialization</div>
          </div>
          <div class="user-grid-row" *ngFor="let user of doctors">
            <div>{{user.firstName}} {{user.lastName}}</div>
            <div>{{user.specialization || '-'}}</div>
          </div>
        </div>
      </div>

      <div class="user-section">
        <h2>Patients</h2>
        <div class="user-grid">
          <div class="user-grid-header">
            <div>Name</div>
          </div>
          <div class="user-grid-row" *ngFor="let user of patients">
            <div>{{user.firstName}} {{user.lastName}}</div>
            <div>{{user.email}}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .user-list-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .user-section {
      margin-bottom: 40px;
    }
    
    h2 {
      color: #2c3e50;
      margin-bottom: 20px;
    }
    
    .user-grid {
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
    }
    
    .user-grid-header {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: #f8f9fa;
      padding: 12px;
      font-weight: bold;
      border-bottom: 2px solid #e0e0e0;
    }
    
    .user-grid-row {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      padding: 12px;
      border-bottom: 1px solid #e0e0e0;
    }
    
    .user-grid-row:hover {
      background: #f8f9fa;
    }

    .user-section:last-child .user-grid-header,
    .user-section:last-child .user-grid-row {
      grid-template-columns: repeat(2, 1fr);
    }
  `]
})
export class UserListComponent implements OnInit {
  doctors: User[] = [];
  patients: User[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.authService.getAllUsers().subscribe(users => {
      // Filter out admin and separate users by role
      this.doctors = users.filter(user => user.role === 'doctor');
      this.patients = users.filter(user => user.role === 'patient');
    });
  }
}