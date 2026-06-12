import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonRefresher, IonRefresherContent, IonButtons, IonModal, IonToast, IonSpinner } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { documentTextOutline, closeOutline, downloadOutline } from 'ionicons/icons';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { PatientInvoice } from '../../core/models/interfaces';
import { PdfService } from '../../core/services/pdf.service';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { FileOpener } from '@capacitor-community/file-opener';

@Component({
    selector: 'app-invoices',
    standalone: true,
    imports: [RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonButton, IonBadge, IonIcon, IonRefresher, IonRefresherContent, IonButtons, IonModal, IonToast, IonSpinner],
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
                  <article class="medisync-list-item" (click)="openDetail(invoice)" style="cursor: pointer;">
                    <div class="medisync-list-item__icon">
                      <ion-icon name="document-text-outline"></ion-icon>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 2px;">
                      <h3>{{ invoice.numeroFactura }}</h3>
                      <p>{{ invoice.medico }}</p>
                      <small>{{ invoice.especialidad }}</small>
                      <small>{{ formatDate(invoice.fechaEmision) }} · {{ formatMoney(invoice.total) }}</small>
                      @if (!canDownload(invoice)) {
                        <span style="font-size: 0.75rem; margin-top: 4px; color: var(--medisync-text-soft);">
                          @if (invoice.anulada || normalizeState(invoice.estado).includes('anulad')) {
                            Factura anulada.
                          } @else {
                            La factura estará disponible para descarga cuando el pago sea confirmado.
                          }
                        </span>
                      }
                    </div>
                    <div class="medisync-status">
                      <ion-badge [color]="invoiceColor(invoice.estado)">{{ invoice.estado }}</ion-badge>
                      <div style="display: flex; gap: 6px; margin-top: 4px; align-items: center;">
                        <ion-button class="medisync-secondary" fill="outline" size="small" style="margin: 0; --padding-start: 8px; --padding-end: 8px; height: 28px;" (click)="openDetail(invoice); $event.stopPropagation()">
                          Ver detalle
                        </ion-button>
                        <ion-button class="medisync-action" size="small" style="margin: 0; height: 28px;" [disabled]="!canDownload(invoice) || isDownloading()" (click)="downloadPdf(invoice); $event.stopPropagation()">
                          @if (isDownloading()) {
                            <ion-spinner name="crescent" slot="icon-only" style="width:18px;height:18px;"></ion-spinner>
                          } @else {
                            <ion-icon slot="icon-only" name="download-outline"></ion-icon>
                          }
                        </ion-button>
                      </div>
                    </div>
                  </article>
                }
              </div>
            }
          </ion-card-content>
        </ion-card>
      </div>

      <!-- Modal: Detalle de Factura -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>Detalle de Factura</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeModal()">
                  <ion-icon name="close-outline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding medisync-page">
            @if (selectedInvoice()) {
              <div class="medisync-stack" style="gap: 1.2rem; margin-top: 1rem;">
                <div class="medisync-field-item" style="padding: 1.1rem; display: flex; flex-direction: column; gap: 0.85rem; background: var(--medisync-surface-strong);">
                  <div style="display: flex; justify-content: space-between; align-items: center;">
                    <span style="font-weight: 800; font-size: 1.15rem; color: var(--medisync-text);">Factura {{ selectedInvoice()?.numeroFactura }}</span>
                    <ion-badge [color]="invoiceColor(selectedInvoice()?.estado ?? '')">{{ selectedInvoice()?.estado }}</ion-badge>
                  </div>
                  <div style="border-bottom: 1px solid var(--medisync-border); margin: 0.2rem 0;"></div>
                  
                  <div class="medisync-summary-grid">
                    <div class="medisync-summary-item">
                      <span>Fecha</span>
                      <strong>{{ formatDate(selectedInvoice()?.fechaEmision ?? '') }}</strong>
                    </div>
                    <div class="medisync-summary-item">
                      <span>Total</span>
                      <strong>{{ formatMoney(selectedInvoice()?.total ?? 0) }}</strong>
                    </div>
                    <div class="medisync-summary-item">
                      <span>Estado</span>
                      <strong [style.color]="invoiceColor(selectedInvoice()?.estado ?? '') === 'success' ? 'var(--ion-color-success)' : (invoiceColor(selectedInvoice()?.estado ?? '') === 'warning' ? 'var(--ion-color-warning)' : 'var(--ion-color-danger)')">
                        {{ selectedInvoice()?.anulada ? 'Anulada' : selectedInvoice()?.estado }}
                      </strong>
                    </div>
                  </div>
                </div>

                <div class="medisync-field-item" style="padding: 1.1rem; display: flex; flex-direction: column; gap: 0.85rem; background: var(--medisync-surface-strong);">
                  <div>
                    <span style="font-size: 0.82rem; color: var(--medisync-text-soft); display: block;">Médico</span>
                    <strong style="font-size: 1rem; color: var(--medisync-text);">{{ selectedInvoice()?.medico }}</strong>
                  </div>
                  <div>
                    <span style="font-size: 0.82rem; color: var(--medisync-text-soft); display: block;">Especialidad</span>
                    <strong style="font-size: 1rem; color: var(--medisync-text);">{{ selectedInvoice()?.especialidad }}</strong>
                  </div>
                </div>

                @if (!canDownload(selectedInvoice())) {
                  <div class="medisync-demo-card" style="margin: 0; background: rgba(var(--ion-color-warning-rgb, 251, 206, 7), 0.1); border-color: rgba(var(--ion-color-warning-rgb, 251, 206, 7), 0.3);">
                    @if (selectedInvoice()?.anulada || normalizeState(selectedInvoice()?.estado ?? '').includes('anulad')) {
                      <p style="margin: 0; color: var(--ion-color-danger); font-weight: 700;">Factura anulada.</p>
                    } @else {
                      <p style="margin: 0; color: var(--medisync-text-soft);">La factura estará disponible para descarga cuando el pago sea confirmado.</p>
                    }
                  </div>
                }

                <ion-button expand="block" class="medisync-action" [disabled]="!canDownload(selectedInvoice()) || isDownloading()" (click)="downloadPdf(selectedInvoice()!)">
                  @if (isDownloading()) {
                    <ion-spinner name="crescent" slot="start"></ion-spinner>
                    Generando PDF...
                  } @else {
                    <ion-icon slot="start" name="download-outline"></ion-icon>
                    Descargar PDF
                  }
                </ion-button>
              </div>
            }
          </ion-content>
        </ng-template>
      </ion-modal>

      <ion-toast [isOpen]="isToastOpen()" [message]="toastMessage()" duration="5000" position="top" (didDismiss)="isToastOpen.set(false)"></ion-toast>
    </ion-content>
  `,
})
export class InvoicesPage implements OnInit {
    invoices = signal<PatientInvoice[]>([]);
    loading = signal(false);
    totalCount = computed(() => this.invoices().length);
    pendingCount = computed(() => this.invoices().filter(invoice => this.normalizeState(invoice.estado).includes('pendient')).length);

    isModalOpen = signal(false);
    selectedInvoice = signal<PatientInvoice | null>(null);
    isToastOpen = signal(false);
    toastMessage = signal('');
    isDownloading = signal(false);

    constructor(
        private api: ApiService,
        private auth: AuthService,
        private pdfService: PdfService
    ) {
        addIcons({ documentTextOutline, closeOutline, downloadOutline });
    }

    ngOnInit(): void {
        this.loadInvoices();
    }

    ionViewWillEnter(): void {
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

    openDetail(invoice: PatientInvoice): void {
        this.selectedInvoice.set(invoice);
        this.isModalOpen.set(true);
    }

    closeModal(): void {
        this.isModalOpen.set(false);
        this.selectedInvoice.set(null);
    }

    canDownload(invoice: PatientInvoice | null): boolean {
        if (!invoice) return false;
        const normalized = this.normalizeState(invoice.estado);
        if (normalized.includes('pendient')) return false;
        if (invoice.anulada === true || normalized.includes('anulad')) return false;
        return normalized.includes('pagad');
    }

    // Helper: siempre fuerza false→true para que Angular detecte el cambio
    private showToast(msg: string): void {
        this.isToastOpen.set(false);
        this.toastMessage.set(msg);
        // micro-tick para que la señal false se procese antes de volver a true
        setTimeout(() => this.isToastOpen.set(true), 50);
    }

    async downloadPdf(invoice: PatientInvoice): Promise<void> {
        if (!this.canDownload(invoice)) {
            this.showToast('La factura no está disponible para descarga.');
            return;
        }

        this.isDownloading.set(true);

        try {
            const patientName = this.auth.getStoredUserName();
            const pdf = this.pdfService.generarFacturaPdf(invoice, patientName);
            const fileName = `Factura-${invoice.numeroFactura}.pdf`;

            if (Capacitor.isNativePlatform()) {
                // Obtener base64 con timeout de 15 s
                const base64 = await Promise.race([
                    pdf.getBase64(),
                    new Promise<string>((_, reject) =>
                        setTimeout(() => reject(new Error('Tiempo agotado (15s) al generar el PDF')), 15000)
                    )
                ]);

                // Escribir en Cache — no requiere permisos en ninguna versión de Android
                const result = await Filesystem.writeFile({
                    path: fileName,
                    data: base64,
                    directory: Directory.Cache,
                    recursive: true,
                });

                // Abrir el visor de PDF nativo
                await FileOpener.open({
                    filePath: result.uri,
                    contentType: 'application/pdf',
                });

                this.isDownloading.set(false);
                this.showToast('PDF abierto correctamente.');

            } else {
                pdf.download(fileName);
                this.isDownloading.set(false);
                this.showToast('PDF descargado correctamente.');
            }

        } catch (err: any) {
            console.error('[PDF] Error:', err);
            this.isDownloading.set(false);
            this.showToast('Error: ' + (err?.message ?? 'No se pudo generar el PDF'));
        }
    }
}
