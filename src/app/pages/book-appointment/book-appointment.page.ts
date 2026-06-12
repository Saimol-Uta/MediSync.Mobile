import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonSelect, IonSelectOption, IonTextarea, IonText, IonSpinner, IonChip, IonInput, IonBadge, IonIcon, IonButtons } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendarOutline, medicalOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Specialty, Doctor, AvailableSlot } from '../../core/models/interfaces';

@Component({
    selector: 'app-book-appointment',
    standalone: true,
    imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonSelect, IonSelectOption, IonTextarea, IonText, IonSpinner, IonChip, IonInput, IonBadge, IonIcon, IonButtons],
    templateUrl: './book-appointment.page.html',
})
export class BookAppointmentPage implements OnInit {
    step = signal(1);
    specialties = signal<Specialty[]>([]);
    selectedSpecialty = signal<Specialty | null>(null);
    availability = signal<Doctor[]>([]);
    selectedDate = '';
    selectedDoctor = signal<Doctor | null>(null);
    selectedSlot = signal<AvailableSlot | null>(null);
    paymentMethod = 'cash';
    notes = '';
    error = signal('');
    successMsg = signal('');
    loading = signal(false);
    loadingAvailability = signal(false);
    today = new Date().toISOString().slice(0, 10);

    constructor(private api: ApiService, private router: Router, private auth: AuthService) {
        addIcons({ calendarOutline, medicalOutline, checkmarkCircleOutline });
    }

    ngOnInit(): void {
        this.loadSpecialties();
    }

    ionViewWillEnter(): void {
        if (!this.loading()) {
            this.resetForm();
            this.successMsg.set('');
            this.loadSpecialties();
        }
    }

    loadSpecialties(): void {
        this.api.getSpecialties().subscribe(items => {
            this.specialties.set(items ?? []);
        });
    }

    resetForm(): void {
        this.step.set(1);
        this.selectedSpecialty.set(null);
        this.availability.set([]);
        this.selectedDate = '';
        this.selectedDoctor.set(null);
        this.selectedSlot.set(null);
        this.paymentMethod = 'cash';
        this.notes = '';
        this.error.set('');
    }

    selectSpecialty(spec: Specialty): void {
        this.selectedSpecialty.set(spec);
        this.step.set(2);
        this.availability.set([]);
        this.selectedDate = '';
        this.selectedDoctor.set(null);
        this.selectedSlot.set(null);
    }

    loadAvailability(): void {
        const spec = this.selectedSpecialty();
        if (!spec || !this.selectedDate) return;

        this.loadingAvailability.set(true);
        this.error.set('');
        this.selectedDoctor.set(null);
        this.selectedSlot.set(null);

        this.api.getAvailability(spec.idEspecialidad, this.selectedDate).subscribe({
            next: (items) => {
                this.availability.set(items ?? []);
                this.step.set(3);
                this.loadingAvailability.set(false);
            },
            error: (err) => {
                this.loadingAvailability.set(false);
                this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al cargar disponibilidad.');
            }
        });
    }

    selectSlot(doc: Doctor, slot: AvailableSlot): void {
        if (slot.estado !== 'disponible') return;
        this.selectedDoctor.set(doc);
        this.selectedSlot.set(slot);
        this.step.set(4);
    }

    confirm(): void {
        const doc = this.selectedDoctor();
        const slot = this.selectedSlot();
        const specialty = this.selectedSpecialty();
        const patientId = this.auth.getUserId();

        if (!doc || !slot || !specialty || !patientId) {
            this.error.set('Faltan datos para agendar la cita.');
            return;
        }

        this.loading.set(true);
        this.error.set('');
        this.api.createAppointment({
            idPaciente: patientId,
            idMedico: doc.id,
            idEspecialidad: specialty.idEspecialidad,
            fecha: this.selectedDate,
            hora: slot.hora,
            metodoPago: this.paymentMethod,
            observacion: this.notes || undefined,
        }).subscribe({
            next: (res) => {
                this.loading.set(false);
                this.successMsg.set(res?.mensaje || 'Cita agendada exitosamente!');
                this.resetForm();
                setTimeout(() => this.router.navigate(['/tabs/appointments']), 800);
            },
            error: (err) => {
                this.loading.set(false);
                this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al agendar la cita.');
            }
        });
    }

    formatDate(date: string): string {
        if (!date) return 'Sin fecha';
        return new Date(`${date}T00:00:00`).toLocaleDateString('es-EC', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    }
}
