import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton, 
  IonIcon, IonButtons, IonSpinner, IonRefresher, IonRefresherContent, IonModal, 
  IonItem, IonInput, IonSelect, IonSelectOption, IonAlert 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, pencilOutline, trashOutline, closeOutline, personOutline, mailOutline, callOutline, homeOutline } from 'ionicons/icons';
import { AdminApiService, UpsertPatient } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-patients',
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButton, IonIcon, IonButtons, IonSpinner, IonRefresher, 
    IonRefresherContent, IonModal, IonItem, IonInput, IonSelect, IonSelectOption, 
    IonAlert
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Pacientes</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="openAddModal()">
            <ion-icon name="add-outline" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="medisync-page">
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div class="medisync-shell medisync-stack">
        <section class="medisync-hero" style="padding-bottom: 1.5rem;">
          <div class="medisync-hero__header">
            <div>
              <p class="medisync-eyebrow">Historial Clínico</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Pacientes</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Registra nuevos pacientes, actualiza su información personal y de contacto.</p>
        </section>

        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando pacientes...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadPatients()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else if (patients().length === 0) {
          <div class="medisync-empty-state">
            <p>No hay pacientes registrados.</p>
            <ion-button (click)="openAddModal()" class="medisync-action">Agregar Paciente</ion-button>
          </div>
        } @else {
          <div class="medisync-list-stack" style="gap: 1rem; margin-bottom: 2rem;">
            @for (pat of patients(); track pat.id) {
              <article class="medisync-list-item">
                <div class="medisync-list-item__icon">
                  <ion-icon name="person-outline"></ion-icon>
                </div>
                <div>
                  <h3>{{ getPatientName(pat) }}</h3>
                  <p style="font-size: 0.85rem; color: var(--medisync-text-soft); margin-top: 0.2rem;">
                    Cédula: {{ pat.cedula || pat.usuario?.cedula }}
                  </p>
                  <p style="font-size: 0.85rem; color: var(--medisync-text-soft);">
                    Tel: {{ pat.telefono || pat.usuario?.telefono || 'N/A' }}
                  </p>
                  @if (pat.correo || pat.usuario?.correo) {
                    <p style="font-size: 0.85rem; color: var(--medisync-text-soft); word-break: break-all;">
                      Correo: {{ pat.correo || pat.usuario?.correo }}
                    </p>
                  }
                  @if (pat.direccion || pat.usuario?.direccion) {
                    <p style="font-size: 0.82rem; color: var(--medisync-text-soft); word-break: break-word;">
                      Dir: {{ pat.direccion || pat.usuario?.direccion }}
                    </p>
                  }
                </div>

                <div class="medisync-status" style="flex-direction: row; gap: 0.4rem;">
                  <ion-button fill="clear" color="primary" (click)="openEditModal(pat)" style="margin: 0;">
                    <ion-icon name="pencil-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                  <ion-button fill="clear" color="danger" (click)="triggerDeleteAlert(pat)" style="margin: 0;">
                    <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                </div>
              </article>
            }
          </div>
        }
      </div>

      <!-- Modal: Crear/Editar Paciente -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>{{ isEditMode() ? 'Editar' : 'Registrar' }} Paciente</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeModal()">
                  <ion-icon name="close-outline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding medisync-page">
            <div class="medisync-stack" style="gap: 1rem; margin-top: 1rem; margin-bottom: 2rem;">
              
              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Cédula *" labelPlacement="stacked" [(ngModel)]="form.cedula" placeholder="Ej. 1712345678" [readonly]="isEditMode()"></ion-input>
              </ion-item>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem;">
                <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                  <ion-input label="Primer Nombre *" labelPlacement="stacked" [(ngModel)]="form.primerNombre" placeholder="Ej. Ana"></ion-input>
                </ion-item>
                <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                  <ion-input label="Segundo Nombre" labelPlacement="stacked" [(ngModel)]="form.segundoNombre" placeholder="Ej. Lucía"></ion-input>
                </ion-item>
              </div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem;">
                <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                  <ion-input label="Apellido Paterno *" labelPlacement="stacked" [(ngModel)]="form.apellidoPaterno" placeholder="Ej. Pérez"></ion-input>
                </ion-item>
                <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                  <ion-input label="Apellido Materno" labelPlacement="stacked" [(ngModel)]="form.apellidoMaterno" placeholder="Ej. Gómez"></ion-input>
                </ion-item>
              </div>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Fecha de Nacimiento" labelPlacement="stacked" type="date" [(ngModel)]="form.fechaNacimiento"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-select label="Género" labelPlacement="stacked" [(ngModel)]="form.genero" placeholder="Seleccione">
                  <ion-select-option value="M">Masculino</ion-select-option>
                  <ion-select-option value="F">Femenino</ion-select-option>
                  <ion-select-option value="O">Otro</ion-select-option>
                </ion-select>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Teléfono de Contacto *" labelPlacement="stacked" type="tel" [(ngModel)]="form.telefono" placeholder="Ej. 0991234567"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Correo Electrónico" labelPlacement="stacked" type="email" [(ngModel)]="form.correo" placeholder="paciente@medisync.local"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Dirección de Domicilio" labelPlacement="stacked" [(ngModel)]="form.direccion" placeholder="Calle N74 y Av. Eloy Alfaro"></ion-input>
              </ion-item>

              @if (submitError()) {
                <p style="color: var(--ion-color-danger); font-size: 0.85rem; text-align: center; margin: 0;">{{ submitError() }}</p>
              }

              <ion-button expand="block" (click)="savePatient()" [disabled]="submitting()" class="medisync-action">
                @if (submitting()) {
                  <ion-spinner name="crescent"></ion-spinner>
                } @else {
                  Guardar Paciente
                }
              </ion-button>
            </div>
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Alert De Confirmación para Borrar -->
      <ion-alert
        [isOpen]="isDeleteAlertOpen()"
        header="Confirmar Eliminación"
        [message]="deleteAlertMessage()"
        [buttons]="deleteAlertButtons"
        (didDismiss)="isDeleteAlertOpen.set(false)">
      </ion-alert>
    </ion-content>
  `
})
export class AdminPatientsPage implements OnInit {
  patients = signal<any[]>([]);
  loading = signal(false);
  error = signal('');

  // Form modal
  isModalOpen = signal(false);
  isEditMode = signal(false);
  selectedPatientId: number | null = null;
  submitting = signal(false);
  submitError = signal('');

  form: UpsertPatient = {
    cedula: '',
    primerNombre: '',
    segundoNombre: '',
    apellidoPaterno: '',
    apellidoMaterno: '',
    fechaNacimiento: '',
    genero: 'M',
    direccion: '',
    telefono: '',
    correo: ''
  };

  // Delete Alert
  isDeleteAlertOpen = signal(false);
  deleteAlertMessage = signal('');
  selectedPatientToDelete: any = null;
  deleteAlertButtons: any[] = [];

  constructor(private adminApi: AdminApiService) {
    addIcons({ addOutline, pencilOutline, trashOutline, closeOutline, personOutline, mailOutline, callOutline, homeOutline });
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.error.set('');
    this.adminApi.getPatients().subscribe({
      next: (data) => {
        const activePatients = (data ?? []).filter((p: any) => p.activo);
        this.patients.set(activePatients);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener pacientes.');
      }
    });
  }

  getPatientName(pat: any): string {
    if (pat.usuario) {
      return `${pat.usuario.nombres} ${pat.usuario.apellidos}`;
    }
    const names = [pat.primerNombre, pat.segundoNombre, pat.apellidoPaterno, pat.apellidoMaterno].filter(Boolean).join(' ');
    return names || pat.fullName || 'Paciente';
  }

  openAddModal(): void {
    this.isEditMode.set(false);
    this.selectedPatientId = null;
    this.form = {
      cedula: '',
      primerNombre: '',
      segundoNombre: '',
      apellidoPaterno: '',
      apellidoMaterno: '',
      fechaNacimiento: new Date().toISOString().slice(0, 10),
      genero: 'M',
      direccion: '',
      telefono: '',
      correo: ''
    };
    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  openEditModal(pat: any): void {
    this.isEditMode.set(true);
    this.selectedPatientId = pat.id;

    // Obtener nombres partidos si existen, o partir fullName
    let pName = pat.primerNombre || '';
    let sName = pat.segundoNombre || '';
    let aPat = pat.apellidoPaterno || '';
    let aMat = pat.apellidoMaterno || '';

    if (pat.usuario) {
      // Intentar rellenar a partir de usuario
      const uNombres = (pat.usuario.nombres || '').split(' ');
      const uApellidos = (pat.usuario.apellidos || '').split(' ');
      pName = uNombres[0] || '';
      sName = uNombres.slice(1).join(' ') || '';
      aPat = uApellidos[0] || '';
      aMat = uApellidos.slice(1).join(' ') || '';
    }

    this.form = {
      cedula: pat.cedula || pat.usuario?.cedula || '',
      primerNombre: pName,
      segundoNombre: sName,
      apellidoPaterno: aPat,
      apellidoMaterno: aMat,
      fechaNacimiento: pat.fechaNacimiento ? pat.fechaNacimiento.slice(0, 10) : pat.usuario?.fechaNacimiento ? pat.usuario.fechaNacimiento.slice(0, 10) : '',
      genero: pat.genero?.code || 'M',
      direccion: pat.direccion || pat.usuario?.direccion || '',
      telefono: pat.telefono || pat.usuario?.telefono || '',
      correo: pat.correo || pat.usuario?.correo || ''
    };

    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  savePatient(): void {
    const f = this.form;
    if (!f.cedula.trim() || !f.primerNombre.trim() || !f.apellidoPaterno.trim() || !f.telefono.trim()) {
      this.submitError.set('Los campos marcados con asterisco (*) son obligatorios.');
      return;
    }

    this.submitting.set(true);
    this.submitError.set('');

    const genderLabels: Record<string, string> = {
      'M': 'Masculino',
      'F': 'Femenino',
      'O': 'Otro'
    };

    const payload: UpsertPatient = {
      cedula: f.cedula.trim(),
      primerNombre: f.primerNombre.trim(),
      segundoNombre: f.segundoNombre?.trim() || undefined,
      apellidoPaterno: f.apellidoPaterno.trim(),
      apellidoMaterno: f.apellidoMaterno?.trim() || undefined,
      fechaNacimiento: f.fechaNacimiento ? f.fechaNacimiento : undefined,
      genero: f.genero ? { code: f.genero, name: genderLabels[f.genero] || 'Otro' } : undefined,
      direccion: f.direccion?.trim() || undefined,
      telefono: f.telefono.trim(),
      correo: f.correo?.trim() || undefined
    };

    const req$ = this.isEditMode() && this.selectedPatientId !== null
      ? this.adminApi.updatePatient(this.selectedPatientId, payload)
      : this.adminApi.createPatient(payload);

    req$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.closeModal();
        this.loadPatients();
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al guardar paciente.');
      }
    });
  }

  triggerDeleteAlert(pat: any): void {
    this.selectedPatientToDelete = pat;
    const name = this.getPatientName(pat);
    this.deleteAlertMessage.set(`¿Estás seguro de que deseas eliminar al paciente "${name}"? Esta acción no se puede deshacer.`);
    this.deleteAlertButtons = [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          this.deletePatient();
        }
      }
    ];
    this.isDeleteAlertOpen.set(true);
  }

  deletePatient(): void {
    const pat = this.selectedPatientToDelete;
    if (!pat) return;

    this.loading.set(true);
    this.adminApi.deletePatient(pat.id).subscribe({
      next: () => {
        this.loadPatients();
      },
      error: (err) => {
        this.loading.set(false);
        alert(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al eliminar paciente.');
      }
    });
  }

  refresh(event: any): void {
    this.adminApi.getPatients().subscribe({
      next: (data) => {
        const activePatients = (data ?? []).filter((p: any) => p.activo);
        this.patients.set(activePatients);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }
}
