import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { CalendarComponent } from './components/calendar/calendar.component';
import { authGuard } from './guards/auth.guard';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'calendar', 
    component: CalendarComponent,
    canActivate: [authGuard]
  },
  { path: '', redirectTo: '/calendar', pathMatch: 'full' },
];

export default routes;