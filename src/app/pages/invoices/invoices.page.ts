import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonRefresher, IonRefresherContent, IonButtons } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { documentTextOutline } from 'ionicons/icons';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { PatientInvoice } from '../../core/models/interfaces';

@Component({
    selector: 'app-invoices',
    standalone: true,
    imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonRefresher, IonRefresherContent, IonButtons],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Facturas</ion-title>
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
              <p class="medisync-eyebrow">Facturación</p>
              <h1>Tus facturas y estados de pago.</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Consulta el comprobante asociado a cada cita y verifica si está pagado, pendiente o anulado.</p>
          <div class="medisync-stat-grid">
            <article class="medisync-stat-card">
              <span>Emitidas</span>
              <strong>{{ totalCount() }}</strong>
            </article>
            <article class="medisync-stat-card">
              <span>Pendientes</span>
              <strong>{{ pendingCount() }}</strong>
            </article>
          </div>
        </section>

        <ion-card class="medisync-list-card">
          <ion-card-content>
            @if (loading()) {
              <div class="medisync-empty-state">
                <p>Cargando facturas...</p>
              </div>
            } @else if (invoices().length === 0) {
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
      </div>
    </ion-content>
  `,
})
export class InvoicesPage implements OnInit {
    invoices = signal<PatientInvoice[]>([]);
    loading = signal(false);
    totalCount = computed(() => this.invoices().length);
    pendingCount = computed(() => this.invoices().filter(invoice => this.normalizeState(invoice.estado).includes('pendient')).length);

    constructor(private api: ApiService, private auth: AuthService) {
        addIcons({ documentTextOutline });
    }

    ngOnInit(): void {
        this.loadInvoices();
    }

    loadInvoices(): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) {
            this.invoices.set([]);
            return;
        }

        this.loading.set(true);
        this.api.getInvoicesByPaciente(idPaciente).subscribe({
            next: (items) => {
                this.invoices.set((items ?? []).slice().reverse());
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
            }
        });
    }

    refresh(event: any): void {
        const idPaciente = this.auth.getUserId();
        if (!idPaciente) {
            event.target.complete();
            return;
        }

        this.api.getInvoicesByPaciente(idPaciente).subscribe({
            next: (items) => {
                this.invoices.set((items ?? []).slice().reverse());
                event.target.complete();
            },
            error: () => event.target.complete()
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

    formatMoney(value: number): string {
        return new Intl.NumberFormat('es-EC', {
            style: 'currency',
            currency: 'USD'
        }).format(value ?? 0);
    }

    normalizeState(value: string): string {
        return (value ?? '').toString().trim().toLowerCase();
    }
}
