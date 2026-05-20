export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface LoginRequest {
    correo: string;
    contrasena: string;
}

export interface RegisterRequest {
    cedula: string;
    nombres: string;
    apellidos: string;
    fechaNacimiento: string | Date;
    genero: number;
    telefono: string;
    correo: string;
    contrasena: string;
    direccion: string;
}

export interface LoginResponse {
    token: string;
    idUsuario: number;
    nombres: string;
    rol: string;
    debeCambiarContrasena: boolean;
}

export type AuthResponse = LoginResponse;

export interface Specialty {
    idEspecialidad: number;
    name: string;
    codigo?: string | null;
}

export interface Doctor {
    id: number;
    nombre: string;
    precio: number;
    dias: string;
    horarios: AvailableSlot[];
}

export interface AvailableDate {
    date: string;
    availableSlots: number;
}

export interface AvailableSlot {
    id: number;
    hora: string;
    estado: 'disponible' | 'ocupado' | 'bloqueado' | 'no_disponible';
    seleccionado?: boolean;
}

export interface CreateAppointmentRequest {
    idPaciente: number;
    idMedico: number;
    idEspecialidad: number;
    creadaPorMedico?: boolean | null;
    fecha: string;
    hora: string;
    metodoPago?: string | null;
    observacion?: string | null;
}

export interface CreateAppointmentResponse {
    mensaje: string;
    idCita: number;
    idFactura: number;
    numeroFactura: string;
}

export interface Appointment {
    id: number;
    cedula: string;
    medico: string;
    especialidad: string;
    fecha: string;
    hora: string;
    unidadMedica: string;
    ubicacion: string;
}

export interface CancelAppointmentResponse {
    mensaje: string;
}

export interface PatientInvoice {
    id: number;
    numeroFactura: string;
    fechaEmision: string;
    medico: string;
    especialidad: string;
    total: number;
    estado: string;
    anulada?: boolean;
}

export interface PatientProfile {
    fullName: string;
    email: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    address: string;
    bloodType: string;
    allergies: string;
}

export interface Notification {
    id: number;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    sentAt: string;
}
