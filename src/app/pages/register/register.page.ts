import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons, IonTextarea, IonSpinner } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-register',
    standalone: true,
    imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonBackButton, IonButtons, IonTextarea, IonSpinner],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start"><ion-back-button defaultHref="/login"></ion-back-button></ion-buttons>
        <ion-title>Registro</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (error) { <ion-text color="danger"><p>{{ error }}</p></ion-text> }
      @if (success) { <ion-text color="success"><p>{{ success }}</p></ion-text> }
      <ion-item>
        <ion-input label="Nombre Completo" [(ngModel)]="form.fullName" placeholder="Juan Perez"></ion-input>
      </ion-item>
      <ion-item>
        <ion-input label="Email" type="email" [(ngModel)]="form.email" placeholder="correo@ejemplo.com"></ion-input>
      </ion-item>
      <ion-item>
        <ion-input label="Telefono" [(ngModel)]="form.phone" placeholder="0999999999"></ion-input>
      </ion-item>
      <ion-item>
        <ion-input label="Fecha Nacimiento" type="date" [(ngModel)]="form.dateOfBirth"></ion-input>
      </ion-item>
      <ion-item>
        <ion-select label="Genero" [(ngModel)]="form.gender" placeholder="Seleccionar">
          <ion-select-option value="Masculino">Masculino</ion-select-option>
          <ion-select-option value="Femenino">Femenino</ion-select-option>
          <ion-select-option value="Otro">Otro</ion-select-option>
        </ion-select>
      </ion-item>
      <ion-item>
        <ion-textarea label="Direccion" [(ngModel)]="form.address" placeholder="Tu direccion"></ion-textarea>
      </ion-item>
      <ion-item>
        <ion-input label="Contrasena" type="password" [(ngModel)]="form.password" placeholder="Min. 6 caracteres"></ion-input>
      </ion-item>
      <ion-item>
        <ion-input label="Confirmar" type="password" [(ngModel)]="form.confirmPassword" placeholder="Repite la contrasena"></ion-input>
      </ion-item>
      <ion-button expand="block" (click)="register()" [disabled]="loading" class="ion-margin-top">
        @if (loading) { <ion-spinner name="crescent"></ion-spinner> } @else { Registrarse }
      </ion-button>
    </ion-content>
  `,
})
export class RegisterPage {
    form = { fullName: '', email: '', phone: '', dateOfBirth: '', gender: '', address: '', password: '', confirmPassword: '' };
    error = '';
    success = '';
    loading = false;

    constructor(private auth: AuthService, private router: Router) { }

    register(): void {
        if (this.form.password !== this.form.confirmPassword) {
            this.error = 'Las contrasenas no coinciden';
            return;
        }
        this.loading = true;
        this.error = '';
        this.auth.register(this.form).subscribe({
            next: (res) => {
                this.loading = false;
                if (res.success) {
                    this.success = 'Registro exitoso! Redirigiendo al login...';
                    setTimeout(() => this.router.navigate(['/login']), 2000);
                } else {
                    this.error = res.message;
                }
            },
            error: (err) => {
                this.loading = false;
                this.error = err.error?.message || 'Error en el registro';
            }
        });
    }
}
