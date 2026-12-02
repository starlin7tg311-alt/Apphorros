/** Banner que muestra "En linea" / "Sin conexion" en tiempo real. */
import { Component } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { wifi, cloudOffline } from 'ionicons/icons';
import { NetworkService } from './network.service';

@Component({
  selector: 'app-banner-red',
  templateUrl: 'banner-red.component.html',
  styleUrl: 'banner-red.component.scss',
  imports: [AsyncPipe, IonIcon],
})
export class BannerRedComponent {
  constructor(public red: NetworkService) {
    addIcons({ wifi, cloudOffline });
  }
}
