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
      <button class="menu-toggle" (click)="isMenuOpen = !isMenuOpen">
        ☰
      </button>
      <div class="nav-items" [class.open]="isMenuOpen">
        <ng-container *ngIf="(authService.currentUser$ | async)?.role === 'admin'">
          <a routerLink="/admin/persistence" routerLinkActive="active" class="nav-link">Auth Settings</a>
          <a routerLink="/admin/users" routerLinkActive="active" class="nav-link">Users</a>
          <a routerLink="/admin/register-doctor" routerLinkActive="active" class="nav-link">Register Doctor</a>
        </ng-container>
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
      position: relative;
    }

    .nav-brand {
      font-size: 1.5rem;
      font-weight: 500;
      color: #3498db;
      z-index: 2;
    }

    .menu-toggle {
      display: none;
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #2c3e50;
      z-index: 2;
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
      font-size: 14px;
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
      padding: 0.5rem 1rem;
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
      font-size: 14px;
    }

    .logout-btn:hover {
      background-color: #2980b9;
    }

    @media (max-width: 768px) {
      .menu-toggle {
        display: block;
      }

      .nav-menu {
        padding: 1rem;
      }

      .nav-brand {
        font-size: 1.2rem;
      }

      .nav-items {
        display: none;
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        flex-direction: column;
        background: white;
        padding: 1rem;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        gap: 0.5rem;
      }

      .nav-items.open {
        display: flex;
      }

      .nav-link {
        width: 100%;
        text-align: center;
        padding: 0.75rem;
      }

      .user-info {
        flex-direction: column;
        align-items: center;
        text-align: center;
        max-width: none;
        padding: 0.75rem;
      }

      .logout-btn {
        width: 100%;
      }
    }
  `]
})
export class NavMenuComponent {
  isMenuOpen = false;

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }
}