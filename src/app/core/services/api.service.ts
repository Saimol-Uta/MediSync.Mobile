import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    ApiResponse, Specialty, Doctor,
    Appointment, CreateAppointmentRequest, CreateAppointmentResponse, CancelAppointmentResponse, PatientInvoice,
    PatientProfile
} from '../models/interfaces';
import { environment } from 'src/environments/environment';


@Injectable({ providedIn: 'root' })
export class ApiService {
    private readonly apiUrl = `${environment.apiUrl}/patient`;

    constructor(private http: HttpClient) { }

    getSpecialties(): Observable<Specialty[]> {
        return this.http.get<Specialty[]>(`${this.apiUrl}/specialties`);
    }

    getAvailability(especialidadId: number, fecha: string): Observable<Doctor[]> {
        const params = new HttpParams().set('especialidadId', especialidadId.toString()).set('fecha', fecha);
        return this.http.get<Doctor[]>(`${this.apiUrl}/availability`, { params });
    }

    createAppointment(data: CreateAppointmentRequest): Observable<CreateAppointmentResponse> {
        return this.http.post<CreateAppointmentResponse>(`${this.apiUrl}/appointments`, data);
    }

    getAppointmentsByPaciente(idPaciente: number): Observable<Appointment[]> {
        return this.http.get<Appointment[]>(`${this.apiUrl}/appointments/${idPaciente}`);
    }

    cancelAppointment(idCita: number, idPaciente: number): Observable<CancelAppointmentResponse> {
        return this.http.put<CancelAppointmentResponse>(`${this.apiUrl}/appointments/${idCita}/cancel`, { idPaciente });
    }

    getInvoicesByPaciente(idPaciente: number): Observable<PatientInvoice[]> {
        return this.http.get<PatientInvoice[]>(`${this.apiUrl}/invoices/${idPaciente}`);
    }

    getProfile(): Observable<ApiResponse<PatientProfile>> {
        return this.http.get<ApiResponse<PatientProfile>>(`${environment.apiUrl}/patients/profile`);
    }

    updateProfile(data: Partial<PatientProfile>): Observable<ApiResponse<any>> {
        return this.http.put<ApiResponse<any>>(`${environment.apiUrl}/patients/profile`, data);
    }
}
