import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    ApiResponse, Specialty, Doctor, AvailableDate, AvailableSlot,
    Appointment, CreateAppointmentRequest, PatientProfile, Notification
} from '../models/interfaces';
import { environment } from 'src/environments/environment';


@Injectable({ providedIn: 'root' })
export class ApiService {
    private apiUrl = environment.apiUrl;

    constructor(private http: HttpClient) { }

    getSpecialties(): Observable<ApiResponse<Specialty[]>> {
        return this.http.get<ApiResponse<Specialty[]>>(`${this.apiUrl}/specialties`);
    }

    getDoctors(specialtyId?: number): Observable<ApiResponse<Doctor[]>> {
        const params = specialtyId ? `?specialtyId=${specialtyId}` : '';
        return this.http.get<ApiResponse<Doctor[]>>(`${this.apiUrl}/doctors${params}`);
    }

    getAvailableDates(specialtyId: number, year: number, month: number): Observable<ApiResponse<AvailableDate[]>> {
        return this.http.get<ApiResponse<AvailableDate[]>>(
            `${this.apiUrl}/appointments/available-dates?specialtyId=${specialtyId}&year=${year}&month=${month}`
        );
    }

    getAvailableSlots(doctorId: number, date: string): Observable<ApiResponse<AvailableSlot[]>> {
        return this.http.get<ApiResponse<AvailableSlot[]>>(
            `${this.apiUrl}/doctors/${doctorId}/available-slots?date=${date}`
        );
    }

    createAppointment(data: CreateAppointmentRequest): Observable<ApiResponse<any>> {
        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/appointments`, data);
    }

    getMyAppointments(): Observable<ApiResponse<Appointment[]>> {
        return this.http.get<ApiResponse<Appointment[]>>(`${this.apiUrl}/appointments/my-appointments`);
    }

    cancelAppointment(id: number): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/appointments/${id}/cancel`, {});
    }

    getProfile(): Observable<ApiResponse<PatientProfile>> {
        return this.http.get<ApiResponse<PatientProfile>>(`${this.apiUrl}/patients/profile`);
    }

    updateProfile(data: Partial<PatientProfile>): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/patients/profile`, data);
    }

    getNotifications(): Observable<ApiResponse<Notification[]>> {
        return this.http.get<ApiResponse<Notification[]>>(`${this.apiUrl}/notifications/my-notifications`);
    }

    markNotificationAsRead(id: number): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${this.apiUrl}/notifications/${id}/read`, {});
    }
}
