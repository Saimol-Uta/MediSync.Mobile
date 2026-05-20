import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons, IonTextarea, IonSpinner, IonChip } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [FormsModule, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons, IonTextarea, IonSpinner, IonChip],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button defaultHref="/login"></ion-back-button></ion-buttons>
        <ion-title>Registro</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="medisync-page">
      <!-- Fondo decorativo institucional idéntico a la web -->
      <div aria-hidden="true" class="medisync-web-decor" style="pointer-events: none; position: absolute; inset: 0; z-index: 0; overflow: hidden; min-height: 520px;">
        <div style="position: absolute; left: -10rem; top: 2rem; width: 34rem; height: 4rem; background-color: #fbbf24; transform: rotate(-45deg); opacity: 0.12; border-radius: 999px;"></div>
        <div style="position: absolute; left: -14rem; top: 5rem; width: 34rem; height: 4rem; background-color: #fef08a; transform: rotate(-45deg); opacity: 0.1; border-radius: 999px;"></div>
        <div style="position: absolute; left: -14rem; top: 4.5rem; width: 36rem; height: 4px; background-color: #0b1f3a; transform: rotate(-45deg); opacity: 0.15;"></div>
        
        <!-- Emblema flotante "L" -->
        <div style="position: absolute; right: 1rem; bottom: 8rem; width: 6rem; height: 6rem; border-radius: 50%; background-color: #0b1f3a; opacity: 0.12; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 30px rgba(0,0,0,0.15);">
          <span style="color: #fbbf24; font-family: 'Times New Roman', serif; font-weight: bold; font-size: 3.8rem; transform: translateY(-2px);">L</span>
        </div>

        <!-- Curvas SVG -->
        <svg style="position: absolute; left: -10rem; bottom: -10rem; width: 320px; height: 320px; opacity: 0.15;" viewBox="0 0 600 600" fill="none">
            <path d="M120 480C180 330 320 250 480 240" stroke="#0b1f3a" stroke-width="26" stroke-linecap="round" />
            <path d="M170 520C250 330 390 270 540 260" stroke="#fbbf24" stroke-width="26" stroke-linecap="round" />
        </svg>
      </div>

      <div class="medisync-shell medisync-auth-shell medisync-stack" style="position: relative; z-index: 10; margin-top: 1rem; margin-bottom: 2rem;">
        <section class="medisync-hero">
          <div class="medisync-hero__header">
            <div class="medisync-brand-mark">L</div>
            <div>
              <p class="medisync-eyebrow">Nuevo paciente</p>
              <h1>Crea tu acceso en minutos.</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Completa tus datos para reservar citas, guardar tu historial y recibir avisos de la Clínica Club de Leones.</p>
          <div class="medisync-chip-row">
            <ion-chip class="medisync-pill">Registro rápido</ion-chip>
            <ion-chip class="medisync-pill">Citas</ion-chip>
            <ion-chip class="medisync-pill">Facturas</ion-chip>
          </div>
        </section>

        <ion-card class="medisync-auth-surface" style="border-radius: 36px; border: 1px solid rgba(11,31,58,0.1); box-shadow: 0 20px 45px rgba(11,31,58,0.08);">
          <ion-card-header style="text-align: center; padding-top: 1.8rem;">
            <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 80px; height: 80px; margin: 0 auto 1rem; display: block; object-fit: contain;" />
            <ion-card-title class="medisync-card__title" style="font-weight: 700; color: #0b1f3a; font-size: 1.35rem;">Crear Cuenta</ion-card-title>
            <p class="medisync-card__subtitle" style="font-size: 0.9rem;">Llena la información básica para empezar.</p>
          </ion-card-header>
          <ion-card-content style="padding-inline: 1.5rem; padding-bottom: 1.8rem;">
            @if (error) { <ion-text color="danger"><p class="medisync-alert" style="background: rgba(239,68,68,0.1); padding: 0.8rem; border-radius: 12px; font-weight: 600; font-size: 0.85rem; text-align: center;">{{ error }}</p></ion-text> }
            @if (success) { <ion-text color="success"><p class="medisync-alert" style="background: rgba(16,185,129,0.1); padding: 0.8rem; border-radius: 12px; font-weight: 600; font-size: 0.85rem; text-align: center; color: #10b981;">{{ success }}</p></ion-text> }

            <div class="medisync-form-stack" style="gap: 0.5rem;">
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Cedula" labelPlacement="stacked" [(ngModel)]="form.cedula" placeholder="0910000001" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Nombres" labelPlacement="stacked" [(ngModel)]="form.nombres" placeholder="Ana Lucia" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Apellidos" labelPlacement="stacked" [(ngModel)]="form.apellidos" placeholder="Perez" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Fecha Nacimiento" labelPlacement="stacked" type="date" [(ngModel)]="form.fechaNacimiento" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-select label="Genero" labelPlacement="stacked" [(ngModel)]="form.genero" placeholder="Seleccionar" style="font-weight: 500; width: 100%;">
                  <ion-select-option [value]="1">Masculino</ion-select-option>
                  <ion-select-option [value]="2">Femenino</ion-select-option>
                  <ion-select-option [value]="3">Otro</ion-select-option>
                </ion-select>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Telefono" labelPlacement="stacked" [(ngModel)]="form.telefono" placeholder="0999999999" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Correo" labelPlacement="stacked" type="email" [(ngModel)]="form.correo" placeholder="ana.lucia.perez@medisync.local" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-textarea label="Direccion" labelPlacement="stacked" [(ngModel)]="form.direccion" placeholder="Tu direccion" style="font-weight: 500;"></ion-textarea>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Contrasena" labelPlacement="stacked" type="password" [(ngModel)]="form.contrasena" placeholder="Min. 8 caracteres" style="font-weight: 500;"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Confirmar" labelPlacement="stacked" type="password" [(ngModel)]="confirmContrasena" placeholder="Repite la contrasena" style="font-weight: 500;"></ion-input>
              </ion-item>
            </div>

            <div class="medisync-auth-footer" style="margin-top: 1.5rem;">
              <ion-button expand="block" class="medisync-action" (click)="register()" [disabled]="loading" style="font-size: 1rem; --box-shadow: 0 10px 25px rgba(11,31,58,0.25);">
                @if (loading) { <ion-spinner name="crescent"></ion-spinner> } @else { Registrarse }
              </ion-button>
              <ion-button expand="block" class="medisync-secondary" fill="outline" routerLink="/login" style="font-size: 0.95rem; border-color: rgba(11,31,58,0.2); color: #0b1f3a; margin-top: 0.5rem;">
                Ya tengo una cuenta
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
})
export class RegisterPage {
    form = {
        cedula: '',
        nombres: '',
        apellidos: '',
        fechaNacimiento: '',
        genero: 1,
        telefono: '',
        correo: '',
        contrasena: '',
        direccion: '',
    };
    confirmContrasena = '';
    error = '';
    success = '';
    loading = false;

    @ViewChild(IonContent) private content?: IonContent;

    constructor(private auth: AuthService, private router: Router) { }

    ionViewDidEnter(): void {
        void this.content?.scrollToTop(0);
    }

    register(): void {
        if (this.form.contrasena !== this.confirmContrasena) {
            this.error = 'Las contrasenas no coinciden';
            return;
        }
        this.loading = true;
        this.error = '';
        this.auth.register(this.form).subscribe({
            next: (res) => {
                this.loading = false;
                this.success = res?.mensaje || 'Registro exitoso! Redirigiendo al login...';
                setTimeout(() => this.router.navigate(['/login']), 2000);
            },
            error: (err) => {
                this.loading = false;
                this.error = err?.error?.mensaje || err?.error?.message || err?.message || 'Error en el registro';
            }
        });
    }
}
