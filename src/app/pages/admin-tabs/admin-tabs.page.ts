import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { barChart, ribbon, people, person } from 'ionicons/icons';

@Component({
    selector: 'app-admin-tabs',
    standalone: true,
    imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
    template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom" class="medisync-tabbar">
        <ion-tab-button tab="dashboard">
          <ion-icon name="bar-chart"></ion-icon>
          <ion-label>Dashboard</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="specialties">
          <ion-icon name="ribbon"></ion-icon>
          <ion-label>Especialidades</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="doctors">
          <ion-icon name="people"></ion-icon>
          <ion-label>Médicos</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="patients">
          <ion-icon name="person"></ion-icon>
          <ion-label>Pacientes</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
})
export class AdminTabsPage {
    constructor() {
        addIcons({ barChart, ribbon, people, person });
    }
}
