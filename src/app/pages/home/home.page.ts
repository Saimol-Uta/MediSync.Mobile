import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonButtons } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logOutOutline, calendarOutline, listOutline, documentTextOutline } from 'ionicons/icons';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Appointment, PatientInvoice } from '../../core/models/interfaces';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonButtons],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Club de Leones</ion-title>
        <ion-buttons slot="end">
          <ion-button fill="clear" class="medisync-icon-button" (click)="logout()" aria-label="Cerrar sesion">
            <ion-icon name="log-out-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="medisync-page">
      <div class="medisync-shell medisync-stack">
        <section class="medisync-hero">
          <div class="medisync-hero__header">
            <div class="medisync-avatar">{{ userInitials() }}</div>
            <div>
              <p class="medisync-eyebrow">Tu agenda clinica</p>
              <h1>Hola, {{ displayName() }}</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Revisa tus próximas citas, consulta tus facturas y agenda una nueva consulta sin salir de la app.</p>
          <div class="medisync-hero__actions">
            <ion-button class="medisync-action" routerLink="/tabs/book">Agendar cita</ion-button>
            <ion-button class="medisync-secondary" fill="outline" routerLink="/tabs/appointments">Ver citas</ion-button>
          </div>
          <div class="medisync-stat-grid">
            <article class="medisync-stat-card">
              <span>Próximas citas</span>
              <strong>{{ upcomingCount() }}</strong>
            </article>
            <article class="medisync-stat-card">
              <span>Facturas pendientes</span>
              <strong>{{ pendingInvoicesCount() }}</strong>
            </article>
          </div>
        </section>

        <section class="medisync-section">
          <div class="medisync-section__header">
            <div>
              <p class="medisync-section__eyebrow">Accesos rapidos</p>
              <h2 class="medisync-section__title">Lo mas usado</h2>
            </div>
          </div>
          <div class="medisync-quick-grid">
            <article class="medisync-quick-card">
              <ion-icon name="calendar-outline"></ion-icon>
              <strong>Agendar</strong>
              <span>Reserva una cita nueva en pocos pasos.</span>
              <ion-button fill="clear" routerLink="/tabs/book">Ir ahora</ion-button>
            </article>
            <article class="medisync-quick-card">
              <ion-icon name="list-outline"></ion-icon>
              <strong>Mis citas</strong>
              <span>Consulta el estado de tus turnos.</span>
              <ion-button fill="clear" routerLink="/tabs/appointments">Ver lista</ion-button>
            </article>
            <article class="medisync-quick-card">
              <ion-icon name="document-text-outline"></ion-icon>
              <strong>Facturas</strong>
              <span>Consulta tus pagos y estados.</span>
              <ion-button fill="clear" routerLink="/tabs/invoices">Ver facturas</ion-button>
            </article>
            <article class="medisync-quick-card">
              <ion-icon name="log-out-outline"></ion-icon>
              <strong>Salir</strong>
              <span>Cierra la sesión cuando termines.</span>
              <ion-button fill="clear" (click)="logout()">Cerrar sesión</ion-button>
            </article>
          </div>
        </section>

        <section class="medisync-section">
          <div class="medisync-section__header">
            <div>
              <p class="medisync-section__eyebrow">Proximas citas</p>
              <h2 class="medisync-section__title">Agenda confirmada</h2>
            </div>
            <span class="medisync-section__pill">{{ upcomingCount() }} activas</span>
          </div>
          <ion-card class="medisync-list-card">
            <ion-card-content>
              @if (appointments().length === 0) {
                <div class="medisync-empty-state">
                  <p>No tienes citas programadas.</p>
                  <ion-button class="medisync-action" routerLink="/tabs/book">Agendar la primera</ion-button>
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
                      </div>
                      <ion-badge class="medisync-status" color="primary">Próxima</ion-badge>
                    </article>
                  }
                </div>
              }
            </ion-card-content>
          </ion-card>
        </section>

        <section class="medisync-section">
          <div class="medisync-section__header">
            <div>
              <p class="medisync-section__eyebrow">Facturas recientes</p>
              <h2 class="medisync-section__title">Pagos y estados</h2>
            </div>
            <span class="medisync-section__pill">{{ invoiceCount() }} emitidas</span>
          </div>
          <ion-card class="medisync-list-card">
            <ion-card-content>
              @if (invoices().length === 0) {
                <div class="medisync-empty-state">
                  <p>No tienes facturas registradas.</p>
                  <ion-button class="medisync-action" routerLink="/tabs/book">Agendar una cita</ion-button>
                </div>
              } @else {
                <div class="medisync-list-stack">
                  @for (invoice of invoices(); track invoice.id) {
                    <article class="medisync-list-item">
                      <div class="medisync-list-item__icon">
                        <ion-icon name="document-text-outline"></ion-icon>
                      </div>
                      <div>
                        <h3>{{ invoice.numeroFactura }}</h3>
                        <p>{{ invoice.medico }}</p>
                        <small>{{ invoice.especialidad }}</small>
                        <small>{{ formatDate(invoice.fechaEmision) }} · {{ formatMoney(invoice.total) }}</small>
                      </div>
                      <ion-badge class="medisync-status" [color]="invoiceColor(invoice.estado)">{{ invoice.estado }}</ion-badge>
                    </article>
                  }
                </div>
              }
            </ion-card-content>
          </ion-card>
        </section>
      </div>
    </ion-content>
  `,
})
export class HomePage implements OnInit {
    appointments = signal<Appointment[]>([]);
    invoices = signal<PatientInvoice[]>([]);
    displayName = computed(() => this.auth.user()?.fullName || this.auth.getStoredUserName());
    userInitials = computed(() => this.displayName().split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'MS');
    upcomingCount = computed(() => this.appointments().length);
    invoiceCount = computed(() => this.invoices().length);
    pendingInvoicesCount = computed(() => this.invoices().filter(invoice => this.normalizeState(invoice.estado).includes('pendient')).length);

    constructor(public auth: AuthService, private api: ApiService) {
        addIcons({ logOutOutline, calendarOutline, listOutline, documentTextOutline });
    }

    ngOnInit(): void {
        this.loadData();
    }

    ionViewWillEnter(): void {
        this.loadData();
    }

    private loadData(): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) return;

        this.api.getAppointmentsByPaciente(idPaciente).subscribe(items => {
            this.appointments.set((items ?? []).slice(0, 5));
        });

        this.api.getInvoicesByPaciente(idPaciente).subscribe(items => {
            this.invoices.set((items ?? []).slice(0, 5));
        });
    }

    invoiceColor(estado: string): string {
        const normalized = this.normalizeState(estado);
        if (normalized.includes('anulad')) return 'danger';
        if (normalized.includes('pendient')) return 'warning';
        if (normalized.includes('pagad')) return 'success';
        return 'medium';
    }

    formatDate(value: string): string {
        return new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('es-EC', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }

    formatTime(value: string): string {
        return value.slice(0, 5);
    }

    formatMoney(value: number): string {
        return new Intl.NumberFormat('es-EC', {
            style: 'currency',
            currency: 'USD'
        }).format(value ?? 0);
    }

    normalizeState(value: string): string {
        return (value ?? '').toString().trim().toLowerCase();
    }

    logout(): void {
        this.auth.logout();
    }
}
