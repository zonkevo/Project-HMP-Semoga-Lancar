import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { ThemeService } from './services/theme.service';
import { NetworkService } from './services/network.service';
import { ProdukService } from './services/produk.service';
import { TransaksiService } from './services/transaksi.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, IonicModule, RouterModule],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  tampilkanSplash = true;
  sedangOnline = true;
  private subs = new Subscription();

  menuTambahan = [
    { judul: 'Lokasi Cabang', icon: 'map-outline', url: '/cabang' },
    { judul: 'Pengaturan', icon: 'settings-outline', url: '/tabs/profil' },
    { judul: 'Tentang Aplikasi', icon: 'information-circle-outline', url: '/tentang' },
  ];

  constructor(
    private themeService: ThemeService,
    private networkService: NetworkService,
    private produkService: ProdukService,
    private transaksiService: TransaksiService,
    private toastCtrl: ToastController
  ) {
    // Aktifkan PWA Elements agar antarmuka web Capacitor Camera berjalan di browser (Week 10)
    defineCustomElements(window);
  }

  ngOnInit(): void {
    // Splash screen PWA/app (Tugas 7)
    setTimeout(() => {
      this.tampilkanSplash = false;
    }, 1200);

    // Pantau status koneksi online/offline
    this.subs.add(
      this.networkService.online$.subscribe((status) => {
        this.sedangOnline = status;
      })
    );

    // Sinkronisasi otomatis ke IndexedDB begitu internet kembali menyala (Tugas 6)
    this.subs.add(
      this.networkService.onlineReconnect$.subscribe(async () => {
        const produkOk = await this.produkService.sinkronkanData();
        await this.transaksiService.sinkronkanTransaksi();

        const toast = await this.toastCtrl.create({
          message: produkOk
            ? 'Koneksi kembali tersambung. Data produk & transaksi berhasil disinkronkan!'
            : 'Koneksi kembali tersambung, tetapi server API belum dapat dijangkau.',
          duration: 2800,
          color: produkOk ? 'success' : 'warning',
          position: 'top',
          icon: produkOk ? 'cloud-done-outline' : 'alert-circle-outline',
        });
        await toast.present();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  async logout(): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: 'Sesi kasir aktif (mode demo).',
      duration: 1800,
      color: 'medium',
      position: 'bottom',
    });
    await toast.present();
  }
}
