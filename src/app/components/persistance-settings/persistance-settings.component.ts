import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Auth, browserLocalPersistence, browserSessionPersistence, inMemoryPersistence } from '@angular/fire/auth';

@Component({
  selector: 'app-persistence-settings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="settings-container">
      <h2>Authentication Persistence Settings</h2>
      <div class="settings-grid">
        <div class="setting-option" (click)="setPersistence('LOCAL')" [class.active]="currentPersistence === 'LOCAL'">
          <h3>LOCAL (Default)</h3>
          <p>User stays logged in after closing the tab. Requires explicit signOut to clear login state.</p>
        </div>
        <div class="setting-option" (click)="setPersistence('SESSION')" [class.active]="currentPersistence === 'SESSION'">
          <h3>SESSION</h3>
          <p>Login state persists only for current session. Clears when window/tab is closed.</p>
        </div>
        <div class="setting-option" (click)="setPersistence('NONE')" [class.active]="currentPersistence === 'NONE'">
          <h3>NONE</h3>
          <p>Login state stored in memory. Clears on page refresh.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    h2 {
      color: #2c3e50;
      margin-bottom: 20px;
    }

    .settings-grid {
      display: grid;
      gap: 20px;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    }

    .setting-option {
      padding: 20px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .setting-option.active {
      border-color: #3498db;
      background-color: #f7f9fc;
    }

    h3 {
      color: #2c3e50;
      margin-bottom: 10px;
    }

    p {
      color: #7f8c8d;
      font-size: 14px;
      line-height: 1.4;
    }
  `]
})
export class PersistenceSettingsComponent {
  currentPersistence: string = 'LOCAL';

  constructor(private auth: Auth) {}

  async setPersistence(type: 'LOCAL' | 'SESSION' | 'NONE') {
    try {
      switch (type) {
        case 'LOCAL':
          await this.auth.setPersistence(browserLocalPersistence);
          break;
        case 'SESSION':
          await this.auth.setPersistence(browserSessionPersistence);
          break;
        case 'NONE':
          await this.auth.setPersistence(inMemoryPersistence);
          break;
      }
      this.currentPersistence = type;
    } catch (error) {
      console.error('Error setting persistence:', error);
    }
  }
}