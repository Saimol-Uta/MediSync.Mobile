import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface UpsertEspecialidad {
    nombre: string;
    descripcion?: string;
}

export interface UpsertDoctor {
    cedula: string;
    nombre: string;
    licencia?: string;
    consultorio?: string;
    correo: string;
    telefono: string;
    contrasena?: string;
    especialidad: {
        idEspecialidad: number;
        name?: string;
        precio: number;
        dias: { name?: string; code?: string }[];
        horaInicio: string; // HH:mm
        horaFin: string; // HH:mm
    }[];
}

export interface UpsertPatient {
    cedula: string;
    primerNombre: string;
    segundoNombre?: string;
    apellidoPaterno: string;
    apellidoMaterno?: string;
    fechaNacimiento?: string;
    genero?: any;
    direccion?: string;
    telefono: string;
    correo?: string;
}

export interface DashboardResponse {
    citasPorEstado: { codigo: string; etiqueta: string; cantidad: number }[];
    especialidadesMasSolicitadas: { nombre: string; cantidad: number }[];
    ingresosMensuales: { etiqueta: string; monto: number }[];
}

@Injectable({
    providedIn: 'root'
})
export class AdminApiService {
    private readonly baseUrl = environment.apiUrl;

    constructor(private http: HttpClient) {}

    getDashboard(): Observable<DashboardResponse> {
        return this.http.get<DashboardResponse>(`${this.baseUrl}/admin/dashboard`);
    }

    // Specialties CRUD
    getSpecialties(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/specialties`);
    }

    createSpecialty(data: UpsertEspecialidad): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/specialties`, data);
    }

    updateSpecialty(id: number, data: UpsertEspecialidad): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/specialties/${id}`, data);
    }

    deleteSpecialty(id: number): Observable<any> {
        return this.http.delete<any>(`${this.baseUrl}/specialties/${id}`);
    }

    // Doctors CRUD
    getDoctors(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/doctors`);
    }

    createDoctor(data: UpsertDoctor): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/doctors`, data);
    }

    updateDoctor(id: number, data: UpsertDoctor): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/doctors/${id}`, data);
    }

    deleteDoctor(id: number): Observable<any> {
        return this.http.delete<any>(`${this.baseUrl}/doctors/${id}`);
    }

    // Patients CRUD
    getPatients(): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/patients`);
    }

    createPatient(data: UpsertPatient): Observable<any> {
        return this.http.post<any>(`${this.baseUrl}/patients`, data);
    }

    updatePatient(id: number, data: UpsertPatient): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/patients/${id}`, data);
    }

    deletePatient(id: number): Observable<any> {
        return this.http.delete<any>(`${this.baseUrl}/patients/${id}`);
    }
}
