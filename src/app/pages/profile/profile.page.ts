import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonTextarea, IonSpinner, IonButtons } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { PatientProfile } from '../../core/models/interfaces';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonChip } from '@ionic/angular/standalone';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonTextarea, IonSpinner, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonChip, IonButtons],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start" style="margin-left: 8px;">
          <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 34px; height: 34px; object-fit: contain;" />
        </ion-buttons>
        <ion-title style="padding-inline-start: 8px;">Mi Perfil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="medisync-page">
      <div class="medisync-shell medisync-stack">
        @if (profile()) {
          <section class="medisync-hero">
            <div class="medisync-hero__header">
              <div class="medisync-avatar">{{ profileInitials() }}</div>
              <div>
                <p class="medisync-eyebrow">Mi perfil</p>
                <h1>{{ profile()!.fullName }}</h1>
              </div>
            </div>
            <p class="medisync-hero__copy">Mantén actualizados tus datos personales y médicos para agilizar cada cita.</p>
            <div class="medisync-chip-row">
              <ion-chip class="medisync-pill">{{ profile()!.email }}</ion-chip>
              <ion-chip class="medisync-pill">{{ profile()!.bloodType || 'Tipo de sangre pendiente' }}</ion-chip>
            </div>
          </section>
        }

        @if (error()) { <ion-text color="danger"><p class="medisync-alert">{{ error() }}</p></ion-text> }
        @if (success()) { <ion-text color="success"><p class="medisync-alert">{{ success() }}</p></ion-text> }

        @if (profile()) {
          <ion-card class="medisync-auth-surface">
            <ion-card-header>
              <ion-card-title class="medisync-card__title">Datos personales</ion-card-title>
              <p class="medisync-card__subtitle">Mantén tu informacion medica actualizada.</p>
            </ion-card-header>
            <ion-card-content>
              <div class="medisync-form-stack">
                <ion-item class="medisync-field-item">
                  <ion-input label="Nombre" labelPlacement="stacked" [value]="profile()!.fullName" readonly></ion-input>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-input label="Email" labelPlacement="stacked" [value]="profile()!.email" readonly></ion-input>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-input label="Telefono" labelPlacement="stacked" [(ngModel)]="profile()!.phone"></ion-input>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-input label="Nacimiento" labelPlacement="stacked" type="date" [(ngModel)]="profile()!.dateOfBirth"></ion-input>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-select label="Genero" labelPlacement="stacked" [(ngModel)]="profile()!.gender">
                    <ion-select-option value="Masculino">Masculino</ion-select-option>
                    <ion-select-option value="Femenino">Femenino</ion-select-option>
                    <ion-select-option value="Otro">Otro</ion-select-option>
                  </ion-select>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-textarea label="Direccion" labelPlacement="stacked" [(ngModel)]="profile()!.address"></ion-textarea>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-input label="Tipo Sangre" labelPlacement="stacked" [(ngModel)]="profile()!.bloodType"></ion-input>
                </ion-item>
                <ion-item class="medisync-field-item">
                  <ion-textarea label="Alergias" labelPlacement="stacked" [(ngModel)]="profile()!.allergies"></ion-textarea>
                </ion-item>
              </div>

              <div class="medisync-auth-footer">
                <ion-button expand="block" class="medisync-action" (click)="save()" [disabled]="saving()">
                  @if (saving()) { <ion-spinner name="crescent"></ion-spinner> } @else { Guardar cambios }
                </ion-button>
              </div>
            </ion-card-content>
          </ion-card>
        }

        <ion-card class="medisync-note-card">
          <span>Sesion</span>
          <strong>Cerrar acceso seguro</strong>
          <p>Protege tu cuenta cerrando sesion cuando termines.</p>
          <ion-button expand="block" class="medisync-secondary" fill="outline" (click)="logout()">Cerrar sesion</ion-button>
        </ion-card>
      </div>
    </ion-content>
  `,
})
export class ProfilePage implements OnInit {
    profile = signal<PatientProfile | null>(null);
    error = signal('');
    success = signal('');
    saving = signal(false);
    profileInitials = computed(() => this.profile()?.fullName?.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase() || 'MS');

    constructor(private api: ApiService, private auth: AuthService) { }

    ngOnInit(): void {
        this.api.getProfile().subscribe(res => {
            if (res.success) this.profile.set(res.data);
        });
    }

    save(): void {
        const p = this.profile();
        if (!p) return;
        this.saving.set(true);
        this.error.set('');
        this.success.set('');
        this.api.updateProfile(p).subscribe({
            next: (res) => {
                this.saving.set(false);
                if (res.success) this.success.set('Perfil actualizado!');
                else this.error.set(res.message);
            },
            error: (err) => {
                this.saving.set(false);
                this.error.set(err.error?.message || 'Error al guardar');
            }
        });
    }

    logout(): void {
        this.auth.logout();
    }
}
