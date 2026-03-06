import { Component, OnInit, signal } from '@angular/core';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonBadge, IonItemSliding, IonItemOptions, IonItemOption, IonRefresher, IonRefresherContent } from '@ionic/angular/standalone';
import { ApiService } from '../../core/services/api.service';
import { Appointment } from '../../core/models/interfaces';

@Component({
    selector: 'app-my-appointments',
    standalone: true,
    imports: [IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, IonBadge, IonItemSliding, IonItemOptions, IonItemOption, IonRefresher, IonRefresherContent],
    template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Mis Citas</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <ion-refresher slot="fixed" (ionRefresh)="refresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      @if (appointments().length === 0) {
        <div class="ion-padding ion-text-center">
          <p>No tienes citas registradas.</p>
        </div>
      }

      <ion-list>
        @for (apt of appointments(); track apt.id) {
          <ion-item-sliding>
            <ion-item>
              <ion-label>
                <h2>{{ apt.doctorName }}</h2>
                <h3>{{ apt.specialtyName }}</h3>
                <p>{{ apt.appointmentDate.slice(0, 10) }} | {{ apt.startTime.slice(0, 5) }} - {{ apt.endTime.slice(0, 5) }}</p>
                @if (apt.notes) { <p>{{ apt.notes }}</p> }
              </ion-label>
              <ion-badge slot="end" [color]="getStatusColor(apt.status)">{{ apt.status }}</ion-badge>
            </ion-item>
            @if (apt.status === 'Scheduled') {
              <ion-item-options side="end">
                <ion-item-option color="danger" (click)="cancel(apt.id)">Cancelar</ion-item-option>
              </ion-item-options>
            }
          </ion-item-sliding>
        }
      </ion-list>
    </ion-content>
  `,
})
export class MyAppointmentsPage implements OnInit {
    appointments = signal<Appointment[]>([]);

    constructor(private api: ApiService) { }

    ngOnInit(): void { this.loadAppointments(); }

    loadAppointments(): void {
        this.api.getMyAppointments().subscribe(res => {
            if (res.success) this.appointments.set(res.data);
        });
    }

    cancel(id: number): void {
        this.api.cancelAppointment(id).subscribe(() => {
            this.appointments.update(list => list.map(a => a.id === id ? { ...a, status: 'Cancelled' } : a));
        });
    }

    refresh(event: any): void {
        this.api.getMyAppointments().subscribe({
            next: (res) => {
                if (res.success) this.appointments.set(res.data);
                event.target.complete();
            },
            error: () => event.target.complete()
        });
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'Scheduled': return 'primary';
            case 'Attended': return 'success';
            case 'Cancelled': return 'danger';
            case 'NoShow': return 'warning';
            default: return 'medium';
        }
    }
}
