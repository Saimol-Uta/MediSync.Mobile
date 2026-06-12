import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { 
  IonHeader, IonToolbar, IonTitle, IonContent, IonButton, 
  IonIcon, IonButtons, IonSpinner, IonRefresher, IonRefresherContent, IonModal, 
  IonItem, IonInput, IonTextarea, IonAlert 
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addOutline, pencilOutline, trashOutline, closeOutline, ribbonOutline } from 'ionicons/icons';
import { AdminApiService, UpsertEspecialidad } from '../../core/services/admin-api.service';

@Component({
  selector: 'app-admin-specialties',
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, 
    IonButton, IonIcon, IonButtons, IonSpinner, IonRefresher, 
    IonRefresherContent, IonModal, IonItem, IonInput, IonTextarea, IonAlert
  ],
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Especialidades</ion-title>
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
              <p class="medisync-eyebrow">Catálogo Médico</p>
              <h1 style="font-size: 1.5rem; margin-bottom: 0.5rem;">Especialidades</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Gestiona la oferta médica disponible para agendamiento de citas.</p>
        </section>

        @if (loading()) {
          <div class="medisync-empty-state">
            <ion-spinner name="crescent" color="primary"></ion-spinner>
            <p>Cargando especialidades...</p>
          </div>
        } @else if (error()) {
          <div class="medisync-empty-state">
            <p style="color: var(--ion-color-danger);">{{ error() }}</p>
            <ion-button (click)="loadSpecialties()" class="medisync-action">Reintentar</ion-button>
          </div>
        } @else if (specialties().length === 0) {
          <div class="medisync-empty-state">
            <p>No hay especialidades registradas.</p>
            <ion-button (click)="openAddModal()" class="medisync-action">Agregar Especialidad</ion-button>
          </div>
        } @else {
          <div class="medisync-list-stack" style="gap: 1rem; margin-bottom: 2rem;">
            @for (spec of specialties(); track (spec.id ?? spec.idEspecialidad)) {
              <article class="medisync-list-item">
                <div class="medisync-list-item__icon">
                  <ion-icon name="ribbon-outline"></ion-icon>
                </div>
                <div>
                  <h3>{{ spec.nombre || spec.name }}</h3>
                  @if (spec.descripcion) {
                    <p style="font-size: 0.88rem; color: var(--medisync-text-soft); margin-top: 0.2rem;">{{ spec.descripcion }}</p>
                  }
                </div>

                <div class="medisync-status" style="flex-direction: row; gap: 0.4rem;">
                  <ion-button fill="clear" color="primary" (click)="openEditModal(spec)" style="margin: 0;">
                    <ion-icon name="pencil-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                  <ion-button fill="clear" color="danger" (click)="triggerDeleteAlert(spec)" style="margin: 0;">
                    <ion-icon name="trash-outline" slot="icon-only"></ion-icon>
                  </ion-button>
                </div>
              </article>
            }
          </div>
        }
      </div>

      <!-- Modal: Crear/Editar Especialidad -->
      <ion-modal [isOpen]="isModalOpen()" (didDismiss)="closeModal()">
        <ng-template>
          <ion-header>
            <ion-toolbar color="primary">
              <ion-title>{{ isEditMode() ? 'Editar' : 'Crear' }} Especialidad</ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="closeModal()">
                  <ion-icon name="close-outline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding medisync-page">
            <div class="medisync-stack" style="gap: 1.2rem; margin-top: 1rem;">
              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-input label="Nombre de Especialidad *" labelPlacement="stacked" [(ngModel)]="form.nombre" placeholder="Ej. Pediatría"></ion-input>
              </ion-item>

              <ion-item style="--background: white; border-radius: 12px; border: 1px solid var(--medisync-border);">
                <ion-textarea label="Descripción" labelPlacement="stacked" [(ngModel)]="form.descripcion" placeholder="Escriba una descripción de la especialidad..." rows="3"></ion-textarea>
              </ion-item>

              @if (submitError()) {
                <p style="color: var(--ion-color-danger); font-size: 0.85rem; text-align: center; margin: 0;">{{ submitError() }}</p>
              }

              <ion-button expand="block" (click)="saveSpecialty()" [disabled]="submitting()" class="medisync-action">
                @if (submitting()) {
                  <ion-spinner name="crescent"></ion-spinner>
                } @else {
                  Guardar Especialidad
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
export class AdminSpecialtiesPage implements OnInit {
  specialties = signal<any[]>([]);
  loading = signal(false);
  error = signal('');

  // Form modal
  isModalOpen = signal(false);
  isEditMode = signal(false);
  selectedSpecialtyId: number | null = null;
  submitting = signal(false);
  submitError = signal('');
  form: UpsertEspecialidad = {
    nombre: '',
    descripcion: ''
  };

  // Delete Alert
  isDeleteAlertOpen = signal(false);
  deleteAlertMessage = signal('');
  selectedSpecialtyToDelete: any = null;
  deleteAlertButtons: any[] = [];

  constructor(private adminApi: AdminApiService) {
    addIcons({ addOutline, pencilOutline, trashOutline, closeOutline, ribbonOutline });
  }

  ngOnInit(): void {
    this.loadSpecialties();
  }

  loadSpecialties(): void {
    this.loading.set(true);
    this.error.set('');
    this.adminApi.getSpecialties().subscribe({
      next: (data) => {
        const activeSpecs = (data ?? []).filter((s: any) => s.activo);
        this.specialties.set(activeSpecs);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al obtener especialidades.');
      }
    });
  }

  openAddModal(): void {
    this.isEditMode.set(false);
    this.selectedSpecialtyId = null;
    this.form = { nombre: '', descripcion: '' };
    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  openEditModal(spec: any): void {
    this.isEditMode.set(true);
    this.selectedSpecialtyId = spec.id || spec.idEspecialidad;
    // El backend puede devolver el campo como 'name' o 'nombre'
    this.form = {
      nombre: spec.nombre || spec.name || '',
      descripcion: spec.descripcion || ''
    };
    this.submitError.set('');
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
  }

  saveSpecialty(): void {
    if (!this.form.nombre.trim()) {
      this.submitError.set('El nombre de la especialidad es obligatorio.');
      return;
    }

    this.submitting.set(true);
    this.submitError.set('');

    const req$ = this.isEditMode() && this.selectedSpecialtyId !== null
      ? this.adminApi.updateSpecialty(this.selectedSpecialtyId, this.form)
      : this.adminApi.createSpecialty(this.form);

    req$.subscribe({
      next: () => {
        this.submitting.set(false);
        this.closeModal();
        this.loadSpecialties();
      },
      error: (err) => {
        this.submitting.set(false);
        this.submitError.set(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al guardar especialidad.');
      }
    });
  }

  triggerDeleteAlert(spec: any): void {
    this.selectedSpecialtyToDelete = spec;
    this.deleteAlertMessage.set(`¿Estás seguro de que deseas eliminar la especialidad "${spec.nombre || spec.name}"? Esta acción no se puede deshacer.`);
    this.deleteAlertButtons = [
      { text: 'Cancelar', role: 'cancel' },
      {
        text: 'Eliminar',
        role: 'destructive',
        handler: () => {
          this.deleteSpecialty();
        }
      }
    ];
    this.isDeleteAlertOpen.set(true);
  }

  deleteSpecialty(): void {
    const spec = this.selectedSpecialtyToDelete;
    if (!spec) return;

    this.loading.set(true);
    this.adminApi.deleteSpecialty(spec.id || spec.idEspecialidad).subscribe({
      next: () => {
        this.loadSpecialties();
      },
      error: (err) => {
        this.loading.set(false);
        alert(err?.error?.mensaje || err?.error?.message || err?.message || 'Error al eliminar especialidad.');
      }
    });
  }

  refresh(event: any): void {
    this.adminApi.getSpecialties().subscribe({
      next: (data) => {
        const activeSpecs = (data ?? []).filter((s: any) => s.activo);
        this.specialties.set(activeSpecs);
        event.target.complete();
      },
      error: () => event.target.complete()
    });
  }
}
