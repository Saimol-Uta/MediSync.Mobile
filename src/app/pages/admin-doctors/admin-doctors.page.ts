import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton, 
  IonIcon, IonButtons, IonSpinner, IonRefresher, IonRefresherContent, IonModal, 
  IonItem, IonInput, IonSelect, IonSelectOption, IonAlert 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, pencilOutline, trashOutline, closeOutline, peopleOutline, medicalOutline, addCircleOutline, trashBinOutline } from 'ionicons/icons';
import { AdminApiService, UpsertDoctor } from '../../core/services/admin-api.service';

interface DoctorSpecialtyForm {
  idEspecialidad: number;
  precio: number;
  selectedDays: string[]; // ['lun', 'mar', ...]
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
}

@Component({
  selector: 'app-admin-doctors',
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
        <ion-title style="padding-inline-start: 8px;">Médicos</ion-title>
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
              <p class="medisync-eyebrow">Personal de Salud</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Médicos</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Registra nuevos profesionales, edita sus consultorios, especialidades y horarios.</p>
        </section>

        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando médicos...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadDoctors()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else if (doctors().length === 0) {
          <div class="medisync-empty-state">
            <p>No hay médicos registrados.</p>
            <ion-button (click)="openAddModal()" class="medisync-action">Agregar Médico</ion-button>
          </div>
        } @else {
          <div class="medisync-list-stack" style="gap: 1rem; margin-bottom: 2rem;">
            @for (doc of doctors(); track doc.id) {
              <article class="medisync-list-item" style="flex-direction: column; align-items: stretch; gap: 0.8rem;">
                <div style="display: flex; align-items: center; width: 100%; gap: 1.1rem;">
                  <div class="medisync-list-item__icon">
                    <ion-icon name="people-outline"></ion-icon>
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <h3>Dr. {{ doc.nombre || doc.fullName || doc.usuario?.nombres + ' ' + doc.usuario?.apellidos }}</h3>
                    <p style="font-size: 0.85rem; color: var(--medisync-text-soft); margin-top: 0.2rem;">
                      Cédula: {{ doc.cedula || doc.usuario?.cedula }}
                    </p>
                    @if (doc.licenciaProfesional || doc.licencia) {
                      <p style="font-size: 0.85rem; color: var(--medisync-text-soft);">
                        Licencia: {{ doc.licenciaProfesional || doc.licencia }}
                      </p>
                    }
                    <p style="font-size: 0.85rem; color: var(--medisync-text-soft);">
                      Tel: {{ doc.telefono || doc.usuario?.telefono }}
                    </p>
                    <p style="font-size: 0.85rem; color: var(--medisync-text-soft); word-break: break-all;">
                      Correo: {{ doc.correo || doc.usuario?.correo }}
                    </p>
                    @if (doc.consultorioPrincipal || doc.consultorio) {
                      <p style="font-size: 0.85rem; color: var(--medisync-text-soft); font-weight: 600;">
                        Consultorio: {{ doc.consultorioPrincipal || doc.consultorio }}
                      </p>
                    }
                  </div>

                  <div class="medisync-status" style="flex-direction: row; gap: 0.4rem;">
                    <ion-button fill="clear" color="primary" (click)="openEditModal(doc)" style="margin: 0;">
                      <ion-icon name="pencil-outline" slot="icon-only"></ion-icon>
                    </ion-button>
                    <ion-button fill="clear" color="danger" (click)="triggerDeleteAlert(doc)" style="margin: 0;">
                      <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
                    </ion-button>
                  </div>
                </div>

                <!-- Specialties tags -->
                @if (doc.especialidad && doc.especialidad.length > 0) {
                  <div style="border-top: 1px solid rgba(0,0,0,0.06); padding-top: 0.5rem; width: 100%; display: flex; flex-wrap: wrap; gap: 0.4rem;">
                    @for (esp of doc.especialidad; track esp.idEspecialidad) {
                      <span style="font-size: 0.76rem; background: rgba(11,31,58,0.08); color: #0b1f3a; padding: 0.2rem 0.5rem; border-radius: 6px; display: inline-flex; align-items: center; gap: 0.25rem;">
                        <ion-icon name="medical-outline" style="font-size: 0.8rem;"></ion-icon>
                        {{ esp.especialidad?.nombre || esp.name || 'Especialidad' }} ({{ esp.precio | currency:'USD':'symbol':'1.2-2' }})
                      </span>
                    }
                  </div>
                }
              </article>
            }
          </div>
        }
      </div>

      <!-- Modal: Crear/Editar Médico -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>{{ isEditMode() ? 'Editar' : 'Registrar' }} Médico</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeModal()">
                  <ion-icon name="close-outline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding medisync-page">
            <div class="medisync-stack" style="gap: 1rem; margin-top: 1rem; margin-bottom: 2rem;">
              
              <!-- Datos Personales -->
              <h3 style="margin: 0.4rem 0 0.2rem 0; color: #0b1f3a; font-weight: 700; font-size: 1.15rem;">Datos Personales</h3>
              
              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Cédula *" labelPlacement="stacked" [(ngModel)]="basicForm.cedula" placeholder="Ej. 1712345678" [readonly]="isEditMode()"></ion-input>
              </ion-item>
              
              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Nombre Completo *" labelPlacement="stacked" [(ngModel)]="basicForm.nombre" placeholder="Ej. Dr. Carlos Andrade"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Licencia Profesional" labelPlacement="stacked" [(ngModel)]="basicForm.licencia" placeholder="Ej. SENESCYT-1002-2342"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Consultorio Principal" labelPlacement="stacked" [(ngModel)]="basicForm.consultorio" placeholder="Ej. Consultorio 302 - Piso 3"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Correo Electrónico *" labelPlacement="stacked" type="email" [(ngModel)]="basicForm.correo" placeholder="correo@medisync.local"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Teléfono de Contacto *" labelPlacement="stacked" type="tel" [(ngModel)]="basicForm.telefono" placeholder="Ej. 0998765432"></ion-input>
              </ion-item>

              @if (!isEditMode()) {
                <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                  <ion-input label="Contraseña (Opcional)" labelPlacement="stacked" type="password" [(ngModel)]="basicForm.contrasena" placeholder="Dejar en blanco para asignar default"></ion-input>
                </ion-item>
              }

              <!-- Especialidades y Horarios -->
              <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 0.8rem; margin-bottom: 0.2rem;">
                <h3 style="margin: 0; color: #0b1f3a; font-weight: 700; font-size: 1.15rem;">Especialidades Asociadas</h3>
                <ion-button size="small" fill="outline" (click)="addSpecialtyToDoctor()" style="margin: 0;">
                  <ion-icon name="add-circle-outline" slot="start"></ion-icon>
                  Agregar
                </ion-button>
              </div>

              @if (selectedSpecialties().length === 0) {
                <div class="medisync-empty-state" style="padding: 1.5rem; background: white; border-radius: 12px; border: 1px dashed var(--medisync-border); text-align: center;">
                  <p style="margin: 0; font-size: 0.85rem; color: var(--medisync-text-soft); font-style: italic;">Agregue al menos una especialidad para el médico.</p>
                </div>
              }

              @for (espItem of selectedSpecialties(); track $index; let espIdx = $index) {
                <div style="background: rgba(241, 245, 249, 0.6); padding: 1.1rem; border-radius: 16px; border: 1px solid var(--medisync-border); display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 0.5rem;">
                  <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(11, 31, 58, 0.08); padding-bottom: 0.4rem;">
                    <span style="font-weight: 700; font-size: 0.95rem; color: #0b1f3a;">Especialidad #{{ espIdx + 1 }}</span>
                    <ion-button size="small" color="danger" fill="clear" (click)="removeSpecialtyFromDoctor(espIdx)" style="margin: 0;">
                      <ion-icon name="trash-bin-outline" slot="icon-only"></ion-icon>
                    </ion-button>
                  </div>

                  <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                    <ion-select label="Especialidad *" labelPlacement="stacked" [(ngModel)]="espItem.idEspecialidad" placeholder="Seleccionar">
                      @for (opt of availableSpecialties(); track opt.id) {
                        <ion-select-option [value]="opt.id">{{ opt.nombre }}</ion-select-option>
                      }
                    </ion-select>
                  </ion-item>

                  <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                    <ion-input label="Precio Consulta *" labelPlacement="stacked" type="number" [(ngModel)]="espItem.precio" placeholder="0.00"></ion-input>
                  </ion-item>

                  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.8rem;">
                    <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                      <ion-input label="Hora Inicio *" labelPlacement="stacked" type="time" [(ngModel)]="espItem.horaInicio"></ion-input>
                    </ion-item>
                    <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                      <ion-input label="Hora Fin *" labelPlacement="stacked" type="time" [(ngModel)]="espItem.horaFin"></ion-input>
                    </ion-item>
                  </div>

                  <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                    <ion-select label="Días de Atención *" labelPlacement="stacked" multiple="true" [(ngModel)]="espItem.selectedDays" placeholder="Seleccione los días">
                      <ion-select-option value="LU">Lunes</ion-select-option>
                      <ion-select-option value="MA">Martes</ion-select-option>
                      <ion-select-option value="MI">Miércoles</ion-select-option>
                      <ion-select-option value="JU">Jueves</ion-select-option>
                      <ion-select-option value="VI">Viernes</ion-select-option>
                      <ion-select-option value="SA">Sábado</ion-select-option>
                      <ion-select-option value="DO">Domingo</ion-select-option>
                    </ion-select>
                  </ion-item>
                </div>
              }
              
              @if (submitError()) {
                <p style="color: var(--ion-color-danger); font-size: 0.85rem; text-align: center; margin: 0;">{{ submitError() }}</p>
              }

              <ion-button expand="block" (click)="saveDoctor()" [disabled]="submitting()" class="medisync-action">
                @if (submitting()) {
                  <ion-spinner name="crescent"></ion-spinner>
                } @else {
                  Guardar Médico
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
export class AdminDoctorsPage implements OnInit {
  doctors = signal<any[]>([]);
  availableSpecialties = signal<any[]>([]);
  loading = signal(false);
  error = signal('');

  // Form modal
  isModalOpen = signal(false);
  isEditMode = signal(false);
  selectedDoctorId: number | null = null;
  submitting = signal(false);
  submitError = signal('');
  
  basicForm = {
    cedula: '',
    nombre: '',
    licencia: '',
    consultorio: '',
    correo: '',
    telefono: '',
    contrasena: ''
  };

  selectedSpecialties = signal<DoctorSpecialtyForm[]>([]);

  // Delete Alert
  isDeleteAlertOpen = signal(false);
  deleteAlertMessage = signal('');
  selectedDoctorToDelete: any = null;
  deleteAlertButtons: any[] = [];

  constructor(private adminApi: AdminApiService) {
    addIcons({ addOutline, pencilOutline, trashOutline, closeOutline, peopleOutline, medicalOutline, addCircleOutline, trashBinOutline });
  }

  ngOnInit(): void {
    this.loadDoctors();
    this.loadSpecialties();
  }

  loadDoctors(): void {
    this.loading.set(true);
    this.error.set('');
    this.adminApi.getDoctors().subscribe({
      next: (data) => {
        const activeDoctors = (data ?? []).filter((d: any) => d.activo);
        this.doctors.set(activeDoctors);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener médicos.');
      }
    });
  }

  loadSpecialties(): void {
    this.adminApi.getSpecialties().subscribe({
      next: (data) => {
        const activeSpecs = (data ?? []).filter((s: any) => s.activo);
        this.availableSpecialties.set(activeSpecs);
      }
    });
  }

  openAddModal(): void {
    this.isEditMode.set(false);
    this.selectedDoctorId = null;
    this.basicForm = {
      cedula: '',
      nombre: '',
      licencia: '',
      consultorio: '',
      correo: '',
      telefono: '',
      contrasena: ''
    };
    this.selectedSpecialties.set([
      {
        idEspecialidad: 0,
        precio: 20,
        selectedDays: ['LU', 'MA', 'MI', 'JU', 'VI'],
        horaInicio: '08:00',
        horaFin: '17:00'
      }
    ]);
    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  openEditModal(doc: any): void {
    this.isEditMode.set(true);
    this.selectedDoctorId = doc.id;
    
    this.basicForm = {
      cedula: doc.cedula || doc.usuario?.cedula || '',
      nombre: doc.nombre || doc.fullName || (doc.usuario ? doc.usuario.nombres + ' ' + doc.usuario.apellidos : ''),
      licencia: doc.licenciaProfesional || doc.licencia || '',
      consultorio: doc.consultorioPrincipal || doc.consultorio || '',
      correo: doc.correo || doc.usuario?.correo || '',
      telefono: doc.telefono || doc.usuario?.telefono || '',
      contrasena: ''
    };

    // Mapear especialidades existentes
    const mappedSpecialties: DoctorSpecialtyForm[] = (doc.especialidad ?? []).map((esp: any) => {
      // El backend puede mandar 'dias' como un array de objetos { name, code } o como un string delimitado
      let selectedDays: string[] = [];
      if (esp.dias) {
        if (Array.isArray(esp.dias)) {
          selectedDays = esp.dias.map((d: any) => d.code || d.name || String(d));
        } else if (typeof esp.dias === 'string') {
          selectedDays = esp.dias.split(',').map((d: string) => d.trim());
        }
      }

      // Convertir a mayúsculas para emparejar con los select options
      selectedDays = selectedDays.map((d: string) => d.toUpperCase());

      return {
        idEspecialidad: esp.idEspecialidad || esp.especialidad?.idEspecialidad || 0,
        precio: esp.precio ?? 0,
        selectedDays: selectedDays.length > 0 ? selectedDays : ['LU', 'MA', 'MI', 'JU', 'VI'],
        horaInicio: esp.horaInicio ? esp.horaInicio.slice(0, 5) : '08:00',
        horaFin: esp.horaFin ? esp.horaFin.slice(0, 5) : '17:00'
      };
    });

    this.selectedSpecialties.set(mappedSpecialties);
    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  addSpecialtyToDoctor(): void {
    this.selectedSpecialties.update(list => [
      ...list, 
      {
        idEspecialidad: 0,
        precio: 20,
        selectedDays: ['LU', 'MA', 'MI', 'JU', 'VI'],
        horaInicio: '08:00',
        horaFin: '17:00'
      }
    ]);
  }

  removeSpecialtyFromDoctor(index: number): void {
    this.selectedSpecialties.update(list => list.filter((_, i) => i !== index));
  }

  saveDoctor(): void {
    const form = this.basicForm;
    if (!form.cedula.trim() || !form.nombre.trim() || !form.correo.trim() || !form.telefono.trim()) {
      this.submitError.set('Los campos marcados con asterisco (*) son obligatorios.');
      return;
    }

    const specs = this.selectedSpecialties();
    if (specs.length === 0) {
      this.submitError.set('Debe asociar al menos una especialidad al médico.');
      return;
    }

    for (let i = 0; i < specs.length; i++) {
      if (!specs[i].idEspecialidad) {
        this.submitError.set(`Seleccione una especialidad válida para la especialidad #${i + 1}.`);
        return;
      }
      if (specs[i].precio <= 0) {
        this.submitError.set(`El precio para la especialidad #${i + 1} debe ser mayor que cero.`);
        return;
      }
      if (!specs[i].horaInicio || !specs[i].horaFin) {
        this.submitError.set(`Defina el horario de inicio y fin para la especialidad #${i + 1}.`);
        return;
      }
      if (specs[i].selectedDays.length === 0) {
        this.submitError.set(`Seleccione al menos un día de atención para la especialidad #${i + 1}.`);
        return;
      }
    }

    this.submitting.set(true);
    this.submitError.set('');

    const dayLabels: Record<string, string> = {
      LU: 'Lunes', MA: 'Martes', MI: 'Miércoles', JU: 'Jueves', VI: 'Viernes', SA: 'Sábado', DO: 'Domingo'
    };

    const payload: UpsertDoctor = {
      cedula: form.cedula.trim(),
      nombre: form.nombre.trim(),
      licencia: form.licencia.trim() || undefined,
      consultorio: form.consultorio.trim() || undefined,
      correo: form.correo.trim(),
      telefono: form.telefono.trim(),
      contrasena: form.contrasena ? form.contrasena.trim() : undefined,
      especialidad: specs.map(s => ({
        idEspecialidad: s.idEspecialidad,
        precio: Number(s.precio),
        dias: s.selectedDays.map(code => ({
          code: code,
          name: dayLabels[code] || code
        })),
        horaInicio: s.horaInicio,
        horaFin: s.horaFin
      }))
    };

    const req$ = this.isEditMode() && this.selectedDoctorId !== null
      ? this.adminApi.updateDoctor(this.selectedDoctorId, payload)
      : this.adminApi.createDoctor(payload);

    req$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.closeModal();
        this.loadDoctors();
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al guardar médico.');
      }
    });
  }

  triggerDeleteAlert(doc: any): void {
    this.selectedDoctorToDelete = doc;
    const name = doc.nombre || doc.fullName || (doc.usuario ? doc.usuario.nombres + ' ' + doc.usuario.apellidos : 'médico');
    this.deleteAlertMessage.set(`¿Estás seguro de que deseas eliminar al Dr. ${name}? Esta acción no se puede deshacer.`);
    this.deleteAlertButtons = [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          this.deleteDoctor();
        }
      }
    ];
    this.isDeleteAlertOpen.set(true);
  }

  deleteDoctor(): void {
    const doc = this.selectedDoctorToDelete;
    if (!doc) return;

    this.loading.set(true);
    this.adminApi.deleteDoctor(doc.id).subscribe({
      next: () => {
        this.loadDoctors();
      },
      error: (err) => {
        this.loading.set(false);
        alert(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al eliminar médico.');
      }
    });
  }

  refresh(event: any): void {
    this.adminApi.getDoctors().subscribe({
      next: (data) => {
        const activeDoctors = (data ?? []).filter((d: any) => d.activo);
        this.doctors.set(activeDoctors);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }
}
