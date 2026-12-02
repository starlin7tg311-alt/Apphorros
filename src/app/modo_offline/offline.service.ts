/**
 * Modo offline.
 * - Sin conexion: el ahorro se guarda en @ionic/storage marcado como "pendiente".
 * - Con conexion: se envia al servidor y se guarda como "sincronizado".
 * - Al volver la conexion: se envian automaticamente todos los pendientes.
 */
import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { Network } from '@capacitor/network';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { AhorrosService } from '../servicios/ahorros.service';
import { NetworkService } from '../detector_red/network.service';

@Injectable({ providedIn: 'root' })
export class OfflineService {
  private sincronizando = false;

  constructor(
    private red: NetworkService,
    private ahorros: AhorrosService,
    private toast: ToastController,
  ) {}

  /** Escucha la red: cuando pasa a "conectado", sincroniza */
  iniciar() {
    this.red.estado$
      .pipe(
        filter((estado) => estado !== null),
        map((estado) => estado!.connected),
        distinctUntilChanged(),
        filter((conectado) => conectado),
      )
      .subscribe(() => this.sincronizar());
  }

  /** Guarda un ahorro. Devuelve true si habia conexion, false si se guardo offline. */
  async guardarAhorro(fecha: string, monto: number): Promise<boolean> {
    const estado = await Network.getStatus();

    if (estado.connected) {
      await this.enviarAlServidor();
      await this.ahorros.agregar(fecha, monto, true);
      return true;
    }

    // Sin conexion: queda guardado en el dispositivo como pendiente
    await this.ahorros.agregar(fecha, monto, false);
    return false;
  }

  /** Envia al servidor todos los ahorros pendientes */
  async sincronizar() {
    if (this.sincronizando) return;
    this.sincronizando = true;

    await this.ahorros.listo; // esperar a que el storage cargue
    const pendientes = this.ahorros.pendientes();

    try {
      for (const ahorro of pendientes) {
        await this.enviarAlServidor();
        await this.ahorros.marcarSincronizado(ahorro.id);
      }
      if (pendientes.length > 0) {
        const t = await this.toast.create({
          message: `Conexión restablecida: ${pendientes.length} ahorro(s) sincronizado(s)`,
          duration: 3000,
          color: 'success',
          position: 'top',
        });
        t.present();
      }
    } catch {
      // Si falla, quedan pendientes y se reintenta en la proxima reconexion
    }

    this.sincronizando = false;
  }

  /** Simulado: aqui iria la llamada HTTP al servidor (la app todavia no tiene backend) */
  private enviarAlServidor(): Promise<void> {
    return new Promise((resolver) => setTimeout(resolver, 1000));
  }
}
