import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonCardHeader, 
  IonCardTitle, IonButtons, IonButton, IonSpinner, IonIcon, IonRefresher, IonRefresherContent, 
  IonGrid, IonRow, IonCol, IonBadge, IonList, IonItem, IonLabel 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barChartOutline, cashOutline, listOutline, starOutline, logOutOutline, statsChartOutline } from 'ionicons/icons';
import { AdminApiService, DashboardResponse } from '../../core/services/admin-api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, 
    IonCardContent, IonCardHeader, IonCardTitle, IonButtons, IonButton, IonSpinner, 
    IonIcon, IonRefresher, IonRefresherContent, IonGrid, IonRow, IonCol, IonBadge, 
    IonList, IonItem, IonLabel
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Dashboard Admin</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="logout()" color="light">
            <ion-icon name="log-out-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="medisync-page">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="medisync-shell medisync-stack">
        <!-- Hero section -->
        <section class="medisync-hero" style="padding-bottom: 1.5rem;">
          <div class="medisync-hero__header">
            <div>
              <p class="medisync-eyebrow">Panel de Control</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Resumen de la Clínica</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Monitorea el estado de las citas, especialidades más demandadas y los ingresos acumulados.</p>
        </section>

        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando información del dashboard...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadDashboard()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else if (data()) {
          <div class="medisync-stack" style="gap: 1.5rem; margin-bottom: 2rem;">
            
            <!-- Cards de Citas por Estado -->
            <ion-card>
              <ion-card-header style="display: flex; flex-direction: row; align-items: center; gap: 0.5rem; padding-bottom: 0;">
                <ion-icon name="stats-chart-outline" style="font-size: 1.4rem; color: var(--ion-color-primary);"></ion-icon>
                <ion-card-title style="font-size: 1.1rem; font-weight: 700; color: #0b1f3a; margin: 0;">Estado de Citas</ion-card-title>
              </ion-card-header>
              <ion-card-content style="padding-top: 1rem;">
                @if (data()!.citasPorEstado.length === 0) {
                  <p style="font-style: italic; text-align: center; margin: 0;">No hay datos de citas.</p>
                } @else {
                  <ion-grid style="padding: 0;">
                    <ion-row style="margin: -0.5rem;">
                      @for (item of data()!.citasPorEstado; track item.codigo) {
                        <ion-col size="6" style="padding: 0.5rem;">
                          <div style="background: rgba(241, 245, 249, 0.6); padding: 0.9rem; border-radius: 16px; border: 1px solid rgba(148, 163, 184, 0.15); text-align: center;">
                            <span style="font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--medisync-text-soft); font-weight: 600; display: block; margin-bottom: 0.3rem;">
                              {{ item.etiqueta }}
                            </span>
                            <strong style="font-size: 1.6rem; color: #0b1f3a; font-weight: 800;">
                              {{ item.cantidad }}
                            </strong>
                          </div>
                        </ion-col>
                      }
                    </ion-row>
                  </ion-grid>
                }
              </ion-card-content>
            </ion-card>

            <!-- Especialidades Más Solicitadas -->
            <ion-card>
              <ion-card-header style="display: flex; flex-direction: row; align-items: center; gap: 0.5rem; padding-bottom: 0;">
                <ion-icon name="bar-chart-outline" style="font-size: 1.4rem; color: var(--ion-color-primary);"></ion-icon>
                <ion-card-title style="font-size: 1.1rem; font-weight: 700; color: #0b1f3a; margin: 0;">Especialidades Demandadas</ion-card-title>
              </ion-card-header>
              <ion-card-content style="padding-top: 0.5rem;">
                @if (data()!.especialidadesMasSolicitadas.length === 0) {
                  <p style="font-style: italic; text-align: center; margin: 0.5rem 0;">No hay datos de especialidades.</p>
                } @else {
                  <ion-list lines="none" style="background: transparent; padding: 0;">
                    @for (spec of data()!.especialidadesMasSolicitadas; track spec.nombre; let idx = $index) {
                      <ion-item style="--background: transparent; --padding-start: 0; margin-bottom: 0.2rem;">
                        <ion-badge slot="start" color="primary" style="border-radius: 8px; font-weight: 700; padding: 0.4rem 0.5rem;">
                          #{{ idx + 1 }}
                        </ion-badge>
                        <ion-label>
                          <h2 style="font-size: 0.95rem; font-weight: 700; color: var(--medisync-text); margin: 0;">{{ spec.nombre }}</h2>
                          <p style="margin: 0.15rem 0 0; font-size: 0.8rem; color: var(--medisync-text-soft);">{{ spec.cantidad }} citas agendadas</p>
                        </ion-label>
                      </ion-item>
                    }
                  </ion-list>
                }
              </ion-card-content>
            </ion-card>

            <!-- Ingresos Mensuales -->
            <ion-card>
              <ion-card-header style="display: flex; flex-direction: row; align-items: center; gap: 0.5rem; padding-bottom: 0;">
                <ion-icon name="cash-outline" style="font-size: 1.4rem; color: var(--ion-color-primary);"></ion-icon>
                <ion-card-title style="font-size: 1.1rem; font-weight: 700; color: #0b1f3a; margin: 0;">Ingresos Mensuales</ion-card-title>
              </ion-card-header>
              <ion-card-content style="padding-top: 0.5rem;">
                @if (data()!.ingresosMensuales.length === 0) {
                  <p style="font-style: italic; text-align: center; margin: 0.5rem 0;">No hay registros de ingresos.</p>
                } @else {
                  <div style="display: flex; flex-direction: column; gap: 0.75rem; margin-top: 0.5rem;">
                    @for (ing of data()!.ingresosMensuales; track ing.etiqueta) {
                      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.8rem 1rem; background: rgba(22, 163, 74, 0.05); border-radius: 14px; border: 1px solid rgba(22, 163, 74, 0.12);">
                        <span style="font-weight: 700; color: var(--medisync-text); font-size: 0.92rem; text-transform: capitalize;">{{ ing.etiqueta }}</span>
                        <strong style="color: #16a34a; font-size: 1.05rem; font-weight: 800;">
                          {{ ing.monto | currency:'USD':'symbol':'1.2-2' }}
                        </strong>
                      </div>
                    }
                  </div>
                }
              </ion-card-content>
            </ion-card>

          </div>
        }
      </div>
    </ion-content>
  `
})
export class AdminDashboardPage implements OnInit {
  data = signal<DashboardResponse | null>(null);
  loading = signal(false);
  error = signal('');

  constructor(
    private adminApi: AdminApiService,
    private auth: AuthService
  ) {
    addIcons({ barChartOutline, cashOutline, listOutline, starOutline, logOutOutline, statsChartOutline });
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading.set(true);
    this.error.set('');
    this.adminApi.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al cargar datos del dashboard.');
      }
    });
  }

  refresh(event: any): void {
    this.adminApi.getDashboard().subscribe({
      next: (res) => {
        this.data.set(res);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }

  logout(): void {
    this.auth.logout();
  }
}
