import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, IonRefresher, IonRefresherContent, IonButton, IonIcon, IonButtons, IonSpinner, IonDatetime, IonPopover } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendar, chevronBack, chevronForward, timeOutline, personOutline, medicalOutline } from 'ionicons/icons';
import { DoctorApiService, DoctorWeekAppointment } from '../../core/services/doctor-api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-doctor-agenda',
    standalone: true,
    imports: [CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonBadge, IonRefresher, IonRefresherContent, IonButton, IonIcon, IonButtons, IonSpinner, IonDatetime, IonPopover],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Mi Agenda</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="logout()" color="light">Salir</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="medisync-page">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="medisync-shell medisync-stack">
        <!-- Selector de Semana -->
        <section class="medisync-hero" style="padding-bottom: 1.5rem;">
          <div class="medisync-hero__header" style="align-items: center; justify-content: space-between;">
            <div>
              <p class="medisync-eyebrow">Visualización Semanal</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Agenda de Turnos</h1>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(255,255,255,0.15); padding: 0.6rem 1rem; border-radius: 20px; border: 1px solid rgba(255,255,255,0.2);">
            <ion-button fill="clear" color="light" (click)="navigateWeek(-7)" style="margin: 0;">
              <ion-icon name="chevron-back" slot="icon-only"></ion-icon>
            </ion-button>

            <div id="date-picker-trigger" style="color: white; font-weight: 700; font-size: 0.95rem; text-align: center; cursor: pointer; display: flex; align-items: center; gap: 0.5rem;">
              <ion-icon name="calendar"></ion-icon>
              <span>{{ formatWeekRange() }}</span>
            </div>

            <ion-popover trigger="date-picker-trigger" triggerAction="click" dismissOnSelect="false">
              <ng-template>
                <ion-datetime presentation="date" [value]="currentMondayDate()" (ionChange)="onDateSelected($event)"></ion-datetime>
              </ng-template>
            </ion-popover>

            <ion-button fill="clear" color="light" (click)="navigateWeek(7)" style="margin: 0;">
              <ion-icon name="chevron-forward" slot="icon-only"></ion-icon>
            </ion-button>
          </div>
        </section>

        <!-- Lista de Citas por Día -->
        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando agenda de la semana...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadWeekAppointments()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else {
          <div class="medisync-stack" style="gap: 1.5rem;">
            @for (day of weekDays(); track day.dateStr) {
              <div style="background: white; border-radius: 24px; padding: 1.2rem; border: 1px solid var(--medisync-border); box-shadow: var(--medisync-shadow);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem; border-bottom: 2px solid rgba(11,31,58,0.06); padding-bottom: 0.5rem;">
                  <h3 style="margin: 0; color: #0b1f3a; font-weight: 800; font-size: 1.1rem;">
                    {{ day.dayName }} <span style="font-weight: 500; color: var(--medisync-text-soft); font-size: 0.95rem;">({{ day.displayDate }})</span>
                  </h3>
                  <ion-badge color="light" style="font-size: 0.8rem; padding: 0.4rem 0.6rem; border-radius: 10px;">
                    {{ getAppointmentsForDate(day.dateStr).length }} turnos
                  </ion-badge>
                </div>

                @if (getAppointmentsForDate(day.dateStr).length === 0) {
                  <p style="margin: 0.5rem 0; color: var(--medisync-text-soft); font-style: italic; font-size: 0.9rem; text-align: center;">No hay turnos agendados para este día.</p>
                } @else {
                  <div style="display: flex; flex-direction: column; gap: 0.75rem;">
                    @for (apt of getAppointmentsForDate(day.dateStr); track apt.idCita) {
                      <div style="display: flex; flex-direction: column; gap: 0.4rem; padding: 0.9rem; background: rgba(241, 245, 249, 0.6); border-radius: 16px; border: 1px solid rgba(148, 163, 184, 0.1);">
                        <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                          <div style="display: flex; align-items: center; gap: 0.4rem; color: #0b1f3a; font-weight: 700; font-size: 0.95rem;">
                            <ion-icon name="time-outline" style="color: var(--ion-color-primary);"></ion-icon>
                            <span>{{ formatTime(apt.horaInicio) }} - {{ formatTime(apt.horaFin) }}</span>
                          </div>
                          <ion-badge [color]="getStatusColor(apt.estado)" style="text-transform: uppercase; font-size: 0.72rem; padding: 0.35rem 0.5rem; border-radius: 8px;">
                            {{ getStatusLabel(apt.estado) }}
                          </ion-badge>
                        </div>

                        <div style="display: flex; align-items: center; gap: 0.4rem; color: var(--medisync-text); font-size: 0.95rem; font-weight: 600; margin-top: 0.2rem;">
                          <ion-icon name="person-outline" style="color: var(--medisync-text-soft);"></ion-icon>
                          <span>{{ apt.paciente ? apt.paciente.nombres + ' ' + apt.paciente.apellidos : 'Paciente Bloqueado/Ocupado' }}</span>
                        </div>

                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.2rem;">
                          <span style="font-size: 0.8rem; background: rgba(11,31,58,0.08); color: #0b1f3a; padding: 0.2rem 0.5rem; border-radius: 6px; display: flex; align-items: center; gap: 0.25rem;">
                            <ion-icon name="medical-outline"></ion-icon>
                            {{ apt.especialidad }}
                          </span>
                          <span style="font-size: 0.8rem; background: rgba(22,163,74,0.08); color: #16a34a; padding: 0.2rem 0.5rem; border-radius: 6px;">
                            {{ apt.tipoConsulta || 'Consulta General' }}
                          </span>
                        </div>

                        @if (apt.observacion) {
                          <p style="margin: 0.3rem 0 0; font-size: 0.82rem; color: var(--medisync-text-soft); border-left: 3px solid rgba(11,31,58,0.2); padding-left: 0.5rem; font-style: italic;">
                            "{{ apt.observacion }}"
                          </p>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        }
      </div>
    </ion-content>
  `,
})
export class DoctorAgendaPage implements OnInit {
    currentMondayDate = signal<string>('');
    appointments = signal<DoctorWeekAppointment[]>([]);
    loading = signal(false);
    error = signal('');

    weekDays = computed(() => {
        const monday = this.currentMondayDate();
        if (!monday) return [];
        return this.getWeekDaysInfo(monday);
    });

    constructor(
        private doctorApi: DoctorApiService,
        private auth: AuthService
    ) {
        addIcons({ calendar, chevronBack, chevronForward, timeOutline, personOutline, medicalOutline });
    }

    ngOnInit(): void {
        this.currentMondayDate.set(this.getMondayDate());
        this.loadWeekAppointments();
    }

    getMondayDate(dateString?: string): string {
        const d = dateString ? new Date(`${dateString}T00:00:00`) : new Date();
        const day = d.getDay();
        // Adjust for Sunday, which is 0
        const diff = d.getDate() - day + (day === 0 ? -6 : 1);
        const monday = new Date(d.setDate(diff));
        return monday.toISOString().slice(0, 10);
    }

    getWeekDaysInfo(mondayStr: string) {
        const start = new Date(`${mondayStr}T00:00:00`);
        const days = [];
        const dayNames = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
        for (let i = 0; i < 7; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            const dateStr = d.toISOString().slice(0, 10);
            days.push({
                dateStr,
                dayName: dayNames[i],
                displayDate: d.toLocaleDateString('es-EC', { day: 'numeric', month: 'short' }),
            });
        }
        return days;
    }

    loadWeekAppointments(): void {
        const idMedico = this.auth.getUserId();
        const start = this.currentMondayDate();
        if (!idMedico || !start) return;

        this.loading.set(true);
        this.error.set('');
        this.doctorApi.getWeekAppointments(idMedico, start).subscribe({
            next: (data) => {
                this.appointments.set(data ?? []);
                this.loading.set(false);
            },
            error: (err) => {
                this.loading.set(false);
                this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener agenda semanal.');
            }
        });
    }

    getAppointmentsForDate(dateStr: string): DoctorWeekAppointment[] {
        return this.appointments().filter(a => a.fecha.slice(0, 10) === dateStr);
    }

    navigateWeek(days: number): void {
        const current = new Date(`${this.currentMondayDate()}T00:00:00`);
        current.setDate(current.getDate() + days);
        this.currentMondayDate.set(this.getMondayDate(current.toISOString().slice(0, 10)));
        this.loadWeekAppointments();
    }

    onDateSelected(event: any): void {
        const selected = event.detail.value;
        if (selected) {
            this.currentMondayDate.set(this.getMondayDate(selected.slice(0, 10)));
            this.loadWeekAppointments();
        }
    }

    formatWeekRange(): string {
        const monday = this.currentMondayDate();
        if (!monday) return 'Seleccionar Semana';
        const start = new Date(`${monday}T00:00:00`);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);

        const formatOptions: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short' };
        const startStr = start.toLocaleDateString('es-EC', formatOptions);
        const endStr = end.toLocaleDateString('es-EC', formatOptions);
        const year = start.getFullYear();

        return `${startStr} - ${endStr}, ${year}`;
    }

    formatTime(val: string): string {
        if (!val) return '';
        return val.slice(0, 5);
    }

    getStatusColor(estado: string): string {
        switch (estado) {
            case 'pendiente': return 'warning';
            case 'pendiente_pago': return 'tertiary';
            case 'ocupado': return 'primary';
            case 'atendido': return 'success';
            case 'bloqueado': return 'danger';
            case 'cancelado': return 'medium';
            case 'no_asistio': return 'danger';
            default: return 'medium';
        }
    }

    getStatusLabel(estado: string): string {
        switch (estado) {
            case 'pendiente': return 'Pendiente';
            case 'pendiente_pago': return 'Pend. Pago';
            case 'ocupado': return 'Ocupado';
            case 'atendido': return 'Atendido';
            case 'bloqueado': return 'Bloqueado';
            case 'cancelado': return 'Cancelado';
            case 'no_asistio': return 'No asistió';
            default: return estado;
        }
    }

    refresh(event: any): void {
        const idMedico = this.auth.getUserId();
        const start = this.currentMondayDate();
        if (!idMedico || !start) {
            event.target.complete();
            return;
        }
        this.doctorApi.getWeekAppointments(idMedico, start).subscribe({
            next: (data) => {
                this.appointments.set(data ?? []);
                event.target.complete();
            },
            error: () => event.target.complete()
        });
    }

    logout(): void {
        this.auth.logout();
    }
}
