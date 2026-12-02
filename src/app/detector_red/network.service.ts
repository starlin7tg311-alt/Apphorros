/**
 * Detector de red con @capacitor/network.
 * - getStatus(): estado actual al abrir la app.
 * - addListener('networkStatusChange'): avisa cada vez que la red cambia.
 * El estado se publica en estado$ para que lo usen el banner y el modo offline.
 */
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Network, ConnectionStatus } from '@capacitor/network';

@Injectable({ providedIn: 'root' })
export class NetworkService {
  // null = todavia no se sabe (evita mostrar "sin conexion" por error al abrir)
  estado$ = new BehaviorSubject<ConnectionStatus | null>(null);

  constructor() {
    this.iniciar();
  }

  private async iniciar() {
    // 1. Estado actual
    this.estado$.next(await Network.getStatus());

    // 2. Cambios en tiempo real
    await Network.addListener('networkStatusChange', (estado) => {
      this.estado$.next(estado);
    });
  }
}
