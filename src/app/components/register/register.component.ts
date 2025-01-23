import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="register-container">
      <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
        <h2>Register</h2>
        <div class="form-group">
          <label for="email">Email</label>
          <input id="email" type="email" formControlName="email">
        </div>
        <div class="form-group">
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password">
        </div>
        <div class="form-group">
          <label for="firstName">First Name</label>
          <input id="firstName" type="text" formControlName="firstName">
        </div>
        <div class="form-group">
          <label for="lastName">Last Name</label>
          <input id="lastName" type="text" formControlName="lastName">
        </div>
        <div class="form-group">
          <label for="role">Role</label>
          <select id="role" formControlName="role">
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
        </div>
        <div class="form-group" *ngIf="isDoctor">
          <label for="specialization">Specialization</label>
          <input id="specialization" type="text" formControlName="specialization">
        </div>
        <button type="submit" [disabled]="!registerForm.valid">Register</button>
        <p>Already have an account? <a routerLink="/login">Login</a></p>
      </form>
    </div>
  `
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