import { Component, OnInit, signal } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonBadge, IonIcon, IonButtons } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logOutOutline } from 'ionicons/icons';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { Appointment, Notification } from '../../core/models/interfaces';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonList, IonItem, IonLabel, IonBadge, IonIcon, IonButtons],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>MediSync</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="logout()">
            <ion-icon name="log-out-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <h2>Hola, {{ auth.user()?.fullName }}</h2>

      <ion-card>
        <ion-card-header>
          <ion-card-title>Proximas Citas</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          @if (appointments().length === 0) {
            <p>No tienes citas programadas.</p>
          }
          <ion-list>
            @for (apt of appointments(); track apt.id) {
              <ion-item>
                <ion-label>
                  <h3>{{ apt.doctorName }}</h3>
                  <p>{{ apt.appointmentDate.slice(0, 10) }} - {{ apt.startTime.slice(0, 5) }}</p>
                </ion-label>
                <ion-badge slot="end" [color]="apt.status === 'Scheduled' ? 'primary' : 'medium'">{{ apt.status }}</ion-badge>
              </ion-item>
            }
          </ion-list>
        </ion-card-content>
      </ion-card>

      <ion-card>
        <ion-card-header>
          <ion-card-title>Notificaciones</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          @if (notifications().length === 0) {
            <p>Sin notificaciones.</p>
          }
          <ion-list>
            @for (notif of notifications(); track notif.id) {
              <ion-item [color]="notif.isRead ? '' : 'light'" (click)="markRead(notif.id)">
                <ion-label>
                  <h3>{{ notif.title }}</h3>
                  <p>{{ notif.message }}</p>
                </ion-label>
              </ion-item>
            }
          </ion-list>
        </ion-card-content>
      </ion-card>
    </ion-content>
  `,
    styles: [`h2 { color: var(--ion-color-primary); margin-bottom: 16px; }`]
})
export class HomePage implements OnInit {
    appointments = signal<Appointment[]>([]);
    notifications = signal<Notification[]>([]);

    constructor(public auth: AuthService, private api: ApiService) {
        addIcons({ logOutOutline });
    }

    ngOnInit(): void {
        this.api.getMyAppointments().subscribe(res => {
            if (res.success) this.appointments.set(res.data.filter(a => a.status === 'Scheduled').slice(0, 5));
        });
        this.api.getNotifications().subscribe(res => {
            if (res.success) this.notifications.set(res.data.slice(0, 5));
        });
    }

    markRead(id: number): void {
        this.api.markNotificationAsRead(id).subscribe(() => {
            this.notifications.update(list => list.map(n => n.id === id ? { ...n, isRead: true } : n));
        });
    }

    logout(): void {
        this.auth.logout();
    }
}
