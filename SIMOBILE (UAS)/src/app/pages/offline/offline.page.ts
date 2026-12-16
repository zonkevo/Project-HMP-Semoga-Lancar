import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { NetworkService } from '../../services/network.service';
import { DexieService } from '../../services/dexie.service';
import { ProdukService } from '../../services/produk.service';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';

@Component({
  selector: 'app-offline',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent],
  templateUrl: './offline.page.html',
  styleUrls: ['./offline.page.scss'],
})
export class OfflinePage implements OnInit {
  jumlahCacheProduk = 0;
  waktuSinkron: string | null = null;
  sedangOnline = false;

  constructor(
    private networkService: NetworkService,
    private dexieService: DexieService,
    private produkService: ProdukService,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async ngOnInit(): Promise<void> {
    this.sedangOnline = this.networkService.isOnline();
    this.waktuSinkron = this.dexieService.getWaktuSinkronTerakhir();
    const cached = await this.dexieService.ambilCacheProduk();
    this.jumlahCacheProduk = cached.length;
  }

  async cobaMuatUlang(): Promise<void> {
    this.sedangOnline = navigator.onLine;
    if (!this.sedangOnline) {
      const toast = await this.toastCtrl.create({
        message: 'Perangkat masih offline. Periksa Wi-Fi atau data seluler Anda.',
        duration: 2200,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    await this.produkService.sinkronkanData();
    this.router.navigate(['/tabs/produk']);
  }

  lihatProdukOffline(): void {
    this.router.navigate(['/tabs/produk']);
  }
}
