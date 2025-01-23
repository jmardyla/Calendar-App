import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nav-menu',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav class="nav-menu">
      <div class="nav-brand">Doctor's Appointment</div>
      <div class="nav-items">
        <ng-container *ngIf="(authService.currentUser$ | async) === null; else loggedIn">
          <a routerLink="/login" class="nav-link">Login</a>
          <a routerLink="/register" class="nav-link">Register</a>
        </ng-container>
        <ng-template #loggedIn>
          <span class="user-info">{{ (authService.currentUser$ | async)?.email }}</span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-template>
      </div>
    </nav>
  `,
  styles: [`
    .nav-menu {
      background-color: #3498db;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .nav-brand {
      font-size: 1.5rem;
      font-weight: 500;
      color: white;
      text-decoration: none;
    }

    .nav-items {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .nav-link {
      color: white;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      transition: background-color 0.2s;
    }

    .nav-link:hover {
      background-color: #2980b9;
    }

    .user-info {
      margin-right: 1rem;
      color: #fff;
      font-weight: 500;
    }

    .logout-btn {
      background-color: transparent;
      color: white;
      border: 2px solid white;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.2s;
      font-weight: 500;
    }

    .logout-btn:hover {
      background-color: white;
      color: #3498db;
    }

    @media (max-width: 768px) {
      .nav-menu {
        padding: 1rem;
      }

      .nav-brand {
        font-size: 1.2rem;
      }

      .user-info {
        display: none;
      }
    }
  `]
})
export class NavMenuComponent {
  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}