import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="auth-container">
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <div class="auth-card">
          <h2>Create Account</h2>
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" class="form-control">
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password" class="form-control">
          </div>
          <div class="form-group">
            <label for="firstName">First Name</label>
            <input id="firstName" type="text" formControlName="firstName" class="form-control">
          </div>
          <div class="form-group">
            <label for="lastName">Last Name</label>
            <input id="lastName" type="text" formControlName="lastName" class="form-control">
          </div>
          <div class="form-group">
            <label for="role">Role</label>
            <select id="role" formControlName="role" class="form-control">
              <option value="patient">Patient</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>
          <div class="form-group" *ngIf="isDoctor">
            <label for="specialization">Specialization</label>
            <input id="specialization" type="text" formControlName="specialization" class="form-control">
          </div>
          <button type="submit" [disabled]="!registerForm.valid" class="submit-button">Register</button>
          <p class="auth-link">Already have an account? <a routerLink="/login">Login</a></p>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background-color: #f8f9fa;
      padding: 20px;
      font-family: 'Roboto', sans-serif;
    }

    .auth-card {
      background: white;
      padding: 40px 50px;
      border-radius: 10px;
      box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
      width: 100%;
      max-width: 400px;
    }

    h2 {
      color: #2c3e50;
      text-align: center;
      margin-bottom: 30px;
      font-size: 28px;
      font-weight: 500;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #2c3e50;
      font-weight: 500;
    }

    .form-control {
      width: 100%;
      padding: 12px 15px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.3s ease;
      margin-right: 15px;
      box-sizing: border-box;
    }

    .form-control:focus {
      border-color: #3498db;
      outline: none;
    }

    .submit-button {
      width: 100%;
      padding: 12px;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
      transition: background-color 0.3s ease;
    }

    .submit-button:hover {
      background-color: #2980b9;
    }

    .submit-button:disabled {
      background-color: #bdc3c7;
      cursor: not-allowed;
    }

    .auth-link {
      text-align: center;
      margin-top: 20px;
      color: #666;
    }

    .auth-link a {
      color: #3498db;
      text-decoration: none;
    }

    .auth-link a:hover {
      text-decoration: underline;
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      role: ['patient', Validators.required],
      specialization: ['']
    });

    this.registerForm.get('role')?.valueChanges.subscribe(role => {
      const specializationControl = this.registerForm.get('specialization');
      if (role === 'doctor') {
        specializationControl?.setValidators(Validators.required);
      } else {
        specializationControl?.clearValidators();
      }
      specializationControl?.updateValueAndValidity();
    });
  }

  get isDoctor(): boolean {
    return this.registerForm.get('role')?.value === 'doctor';
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      try {
        const { email, password, ...userData } = this.registerForm.value;
        await this.authService.register(email, password, userData);
        this.router.navigate(['/login']);
      } catch (error) {
        console.error('Registration error:', error);
      }
    }
  }
}