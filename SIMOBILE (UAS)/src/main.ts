import { importProvidersFrom, isDevMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { RouteReuseStrategy, provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  cubeOutline,
  cartOutline,
  personOutline,
  settingsOutline,
  informationCircleOutline,
  logOutOutline,
  searchOutline,
  imageOutline,
  fileTrayOutline,
  addOutline,
  createOutline,
  alertCircleOutline,
  moonOutline,
  timeOutline,
  removeOutline,
  trashOutline,
  checkmarkDoneOutline,
  storefrontOutline,
  cameraOutline,
  imagesOutline,
  linkOutline,
  locationOutline,
  mapOutline,
  navigateOutline,
  cloudOfflineOutline,
  cloudDoneOutline,
  syncOutline,
  refreshOutline,
  callOutline,
  businessOutline,
  personCircleOutline,
  walletOutline,
} from 'ionicons/icons';

import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { transisiHalamanKustom } from './app/animations/page-transition';

// Daftarkan semua icon yang dipakai di aplikasi (tabs, menu, komponen, fitur UAS)
addIcons({
  'home-outline': homeOutline,
  'cube-outline': cubeOutline,
  'cart-outline': cartOutline,
  'person-outline': personOutline,
  'settings-outline': settingsOutline,
  'information-circle-outline': informationCircleOutline,
  'log-out-outline': logOutOutline,
  'search-outline': searchOutline,
  'image-outline': imageOutline,
  'file-tray-outline': fileTrayOutline,
  'add-outline': addOutline,
  'create-outline': createOutline,
  'alert-circle-outline': alertCircleOutline,
  'moon-outline': moonOutline,
  'time-outline': timeOutline,
  'remove-outline': removeOutline,
  'trash-outline': trashOutline,
  'checkmark-done-outline': checkmarkDoneOutline,
  'storefront-outline': storefrontOutline,
  'camera-outline': cameraOutline,
  'images-outline': imagesOutline,
  'link-outline': linkOutline,
  'location-outline': locationOutline,
  'map-outline': mapOutline,
  'navigate-outline': navigateOutline,
  'cloud-offline-outline': cloudOfflineOutline,
  'cloud-done-outline': cloudDoneOutline,
  'sync-outline': syncOutline,
  'refresh-outline': refreshOutline,
  'call-outline': callOutline,
  'business-outline': businessOutline,
  'person-circle-outline': personCircleOutline,
  'wallet-outline': walletOutline,
});

bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    importProvidersFrom(IonicModule.forRoot({ navAnimation: transisiHalamanKustom })),
    provideRouter(routes),
    provideHttpClient(),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
});
