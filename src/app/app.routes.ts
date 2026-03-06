import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
    { path: 'register', loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },
    {
        path: 'tabs',
        loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
        canActivate: [authGuard],
        children: [
            { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
            { path: 'book', loadComponent: () => import('./pages/book-appointment/book-appointment.page').then(m => m.BookAppointmentPage) },
            { path: 'appointments', loadComponent: () => import('./pages/my-appointments/my-appointments.page').then(m => m.MyAppointmentsPage) },
            { path: 'profile', loadComponent: () => import('./pages/profile/profile.page').then(m => m.ProfilePage) },
            { path: '', redirectTo: 'home', pathMatch: 'full' },
        ]
    }
];
