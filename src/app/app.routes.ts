import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage) },
    { path: 'register', loadComponent: () => import('./pages/register/register.page').then(m => m.RegisterPage) },
    {
        path: 'tabs',
        loadComponent: () => import('./pages/tabs/tabs.page').then(m => m.TabsPage),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['PACIENTE'] },
        children: [
            { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
            { path: 'book', loadComponent: () => import('./pages/book-appointment/book-appointment.page').then(m => m.BookAppointmentPage) },
            { path: 'appointments', loadComponent: () => import('./pages/my-appointments/my-appointments.page').then(m => m.MyAppointmentsPage) },
            { path: 'invoices', loadComponent: () => import('./pages/invoices/invoices.page').then(m => m.InvoicesPage) },
            { path: 'profile', redirectTo: 'invoices', pathMatch: 'full' },
            { path: '', redirectTo: 'home', pathMatch: 'full' },
        ]
    },
    {
        path: 'doctor',
        loadComponent: () => import('./pages/doctor-tabs/doctor-tabs.page').then(m => m.DoctorTabsPage),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['MEDICO'] },
        children: [
            { path: 'agenda', loadComponent: () => import('./pages/doctor-agenda/doctor-agenda.page').then(m => m.DoctorAgendaPage) },
            { path: 'today', loadComponent: () => import('./pages/doctor-today/doctor-today.page').then(m => m.DoctorTodayPage) },
            { path: 'config', loadComponent: () => import('./pages/doctor-config/doctor-config.page').then(m => m.DoctorConfigPage) },
            { path: '', redirectTo: 'agenda', pathMatch: 'full' }
        ]
    },
    {
        path: 'admin',
        loadComponent: () => import('./pages/admin-tabs/admin-tabs.page').then(m => m.AdminTabsPage),
        canActivate: [authGuard, roleGuard],
        data: { roles: ['ADMIN'] },
        children: [
            { path: 'dashboard', loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.page').then(m => m.AdminDashboardPage) },
            { path: 'specialties', loadComponent: () => import('./pages/admin-specialties/admin-specialties.page').then(m => m.AdminSpecialtiesPage) },
            { path: 'doctors', loadComponent: () => import('./pages/admin-doctors/admin-doctors.page').then(m => m.AdminDoctorsPage) },
            { path: 'patients', loadComponent: () => import('./pages/admin-patients/admin-patients.page').then(m => m.AdminPatientsPage) },
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
        ]
    }
];
