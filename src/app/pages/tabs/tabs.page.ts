import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { home, calendar, list, documentTextOutline } from 'ionicons/icons';

@Component({
    selector: 'app-tabs',
    standalone: true,
    imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
    template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" class="medisync-tabbar">
        <ion-tab-button tab="home">
          <ion-icon name="home"></ion-icon>
          <ion-label>Inicio</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="book">
          <ion-icon name="calendar"></ion-icon>
          <ion-label>Agendar</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="appointments">
          <ion-icon name="list"></ion-icon>
          <ion-label>Mis Citas</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="invoices">
          <ion-icon name="document-text-outline"></ion-icon>
          <ion-label>Facturas</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class TabsPage {
    constructor() {
        addIcons({ home, calendar, list, documentTextOutline });
    }
}
