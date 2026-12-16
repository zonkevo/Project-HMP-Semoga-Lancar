import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { ThemeService } from '../../services/theme.service';
import { NetworkService } from '../../services/network.service';
import { DexieService } from '../../services/dexie.service';
import { ProdukService } from '../../services/produk.service';
import { TransaksiService } from '../../services/transaksi.service';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent],
  templateUrl: './profil.page.html',
})
export class ProfilPage implements OnInit, OnDestroy {
  modeGelap = false;
  sedangOnline = true;
  waktuSinkron: string | null = null;
  private subs = new Subscription();

  constructor(
    private themeService: ThemeService,
    private networkService: NetworkService,
    private dexieService: DexieService,
    private produkService: ProdukService,
    private transaksiService: TransaksiService,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.modeGelap = this.themeService.isModeGelap();
    this.waktuSinkron = this.dexieService.getWaktuSinkronTerakhir();
    this.subs.add(
      this.networkService.online$.subscribe((status) => {
        this.sedangOnline = status;
      })
    );
  }

  ionViewWillEnter(): void {
    this.waktuSinkron = this.dexieService.getWaktuSinkronTerakhir();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  toggleModeGelap(event: CustomEvent): void {
    const aktif = (event.detail as { checked: boolean }).checked;
    this.themeService.toggle(aktif);
  }

  async sinkronManual(): Promise<void> {
    if (!this.sedangOnline) {
      const toast = await this.toastCtrl.create({
        message: 'Tidak dapat sinkronisasi saat perangkat offline.',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Menyinkronkan data dari server...' });
    await loading.present();

    const okProduk = await this.produkService.sinkronkanData();
    await this.transaksiService.sinkronkanTransaksi();
    this.waktuSinkron = this.dexieService.getWaktuSinkronTerakhir();

    await loading.dismiss();
    const toast = await this.toastCtrl.create({
      message: okProduk ? 'Sinkronisasi data berhasil!' : 'Gagal terhubung ke server API.',
      duration: 2000,
      color: okProduk ? 'success' : 'danger',
    });
    await toast.present();
  }

  bukaPetaCabang(): void {
    this.router.navigate(['/cabang']);
  }
}
