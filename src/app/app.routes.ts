import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { CalendarComponent } from './components/calendar/calendar.component';
import { HomeComponent } from './components/home/home.component';
import { UserListComponent } from './components/user-list/user-list.component';
import { PersistenceSettingsComponent } from './components/persistance-settings/persistance-settings.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { 
    path: '', 
    redirectTo: 'home', 
    pathMatch: 'full' 
  },
  { 
    path: 'login', 
    component: LoginComponent 
  },
  { 
    path: 'register', 
    component: RegisterComponent 
  },
  { 
    path: 'home', 
    component: HomeComponent,
    canActivate: [authGuard]
  },
  {
    path: 'admin/register-doctor',
    component: RegisterComponent,
    canActivate: [authGuard, adminGuard],
    data: { role: 'doctor', adminOnly: true }
  },
  {
  path: 'admin/users',
    component: UserListComponent,
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'admin/persistence',
    component: PersistenceSettingsComponent,
    canActivate: [authGuard, adminGuard]
  }
];

export default routes;