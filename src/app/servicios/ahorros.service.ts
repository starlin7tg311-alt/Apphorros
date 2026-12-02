import { Injectable, computed, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

export interface Ahorro {
  id: number;
  fecha: string; // formato AAAA-MM-DD
  monto: number;
  sincronizado: boolean; // false = guardado sin conexion, pendiente de enviar
}

const CLAVE = 'ahorros';

@Injectable({ providedIn: 'root' })
export class AhorrosService {
  readonly nombresMes = [
    'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
    'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
  ];

  // Estado
  private _ahorros = signal<Ahorro[]>([]);
  mes = signal(new Date().getMonth());
  anio = signal(new Date().getFullYear());

  // Datos calculados
  ahorrosDelMes = computed(() => {
    const prefijo = `${this.anio()}-${String(this.mes() + 1).padStart(2, '0')}`;
    return this._ahorros().filter((a) => a.fecha.startsWith(prefijo));
  });
  totalDelMes = computed(() => this.ahorrosDelMes().reduce((s, a) => s + a.monto, 0));
  totalGeneral = computed(() => this._ahorros().reduce((s, a) => s + a.monto, 0));
  pendientes = computed(() => this._ahorros().filter((a) => !a.sincronizado));

  /** Se cumple cuando el storage ya cargo los datos guardados */
  listo: Promise<void>;

  constructor(private storage: Storage) {
    this.listo = this.iniciar();
  }

  private async iniciar() {
    await this.storage.create();
    this._ahorros.set((await this.storage.get(CLAVE)) ?? []);
  }

  /** Avanza (+1) o retrocede (-1) un mes */
  cambiarMes(delta: number) {
    const fecha = new Date(this.anio(), this.mes() + delta, 1);
    this.mes.set(fecha.getMonth());
    this.anio.set(fecha.getFullYear());
  }

  async agregar(fecha: string, monto: number, sincronizado: boolean) {
    await this.listo;
    this._ahorros.update((lista) => [...lista, { id: Date.now(), fecha, monto, sincronizado }]);
    await this.guardar();
  }

  async marcarSincronizado(id: number) {
    await this.listo;
    this._ahorros.update((lista) => lista.map((a) => (a.id === id ? { ...a, sincronizado: true } : a)));
    await this.guardar();
  }

  async eliminar(id: number) {
    await this.listo;
    this._ahorros.update((lista) => lista.filter((a) => a.id !== id));
    await this.guardar();
  }

  /** Vuelve a leer los datos guardados (lo usa el pull-to-refresh) */
  async recargar() {
    await this.listo;
    this._ahorros.set((await this.storage.get(CLAVE)) ?? []);
  }

  private guardar() {
    return this.storage.set(CLAVE, this._ahorros());
  }
}
