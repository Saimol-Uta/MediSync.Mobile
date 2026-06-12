import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, IonRefresher, IonRefresherContent, IonCard, IonCardContent, IonButton, IonIcon, IonButtons } from '@ionic/angular/standalone';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { Appointment } from '../../core/models/interfaces';
import { addIcons } from 'ionicons';
import { calendarOutline, trashOutline } from 'ionicons/icons';

@Component({
    selector: 'app-my-appointments',
    standalone: true,
    imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, IonRefresher, IonRefresherContent, IonCard, IonCardContent, IonButton, IonIcon, IonButtons],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Mis Citas</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="medisync-page">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="medisync-shell medisync-stack">
        <section class="medisync-hero">
          <div class="medisync-hero__header">
            <div class="medisync-avatar">{{ totalCount() }}</div>
            <div>
              <p class="medisync-eyebrow">Historial de citas</p>
              <h1>Controla tus turnos desde un solo lugar.</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Consulta tus próximas citas y cancela cuando lo necesites.</p>
          <div class="medisync-stat-grid">
            <article class="medisync-stat-card">
              <span>Programadas</span>
              <strong>{{ totalCount() }}</strong>
            </article>
            <article class="medisync-stat-card">
              <span>Paciente</span>
              <strong>{{ userLabel() }}</strong>
            </article>
          </div>
        </section>

        <ion-card class="medisync-list-card">
          <ion-card-content>
            @if (loading()) {
              <div class="medisync-empty-state">
                <p>Cargando citas...</p>
              </div>
            } @else if (appointments().length === 0) {
              <div class="medisync-empty-state">
                <p>No tienes citas registradas.</p>
                <ion-button class="medisync-action" routerLink="/tabs/book">Agendar una cita</ion-button>
              </div>
            } @else {
              <div class="medisync-list-stack">
                @for (apt of appointments(); track apt.id) {
                  <article class="medisync-list-item">
                    <div class="medisync-list-item__icon">
                      <ion-icon name="calendar-outline"></ion-icon>
                    </div>
                    <div>
                      <h3>{{ apt.medico }}</h3>
                      <p>{{ apt.especialidad }}</p>
                      <small>{{ formatDate(apt.fecha) }} · {{ formatTime(apt.hora) }}</small>
                      <small>{{ apt.unidadMedica }}</small>
                      <small>{{ apt.ubicacion }}</small>
                    </div>
                    <div class="medisync-status">
                      <ion-badge color="primary">Próxima</ion-badge>
                      <ion-button class="medisync-secondary" fill="outline" color="danger" size="small" (click)="cancel(apt)">
                        <ion-icon slot="start" name="trash-outline"></ion-icon>
                        Cancelar
                      </ion-button>
                    </div>
                  </article>
                }
              </div>
            }
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
})
export class MyAppointmentsPage implements OnInit {
    appointments = signal<Appointment[]>([]);
    loading = signal(false);
    userLabel = computed(() => this.auth.getDisplayLabel());
    totalCount = computed(() => this.appointments().length);

    constructor(private api: ApiService, private auth: AuthService) {
        addIcons({ calendarOutline, trashOutline });
    }

    ngOnInit(): void { this.loadAppointments(); }

    ionViewWillEnter(): void {
        this.loadAppointments();
    }

    loadAppointments(): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) {
            this.appointments.set([]);
            return;
        }

        this.loading.set(true);
        this.api.getAppointmentsByPaciente(idPaciente).subscribe({
            next: (items) => {
                this.appointments.set((items ?? []).slice().reverse());
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
            }
        });
    }

    cancel(appointment: Appointment): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) return;

        if (!globalThis.confirm('¿Deseas cancelar esta cita?')) return;

        this.api.cancelAppointment(appointment.id, idPaciente).subscribe(() => {
            this.appointments.update(list => list.filter(item => item.id !== appointment.id));
        });
    }

    refresh(event: any): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) {
            event.target.complete();
            return;
        }

        this.api.getAppointmentsByPaciente(idPaciente).subscribe({
            next: (items) => {
                this.appointments.set((items ?? []).slice().reverse());
                event.target.complete();
            },
            error: () => event.target.complete()
        });
    }

    formatDate(fecha: string): string {
        return new Date(`${fecha.slice(0, 10)}T00:00:00`).toLocaleDateString('es-EC', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    formatTime(value: string): string {
        return value.slice(0, 5);
    }
}
