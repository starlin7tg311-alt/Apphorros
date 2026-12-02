import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet, IonSplitPane } from '@ionic/angular/standalone';
import { MenuComponent } from './menu/menu.component';
import { OfflineService } from './modo_offline/offline.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, IonSplitPane, MenuComponent],
})
export class AppComponent {
  constructor(offline: OfflineService) {
    // Se activa al abrir la app para que escuche la reconexion en cualquier pantalla
    offline.iniciar();
  }
}
