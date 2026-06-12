import { Component, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonSpinner, IonChip } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonInput, IonButton, IonText, IonSpinner, IonChip],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Club de Leones</ion-title>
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
              <p class="medisync-eyebrow">Clínica Médica</p>
              <h1>Todo tu cuidado en un solo lugar.</h1>
            </div>
          </div>
          <p class="medisync-hero__copy">Ingresa para revisar tus citas, consultar tus facturas y agendar consultas en la Clínica Club de Leones.</p>
          <div class="medisync-chip-row">
            <ion-chip class="medisync-pill">Citas</ion-chip>
            <ion-chip class="medisync-pill">Facturas</ion-chip>
            <ion-chip class="medisync-pill">Historial</ion-chip>
          </div>
        </section>

        <ion-card class="medisync-auth-surface" style="border-radius: 36px; border: 1px solid rgba(11,31,58,0.1); box-shadow: 0 20px 45px rgba(11,31,58,0.08);">
          <ion-card-header style="text-align: center; padding-top: 1.8rem;">
            <img src="assets/logo_Leones.png" alt="Club de Leones" style="width: 80px; height: 80px; margin: 0 auto 1rem; display: block; object-fit: contain;" />
            <ion-card-title class="medisync-card__title" style="font-weight: 700; color: #0b1f3a; font-size: 1.35rem;">Iniciar Sesión</ion-card-title>
            <p class="medisync-card__subtitle" style="font-size: 0.9rem;">Usa tu correo registrado para continuar.</p>
          </ion-card-header>
          <ion-card-content style="padding-inline: 1.5rem; padding-bottom: 1.8rem;">
            @if (error) {
              <ion-text color="danger"><p class="medisync-alert" style="background: rgba(239,68,68,0.1); padding: 0.8rem; border-radius: 12px; font-weight: 600; font-size: 0.85rem; text-align: center;">{{ error }}</p></ion-text>
            }

            <div class="medisync-form-stack" style="gap: 0.5rem;">
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Correo electrónico" labelPlacement="stacked" type="email" [(ngModel)]="correo" placeholder="ana.lucia.perez.demo01@medisync.local" style="font-weight: 500;" autocomplete="off"></ion-input>
              </ion-item>
              <ion-item class="medisync-field-item" style="--background: rgba(255,255,255,0.9);">
                <ion-input label="Contraseña" labelPlacement="stacked" type="password" [(ngModel)]="contrasena" placeholder="********" style="font-weight: 500;" autocomplete="off"></ion-input>
              </ion-item>
            </div>

            <div class="medisync-auth-footer" style="margin-top: 1.5rem;">
              <ion-button expand="block" class="medisync-action" (click)="login()" [disabled]="loading" style="font-size: 1rem; --box-shadow: 0 10px 25px rgba(11,31,58,0.25);">
                @if (loading) { <ion-spinner name="crescent"></ion-spinner> } @else { Ingresar }
              </ion-button>
              <ion-button expand="block" class="medisync-secondary" fill="outline" routerLink="/register" style="font-size: 0.95rem; border-color: rgba(11,31,58,0.2); color: #0b1f3a; margin-top: 0.5rem;">
                Crear cuenta nueva
              </ion-button>
            </div>

            <div class="medisync-demo-card" style="margin-top: 1.5rem; background: rgba(11, 31, 58, 0.05); border: 1px solid rgba(11, 31, 58, 0.08); border-radius: 16px; padding: 0.85rem;">
              <p style="margin: 0 0 0.25rem; font-size: 0.82rem; font-weight: 700; color: #0b1f3a;">Acceso de Demostración</p>
              <p style="margin: 0; font-size: 0.76rem; color: #475569; line-height: 1.4;">
                <strong>Usuario:</strong> ana.lucia.perez.demo01&#64;medisync.local <br>
                <strong>Clave:</strong> Paciente123!
              </p>
            </div>
          </ion-card-content>
        </ion-card>
      </div>
    </ion-content>
  `,
})
export class LoginPage {
    correo = '';
    contrasena = '';
    error = '';
    loading = false;

    @ViewChild(IonContent) private content?: IonContent;

    constructor(private auth: AuthService, private router: Router) { }

    ionViewWillEnter(): void {
        this.correo = '';
        this.contrasena = '';
        this.error = '';
        this.loading = false;
    }

    ionViewDidEnter(): void {
        void this.content?.scrollToTop(0);
    }

    login(): void {
        this.loading = true;
        this.error = '';
        this.auth.login({ correo: this.correo, contrasena: this.contrasena }).subscribe({
            next: () => {
                this.loading = false;
                this.router.navigate([this.auth.getHomeRouteForCurrentUser()]);
            },
            error: (err) => {
                this.loading = false;
                this.error = err?.error?.mensaje || err?.error?.message || err?.message || 'Error al iniciar sesion';
            }
        });
    }
}
