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
            { path: 'invoices', loadComponent: () => import('./pages/invoices/invoices.page').then(m => m.InvoicesPage) },
            { path: 'profile', redirectTo: 'invoices', pathMatch: 'full' },
            { path: '', redirectTo: 'home', pathMatch: 'full' },
        ]
    }
];
