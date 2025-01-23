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
          <a routerLink="/login" routerLinkActive="active" class="nav-link">Login</a>
          <a routerLink="/register" routerLinkActive="active" class="nav-link">Register</a>
        </ng-container>
        <ng-template #loggedIn>
          <span class="user-info">
            <i class="user-icon">👤</i>
            {{ (authService.currentUser$ | async)?.firstName }} 
            {{ (authService.currentUser$ | async)?.lastName }}
          </span>
          <button class="logout-btn" (click)="logout()">Logout</button>
        </ng-template>
      </div>
    </nav>
  `,
  styles: [`
    .nav-menu {
      background-color: white;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #2c3e50;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      font-family: 'Roboto', sans-serif;
    }

    .nav-brand {
      font-size: 1.5rem;
      font-weight: 500;
      color: #3498db;
    }

    .nav-items {
      display: flex;
      gap: 1.5rem;
      align-items: center;
    }

    .nav-link {
      color: #2c3e50;
      text-decoration: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      transition: all 0.3s ease;
      font-weight: 500;
    }

    .nav-link:hover {
      background-color: #f8f9fa;
      color: #3498db;
    }

    .nav-link.active {
      color: #3498db;
      background-color: #edf2f7;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: #2c3e50;
      font-weight: 500;
    }

    .user-icon {
      font-size: 1.2rem;
    }

    .logout-btn {
      background-color: #3498db;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
      transition: background-color 0.3s ease;
      font-weight: 500;
      font-family: 'Roboto', sans-serif;
    }

    .logout-btn:hover {
      background-color: #2980b9;
    }

    @media (max-width: 768px) {
      .nav-menu {
        padding: 1rem;
      }

      .nav-brand {
        font-size: 1.2rem;
      }

      .nav-items {
        gap: 1rem;
      }

      .user-info {
        max-width: 150px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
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
    await this.router.navigate(['/login']);
  }
}