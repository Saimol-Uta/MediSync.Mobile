import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonTextarea, IonSpinner } from '@ionic/angular/standalone';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { PatientProfile } from '../../core/models/interfaces';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [FormsModule, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonButton, IonText, IonSelect, IonSelectOption, IonTextarea, IonSpinner],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Mi Perfil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      @if (error()) { <ion-text color="danger"><p>{{ error() }}</p></ion-text> }
      @if (success()) { <ion-text color="success"><p>{{ success() }}</p></ion-text> }

      @if (profile()) {
        <ion-item>
          <ion-input label="Nombre" [value]="profile()!.fullName" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Email" [value]="profile()!.email" readonly></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Telefono" [(ngModel)]="profile()!.phone"></ion-input>
        </ion-item>
        <ion-item>
          <ion-input label="Nacimiento" type="date" [(ngModel)]="profile()!.dateOfBirth"></ion-input>
        </ion-item>
        <ion-item>
          <ion-select label="Genero" [(ngModel)]="profile()!.gender">
            <ion-select-option value="Masculino">Masculino</ion-select-option>
            <ion-select-option value="Femenino">Femenino</ion-select-option>
            <ion-select-option value="Otro">Otro</ion-select-option>
          </ion-select>
        </ion-item>
        <ion-item>
          <ion-textarea label="Direccion" [(ngModel)]="profile()!.address"></ion-textarea>
        </ion-item>
        <ion-item>
          <ion-input label="Tipo Sangre" [(ngModel)]="profile()!.bloodType"></ion-input>
        </ion-item>
        <ion-item>
          <ion-textarea label="Alergias" [(ngModel)]="profile()!.allergies"></ion-textarea>
        </ion-item>

        <ion-button expand="block" (click)="save()" [disabled]="saving()" class="ion-margin-top">
          @if (saving()) { <ion-spinner name="crescent"></ion-spinner> } @else { Guardar Cambios }
        </ion-button>
      }

      <ion-button expand="block" color="danger" fill="outline" (click)="logout()" class="ion-margin-top">
        Cerrar Sesion
      </ion-button>
    </ion-content>
  `,
})
export class ProfilePage implements OnInit {
    profile = signal<PatientProfile | null>(null);
    error = signal('');
    success = signal('');
    saving = signal(false);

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
