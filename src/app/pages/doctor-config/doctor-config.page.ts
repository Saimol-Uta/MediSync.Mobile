import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardContent, IonCardHeader, 
  IonCardTitle, IonButton, IonItem, IonToggle, IonInput, IonSelect, 
  IonSelectOption, IonIcon, IonButtons, IonSpinner, IonText 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { saveOutline, addOutline, trashOutline, settingsOutline } from 'ionicons/icons';
import { DoctorApiService, DoctorAgendaConfig, DoctorAgendaDay } from '../../core/services/doctor-api.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-doctor-config',
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, 
    IonCardContent, IonCardHeader, IonCardTitle, IonButton, IonItem, 
    IonToggle, IonInput, IonSelect, IonSelectOption, IonIcon, IonButtons, IonSpinner, IonText
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Configuración</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="medisync-page">
      <div class="medisync-shell medisync-stack">
        <section class="medisync-hero" style="padding-bottom: 1.5rem;">
          <div class="medisync-hero__header">
            <div>
              <p class="medisync-eyebrow">Horarios y Bloqueos</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Configurar Agenda</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Define tus días de atención, horas laborables y bloquea fechas específicas.</p>
        </section>

        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando configuración...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadConfig()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else {
          <div class="medisync-stack" style="gap: 1.5rem;">
            <!-- Horario Semanal -->
            <ion-card>
              <ion-card-header>
                <ion-card-title style="font-size: 1.15rem; font-weight: 700; color: #0b1f3a;">Días de Atención</ion-card-title>
              </ion-card-header>
              <ion-card-content style="padding-top: 0.5rem;">
                <div style="display: flex; flex-direction: column; gap: 1rem;">
                  @for (day of horarioSemana(); track day.key; let idx = $index) {
                    <div style="padding: 1rem; background: rgba(241, 245, 249, 0.6); border-radius: 16px; border: 1px solid rgba(148, 163, 184, 0.15);">
                      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                        <span style="font-weight: 700; font-size: 1rem; color: #0b1f3a; text-transform: capitalize;">{{ day.label }}</span>
                        <ion-toggle [checked]="day.activo" (ionChange)="toggleDay(idx, $event)" color="success"></ion-toggle>
                      </div>

                      @if (day.activo) {
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem; margin-top: 0.6rem;">
                          <ion-item style="--background: white; border-radius: 8px; font-size: 0.85rem;" lines="none">
                            <ion-input label="Inicio" labelPlacement="stacked" type="time" [(ngModel)]="day.inicio"></ion-input>
                          </ion-item>
                          <ion-item style="--background: white; border-radius: 8px; font-size: 0.85rem;" lines="none">
                            <ion-input label="Fin" labelPlacement="stacked" type="time" [(ngModel)]="day.fin"></ion-input>
                          </ion-item>
                        </div>
                        <div style="margin-top: 0.6rem;">
                          <ion-item style="--background: white; border-radius: 8px; font-size: 0.85rem;" lines="none">
                            <ion-select label="Duración de Cita" labelPlacement="stacked" [(ngModel)]="day.duracionTurnoMinutos" placeholder="Seleccionar">
                              <ion-select-option [value]="15">15 minutos</ion-select-option>
                              <ion-select-option [value]="30">30 minutos</ion-select-option>
                              <ion-select-option [value]="60">60 minutos</ion-select-option>
                            </ion-select>
                          </ion-item>
                        </div>
                      }
                    </div>
                  }
                </div>
              </ion-card-content>
            </ion-card>

            <!-- Bloqueos de Agenda -->
            <ion-card>
              <ion-card-header>
                <ion-card-title style="font-size: 1.15rem; font-weight: 700; color: #0b1f3a;">Fechas Bloqueadas</ion-card-title>
              </ion-card-header>
              <ion-card-content style="padding-top: 0.5rem;">
                <!-- Form para agregar bloqueo -->
                <div style="background: rgba(11,31,58,0.05); padding: 1rem; border-radius: 16px; margin-bottom: 1.2rem; display: flex; flex-direction: column; gap: 0.6rem;">
                  <span style="font-weight: 700; font-size: 0.85rem; color: #0b1f3a;">Agregar nuevo bloqueo</span>
                  <div style="display: grid; grid-template-columns: 1fr; gap: 0.5rem;">
                    <ion-item style="--background: white; border-radius: 8px;" lines="none">
                      <ion-input label="Fecha" labelPlacement="stacked" type="date" [(ngModel)]="newBlockDate"></ion-input>
                    </ion-item>
                    <ion-item style="--background: white; border-radius: 8px;" lines="none">
                      <ion-input label="Motivo/Razón" labelPlacement="stacked" type="text" [(ngModel)]="newBlockReason" placeholder="Ej. Congreso médico"></ion-input>
                    </ion-item>
                  </div>
                  <ion-button size="small" (click)="addBlock()" [disabled]="!newBlockDate || !newBlockReason.trim()" style="margin: 0.4rem 0 0;">
                    <ion-icon name="add-outline" slot="start"></ion-icon>
                    Agregar Bloqueo
                  </ion-button>
                </div>

                <!-- Lista de bloqueos actuales -->
                @if (bloqueosList().length === 0) {
                  <p style="margin: 0.5rem 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic; text-align: center;">No hay fechas bloqueadas actualmente.</p>
                } @else {
                  <div style="display: flex; flex-direction: column; gap: 0.6rem;">
                    @for (block of bloqueosList(); track block.fecha; let bIdx = $index) {
                      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.8rem; background: rgba(239,68,68,0.05); border-radius: 12px; border: 1px solid rgba(239,68,68,0.15);">
                        <div>
                          <strong style="color: #ef4444; font-size: 0.85rem;">{{ formatDate(block.fecha) }}</strong>
                          <p style="margin: 0.1rem 0 0; font-size: 0.82rem; color: var(--medisync-text-soft);">{{ block.motivo }}</p>
                        </div>
                        <ion-button color="danger" fill="clear" (click)="removeBlock(bIdx)" style="margin: 0;">
                          <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
                        </ion-button>
                      </div>
                    }
                  </div>
                }
              </ion-card-content>
            </ion-card>

            <!-- Acciones -->
            @if (savingError()) {
              <ion-text color="danger">
                <p style="text-align: center; font-weight: 600; font-size: 0.9rem;">{{ savingError() }}</p>
              </ion-text>
            }
            @if (successMessage()) {
              <ion-text color="success">
                <p style="text-align: center; font-weight: 600; font-size: 0.9rem;">{{ successMessage() }}</p>
              </ion-text>
            }

            <ion-button expand="block" (click)="saveConfig()" [disabled]="saving()" class="medisync-action" style="margin-bottom: 2rem;">
              @if (saving()) {
                <ion-spinner name="crescent"></ion-spinner>
              } @else {
                <ion-icon name="save-outline" slot="start"></ion-icon>
                Guardar Configuración
              }
            </ion-button>
          </div>
        }
      </div>
    </ion-content>
  `,
})
export class DoctorConfigPage implements OnInit {
  loading = signal(false);
  saving = signal(false);
  error = signal('');
  savingError = signal('');
  successMessage = signal('');

  horarioSemana = signal<DoctorAgendaDay[]>([]);
  bloqueosList = signal<{ fecha: string; motivo: string }[]>([]);

  // Form para nuevo bloqueo
  newBlockDate = '';
  newBlockReason = '';

  constructor(
    private doctorApi: DoctorApiService,
    private auth: AuthService
  ) {
    addIcons({ saveOutline, addOutline, trashOutline, settingsOutline });
  }

  ngOnInit(): void {
    this.loadConfig();
  }

  loadConfig(): void {
    const idMedico = this.auth.getUserId();
    if (!idMedico) return;

    this.loading.set(true);
    this.error.set('');
    this.doctorApi.getAgendaConfig(idMedico).subscribe({
      next: (config) => {
        // En caso de que horarioSemana sea null o vacío, proveer días por defecto
        const days = config.horarioSemana && config.horarioSemana.length > 0 
          ? config.horarioSemana 
          : this.getDefaultDays();
        
        this.horarioSemana.set(days);

        const blocks = config.bloqueos 
          ? Object.entries(config.bloqueos).map(([fecha, motivo]) => ({ fecha, motivo }))
          : [];
        this.bloqueosList.set(blocks);
        
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener configuración.');
      }
    });
  }

  getDefaultDays(): DoctorAgendaDay[] {
    const labels: Record<string, string> = {
      lun: 'Lunes', mar: 'Martes', mie: 'Miércoles', jue: 'Jueves', vie: 'Viernes', sab: 'Sábado', dom: 'Domingo'
    };
    return ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'].map(key => ({
      key: key as any,
      label: labels[key],
      activo: key !== 'sab' && key !== 'dom',
      inicio: '08:00',
      fin: '17:00',
      duracionTurnoMinutos: 30
    }));
  }

  toggleDay(index: number, event: any): void {
    const checked = event.detail.checked;
    this.horarioSemana.update(days => {
      const copy = [...days];
      copy[index] = {
        ...copy[index],
        activo: checked,
        // Si se activa y no tiene horario, proveer valores por defecto
        inicio: copy[index].inicio || '08:00',
        fin: copy[index].fin || '17:00',
        duracionTurnoMinutos: copy[index].duracionTurnoMinutos || 30
      };
      return copy;
    });
  }

  addBlock(): void {
    if (!this.newBlockDate || !this.newBlockReason.trim()) return;

    const exists = this.bloqueosList().some(b => b.fecha === this.newBlockDate);
    if (exists) {
      alert('Esta fecha ya se encuentra bloqueada.');
      return;
    }

    this.bloqueosList.update(list => [...list, { fecha: this.newBlockDate, motivo: this.newBlockReason.trim() }]);
    this.newBlockDate = '';
    this.newBlockReason = '';
  }

  removeBlock(index: number): void {
    this.bloqueosList.update(list => list.filter((_, i) => i !== index));
  }

  saveConfig(): void {
    const idMedico = this.auth.getUserId();
    if (!idMedico) return;

    this.saving.set(true);
    this.savingError.set('');
    this.successMessage.set('');

    // Preparar el record de bloqueos
    const bloqueosRecord: Record<string, string> = {};
    this.bloqueosList().forEach(b => {
      if (b.fecha && b.motivo.trim()) {
        bloqueosRecord[b.fecha] = b.motivo.trim();
      }
    });

    // Validar días activos
    const cleanedHorario = this.horarioSemana().map(day => {
      if (!day.activo) {
        return {
          ...day,
          inicio: null,
          fin: null
        };
      }
      return day;
    });

    const payload: DoctorAgendaConfig = {
      horarioSemana: cleanedHorario,
      bloqueos: bloqueosRecord
    };

    this.doctorApi.putAgendaConfig(idMedico, payload).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set('Configuración guardada exitosamente.');
        setTimeout(() => this.successMessage.set(''), 3000);
      },
      error: (err) => {
        this.saving.set(false);
        this.savingError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al guardar configuración.');
      }
    });
  }

  formatDate(fechaStr: string): string {
    if (!fechaStr) return '';
    return new Date(`${fechaStr}T00:00:00`).toLocaleDateString('es-EC', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }
}
