export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    confirmPassword: string;
    fullName: string;
    phone: string;
    dateOfBirth: string;
    gender: string;
    address: string;
}

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    fullName: string;
    email: string;
    role: string;
}

export interface Specialty {
    id: number;
    name: string;
    description: string;
}

export interface Doctor {
    id: number;
    fullName: string;
    specialtyName: string;
    consultationCost: number;
    licenseNumber: string;
}

export interface AvailableDate {
    date: string;
    availableSlots: number;
}

export interface AvailableSlot {
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

export interface CreateAppointmentRequest {
    doctorId: number;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    paymentMethod: string;
    notes?: string;
}

export interface Appointment {
    id: number;
    doctorName: string;
    patientName: string;
    specialtyName: string;
    appointmentDate: string;
    startTime: string;
    endTime: string;
    status: string;
    notes: string;
    consultationCost: number;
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
