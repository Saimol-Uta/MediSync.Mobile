import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface DoctorAgendaDay {
    key: 'lun' | 'mar' | 'mie' | 'jue' | 'vie' | 'sab' | 'dom';
    label: string;
    activo: boolean;
    inicio: string | null;
    fin: string | null;
    duracionTurnoMinutos?: 15 | 30 | 60;
    turnosActivos?: string[];
}

export interface DoctorAgendaConfig {
    horarioSemana: DoctorAgendaDay[];
    bloqueos: Record<string, string>; // 'yyyy-MM-dd' -> motivo
}

export interface DoctorWeekAppointment {
    idCita: number;
    fecha: string;
    horaInicio: string;
    horaFin: string;
    estado: 'pendiente' | 'pendiente_pago' | 'ocupado' | 'atendido' | 'bloqueado' | 'cancelado' | 'no_asistio';
    especialidad: string;
    tipoConsulta: string;
    observacion: string;
    paciente: {
        id: number;
        cedula: string;
        nombres: string;
        apellidos: string;
    } | null;
}

export interface DoctorDailyAppointment {
    idCita: number;
    idPaciente: number;
    horaInicio: string;
    horaFin: string;
    cedula: string;
    apellidos: string;
    nombres: string;
    especialidad: string;
    tipoConsulta: string;
    estado: 'pendiente' | 'pendiente_pago' | 'ocupado' | 'atendido' | 'bloqueado' | 'cancelado' | 'no_asistio';
}

export interface AttendAppointmentRequest {
    idMedico: number;
    tipoConsulta?: string | null;
    observaciones?: string | null;
    antecedentes?: { tipo: string; descripcion: string }[];
    diagnosticos: {
        nombre: string;
        descripcion: string;
        medicacion: {
            medicamento: string;
            dosis: string;
            fechaMandada?: string | null;
        }[];
    }[];
}

export interface DoctorClinicalHistory {
    header: {
        idPaciente: number;
        historiaClinica: string;
        cedula: string;
        apellidos: string;
        nombres: string;
    };
    datosPersonales: {
        dni: string;
        fechaNacimiento: string;
        sexo: string;
        telefono: string;
        email: string;
    };
    diagnosticos: {
        codigo: string;
        descripcion: string;
        activo: boolean;
    }[];
    antecedentes: {
        tipo: string;
        detalle: string;
    }[];
    medicacion: {
        id: number;
        nombre: string;
        posologia: string;
        fechaMandada: string;
    }[];
    turnos: {
        id: number;
        fecha: string;
        hora: string;
        doctor: string;
        especialidad: string;
        tipoConsulta: string;
        observacionTitulo: string;
        observacionDetalle: string;
        estado: string;
    }[];
}

@Injectable({
    providedIn: 'root'
})
export class DoctorApiService {
    private readonly baseUrl = `${environment.apiUrl}/doctor`;

    constructor(private http: HttpClient) {}

    getSpecialties(idMedico: number): Observable<any[]> {
        return this.http.get<any[]>(`${this.baseUrl}/specialties/${idMedico}`);
    }

    getAgendaConfig(idMedico: number): Observable<DoctorAgendaConfig> {
        return this.http.get<DoctorAgendaConfig>(`${this.baseUrl}/agenda-config/${idMedico}`);
    }

    putAgendaConfig(idMedico: number, config: DoctorAgendaConfig): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/agenda-config/${idMedico}`, config);
    }

    getWeekAppointments(idMedico: number, start: string): Observable<DoctorWeekAppointment[]> {
        return this.http.get<DoctorWeekAppointment[]>(`${this.baseUrl}/appointments/week/${idMedico}`, {
            params: { start }
        });
    }

    getDayAppointments(idMedico: number, date: string): Observable<DoctorDailyAppointment[]> {
        return this.http.get<DoctorDailyAppointment[]>(`${this.baseUrl}/appointments/day/${idMedico}`, {
            params: { date }
        });
    }

    attendAppointment(idCita: number, request: AttendAppointmentRequest): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/attend`, request);
    }

    confirmPayment(idCita: number, idMedico: number): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/confirm-payment`, { idMedico });
    }

    rescheduleAppointment(idCita: number, idMedico: number, fecha: string, hora: string): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/reschedule`, { idMedico, fecha, hora });
    }

    cancelAppointment(idCita: number, idMedico: number): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/cancel`, { idMedico });
    }

    noShowAppointment(idCita: number): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/no-show`, {});
    }

    busyAppointment(idCita: number): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/busy`, {});
    }

    blockAppointment(idCita: number): Observable<any> {
        return this.http.put<any>(`${this.baseUrl}/appointments/${idCita}/block`, {});
    }

    getClinicalHistory(idPaciente: number): Observable<DoctorClinicalHistory> {
        return this.http.get<DoctorClinicalHistory>(`${this.baseUrl}/patients/${idPaciente}/clinical-history`);
    }
}
