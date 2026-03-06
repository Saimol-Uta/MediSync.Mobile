import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonSelect, IonSelectOption, IonTextarea, IonText, IonSpinner, IonChip } from '@ionic/angular/standalone';
import { ApiService } from '../../core/services/api.service';
import { Specialty, Doctor, AvailableDate, AvailableSlot } from '../../core/models/interfaces';

@Component({
    selector: 'app-book-appointment',
    standalone: true,
    imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonSelect, IonSelectOption, IonTextarea, IonText, IonSpinner, IonChip],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Agendar Cita</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (error()) { <ion-text color="danger"><p>{{ error() }}</p></ion-text> }
      @if (successMsg()) { <ion-text color="success"><p>{{ successMsg() }}</p></ion-text> }

      <!-- Step 1: Specialty -->
      <ion-card>
        <ion-card-header><ion-card-title>1. Especialidad</ion-card-title></ion-card-header>
        <ion-card-content>
          <ion-list>
            @for (spec of specialties(); track spec.id) {
              <ion-item [color]="selectedSpecialty()?.id === spec.id ? 'primary' : ''" (click)="selectSpecialty(spec)" button>
                <ion-label>{{ spec.name }}</ion-label>
              </ion-item>
            }
          </ion-list>
        </ion-card-content>
      </ion-card>

      <!-- Step 2: Date -->
      @if (step() >= 2) {
        <ion-card>
          <ion-card-header>
            <ion-card-title>2. Fecha</ion-card-title>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <ion-button size="small" fill="clear" (click)="changeMonth(-1)">Anterior</ion-button>
              <span>{{ monthNames[currentMonth() - 1] }} {{ currentYear() }}</span>
              <ion-button size="small" fill="clear" (click)="changeMonth(1)">Siguiente</ion-button>
            </div>
          </ion-card-header>
          <ion-card-content>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              @for (d of availableDates(); track d.date) {
                <ion-chip [color]="selectedDate() === d.date ? 'primary' : 'medium'" (click)="selectDate(d.date)">
                  <ion-label>{{ d.date.slice(8, 10) }} ({{ d.availableSlots }})</ion-label>
                </ion-chip>
              }
              @if (availableDates().length === 0) {
                <p>No hay fechas disponibles.</p>
              }
            </div>
          </ion-card-content>
        </ion-card>
      }

      <!-- Step 3: Doctor + Slot -->
      @if (step() >= 3) {
        <ion-card>
          <ion-card-header><ion-card-title>3. Medico y Horario</ion-card-title></ion-card-header>
          <ion-card-content>
            <ion-list>
              @for (doc of doctors(); track doc.id) {
                <ion-item [color]="selectedDoctor()?.id === doc.id ? 'primary' : ''" (click)="selectDoctor(doc)" button>
                  <ion-label>
                    <h2>{{ doc.fullName }}</h2>
                    <p>{{ doc.specialtyName }} - \${{ doc.consultationCost.toFixed(2) }}</p>
                  </ion-label>
                </ion-item>
              }
            </ion-list>

            @if (selectedDoctor()) {
              <h3>Horarios:</h3>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                @for (slot of availableSlots(); track slot.startTime) {
                  @if (slot.isAvailable) {
                    <ion-chip [color]="selectedSlot()?.startTime === slot.startTime ? 'primary' : 'medium'" (click)="selectSlot(slot)">
                      <ion-label>{{ slot.startTime.slice(0, 5) }} - {{ slot.endTime.slice(0, 5) }}</ion-label>
                    </ion-chip>
                  } @else {
                    <ion-chip color="light">
                      <ion-label>Ocupado</ion-label>
                    </ion-chip>
                  }
                }
              </div>
            }
          </ion-card-content>
        </ion-card>
      }

      <!-- Step 4: Confirm -->
      @if (step() >= 4) {
        <ion-card>
          <ion-card-header><ion-card-title>4. Confirmar</ion-card-title></ion-card-header>
          <ion-card-content>
            <p><strong>Especialidad:</strong> {{ selectedSpecialty()?.name }}</p>
            <p><strong>Medico:</strong> {{ selectedDoctor()?.fullName }}</p>
            <p><strong>Fecha:</strong> {{ selectedDate() }}</p>
            <p><strong>Hora:</strong> {{ selectedSlot()?.startTime?.slice(0, 5) }} - {{ selectedSlot()?.endTime?.slice(0, 5) }}</p>
            <p><strong>Costo:</strong> \${{ selectedDoctor()?.consultationCost?.toFixed(2) }}</p>

            <ion-item>
              <ion-select label="Metodo de Pago" [(ngModel)]="paymentMethod">
                <ion-select-option value="Efectivo">Efectivo</ion-select-option>
                <ion-select-option value="Tarjeta de Credito">Tarjeta de Credito</ion-select-option>
                <ion-select-option value="Tarjeta de Debito">Tarjeta de Debito</ion-select-option>
                <ion-select-option value="Transferencia">Transferencia</ion-select-option>
              </ion-select>
            </ion-item>
            <ion-item>
              <ion-textarea label="Notas" [(ngModel)]="notes" placeholder="Motivo de consulta (opcional)"></ion-textarea>
            </ion-item>

            <ion-button expand="block" (click)="confirm()" [disabled]="loading()" class="ion-margin-top">
              @if (loading()) { <ion-spinner name="crescent"></ion-spinner> } @else { Confirmar y Pagar }
            </ion-button>
          </ion-card-content>
        </ion-card>
      }
    </ion-content>
  `,
})
export class BookAppointmentPage implements OnInit {
    step = signal(1);
    specialties = signal<Specialty[]>([]);
    selectedSpecialty = signal<Specialty | null>(null);
    availableDates = signal<AvailableDate[]>([]);
    selectedDate = signal('');
    doctors = signal<Doctor[]>([]);
    selectedDoctor = signal<Doctor | null>(null);
    availableSlots = signal<AvailableSlot[]>([]);
    selectedSlot = signal<AvailableSlot | null>(null);
    paymentMethod = 'Efectivo';
    notes = '';
    error = signal('');
    successMsg = signal('');
    loading = signal(false);
    currentYear = signal(new Date().getFullYear());
    currentMonth = signal(new Date().getMonth() + 1);
    monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    constructor(private api: ApiService, private router: Router) { }

    ngOnInit(): void {
        this.api.getSpecialties().subscribe(res => {
            if (res.success) this.specialties.set(res.data);
        });
    }

    selectSpecialty(spec: Specialty): void {
        this.selectedSpecialty.set(spec);
        this.step.set(2);
        this.loadDates();
    }

    changeMonth(delta: number): void {
        let m = this.currentMonth() + delta;
        let y = this.currentYear();
        if (m > 12) { m = 1; y++; }
        if (m < 1) { m = 12; y--; }
        this.currentMonth.set(m);
        this.currentYear.set(y);
        this.loadDates();
    }

    loadDates(): void {
        const spec = this.selectedSpecialty();
        if (!spec) return;
        this.api.getAvailableDates(spec.id, this.currentYear(), this.currentMonth()).subscribe(res => {
            if (res.success) this.availableDates.set(res.data);
        });
    }

    selectDate(date: string): void {
        this.selectedDate.set(date);
        this.step.set(3);
        this.api.getDoctors(this.selectedSpecialty()!.id).subscribe(res => {
            if (res.success) this.doctors.set(res.data);
        });
    }

    selectDoctor(doc: Doctor): void {
        this.selectedDoctor.set(doc);
        this.api.getAvailableSlots(doc.id, this.selectedDate()).subscribe(res => {
            if (res.success) this.availableSlots.set(res.data);
        });
    }

    selectSlot(slot: AvailableSlot): void {
        this.selectedSlot.set(slot);
        this.step.set(4);
    }

    confirm(): void {
        const doc = this.selectedDoctor();
        const slot = this.selectedSlot();
        if (!doc || !slot) return;
        this.loading.set(true);
        this.error.set('');
        this.api.createAppointment({
            doctorId: doc.id,
            appointmentDate: this.selectedDate(),
            startTime: slot.startTime,
            endTime: slot.endTime,
            paymentMethod: this.paymentMethod,
            notes: this.notes || undefined
        }).subscribe({
            next: (res) => {
                this.loading.set(false);
                if (res.success) {
                    this.successMsg.set('Cita agendada exitosamente!');
                    setTimeout(() => this.router.navigate(['/tabs/appointments']), 2000);
                } else {
                    this.error.set(res.message);
                }
            },
            error: (err) => {
                this.loading.set(false);
                this.error.set(err.error?.message || 'Error al agendar la cita.');
            }
        });
    }
}
