import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSpinner } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-login',
    standalone: true,
    imports: [FormsModule, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSpinner],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>MediSync</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="login-container">
        <h2>Iniciar Sesion</h2>
        @if (error) {
          <ion-text color="danger"><p>{{ error }}</p></ion-text>
        }
        <ion-item>
          <ion-input label="Email" type="email" [(ngModel)]="email" placeholder="correo@ejemplo.com"></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Contrasena" type="password" [(ngModel)]="password" placeholder="********"></ion-input>
        </ion-item>
        <ion-button expand="block" (click)="login()" [disabled]="loading" class="ion-margin-top">
          @if (loading) { <ion-spinner name="crescent"></ion-spinner> } @else { Ingresar }
        </ion-button>
        <ion-button expand="block" fill="clear" routerLink="/register">
          Crear cuenta nueva
        </ion-button>
        <div class="demo-credentials">
          <p><strong>Demo:</strong></p>
          <p>Paciente: paciente&#64;medisync.com / Patient123!</p>
          <p>Doctor: dr.garcia&#64;medisync.com / Doctor123!</p>
        </div>
      </div>
    </ion-content>
  `,
    styles: [`
    .login-container { max-width: 400px; margin: 40px auto; }
    h2 { text-align: center; color: var(--ion-color-primary); margin-bottom: 24px; }
    .demo-credentials { margin-top: 24px; padding: 12px; background: #f5f5f5; border-radius: 8px; font-size: 0.8rem; color: #666; }
  `]
})
export class LoginPage {
    email = '';
    password = '';
    error = '';
    loading = false;

    constructor(private auth: AuthService, private router: Router) { }

    login(): void {
        this.loading = true;
        this.error = '';
        this.auth.login({ email: this.email, password: this.password }).subscribe({
            next: (res) => {
                this.loading = false;
                if (res.success) {
                    this.router.navigate(['/tabs/home']);
                } else {
                    this.error = res.message;
                }
            },
            error: (err) => {
                this.loading = false;
                this.error = err.error?.message || 'Error al iniciar sesion';
            }
        });
    }
}
