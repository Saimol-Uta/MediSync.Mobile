import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { calendar, list, settings } from 'ionicons/icons';

@Component({
    selector: 'app-doctor-tabs',
    standalone: true,
    imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
    template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" class="medisync-tabbar">
        <ion-tab-button tab="agenda">
          <ion-icon name="calendar"></ion-icon>
          <ion-label>Agenda</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="today">
          <ion-icon name="list"></ion-icon>
          <ion-label>Hoy</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="config">
          <ion-icon name="settings"></ion-icon>
          <ion-label>Configuración</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class DoctorTabsPage {
    constructor() {
        addIcons({ calendar, list, settings });
    }
}
