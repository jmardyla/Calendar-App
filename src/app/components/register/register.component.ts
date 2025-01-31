import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  template: `
    <div class="register-container">
      <div class="form-card">
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
          <h2>Register</h2>
          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email">
            <div class="error" *ngIf="registerForm.get('email')?.errors?.['required'] && registerForm.get('email')?.touched">
              Email is required
            </div>
            <div class="error" *ngIf="registerForm.get('email')?.errors?.['email'] && registerForm.get('email')?.touched">
              Please enter a valid email
            </div>
          </div>
          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password">
            <div class="error" *ngIf="registerForm.get('password')?.errors?.['required'] && registerForm.get('password')?.touched">
              Password is required
            </div>
            <div class="error" *ngIf="registerForm.get('password')?.errors?.['minlength'] && registerForm.get('password')?.touched">
              Password must be at least 6 characters
            </div>
          </div>
          <div class="form-group">
            <label for="firstName">First Name</label>
            <input id="firstName" type="text" formControlName="firstName">
            <div class="error" *ngIf="registerForm.get('firstName')?.errors?.['required'] && registerForm.get('firstName')?.touched">
              First name is required
            </div>
          </div>
          <div class="form-group">
            <label for="lastName">Last Name</label>
            <input id="lastName" type="text" formControlName="lastName">
            <div class="error" *ngIf="registerForm.get('lastName')?.errors?.['required'] && registerForm.get('lastName')?.touched">
              Last name is required
            </div>
          </div>
          <div class="form-group" *ngIf="isDoctor">
            <label for="specialization">Specialization</label>
            <input id="specialization" type="text" formControlName="specialization">
            <div class="error" *ngIf="registerForm.get('specialization')?.errors?.['required'] && registerForm.get('specialization')?.touched">
              Specialization is required for doctors
            </div>
          </div>
          <button type="submit" [disabled]="!registerForm.valid">Register</button>
          <p class="redirect-link">Already have an account? <a routerLink="/login">Login</a></p>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: calc(100vh - 64px); /* Adjusted to match navbar height */
      background-color: #f8f9fa;
      padding: 0 20px; /* Remove vertical padding */
    }

    .form-card {
      background: white;
      padding: 24px; /* Slightly reduced padding */
      border-radius: 10px;
      box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
      width: 100%;
      max-width: 400px;
      box-sizing: border-box;
    }

    h2 {
      color: #2c3e50;
      text-align: center;
      margin-bottom: 30px;
      font-size: 28px;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 8px;
      color: #34495e;
      font-weight: 500;
    }

    input, select {
      width: 100%;
      padding: 10px;
      border: 2px solid #e0e0e0;
      border-radius: 4px;
      font-size: 16px;
      transition: border-color 0.3s;
      box-sizing: border-box;
      margin-bottom: 5px;
    }

    input:focus, select:focus {
      outline: none;
      border-color: #3498db;
    }

    button {
      width: 100%;
      padding: 12px;
      background-color: #3498db;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
      transition: background-color 0.3s;
    }

    button:hover {
      background-color: #2980b9;
    }

    button:disabled {
      background-color: #bdc3c7;
      cursor: not-allowed;
    }

    .redirect-link {
      text-align: center;
      margin-top: 20px;
      color: #7f8c8d;
    }

    .redirect-link a {
      color: #3498db;
      text-decoration: none;
    }

    .redirect-link a:hover {
      text-decoration: underline;
    }

    .error {
      color: #e74c3c;
      font-size: 14px;
      margin-top: 5px;
    }
  `]
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.registerForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      role: ['patient'],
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

    this.route.data.subscribe(data => {
      if (data['role'] === 'doctor') {
        const specializationControl = this.registerForm.get('specialization');
        specializationControl?.setValidators(Validators.required);
        specializationControl?.updateValueAndValidity();
      }
    });
  }

  ngOnInit() {
    this.route.data.subscribe(data => {
      if (data['role'] === 'doctor') {
        this.registerForm.patchValue({ role: 'doctor' });
        // this.registerForm.get('role')?.disable();
      }
    });
  }
  get isDoctor(): boolean {
    return this.route.snapshot.data['role'] === 'doctor';
  }

  async onSubmit() {
    if (this.registerForm.valid) {
      try {
        const { email, password, ...userData } = this.registerForm.value;
        const isAdminCreatingDoctor = this.route.snapshot.data['adminOnly'];
        
        await this.authService.register(email, password, userData, isAdminCreatingDoctor);
        
        if (isAdminCreatingDoctor) {
          this.registerForm.reset({
            role: 'doctor'
          });
        } else {
          this.router.navigate(['/login']);
        }
      } catch (error) {
        console.error('Registration error:', error);
      }
    }
  }
}