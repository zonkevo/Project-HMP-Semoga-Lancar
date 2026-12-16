import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AlertController, IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { KeranjangService, ItemKeranjang } from '../../services/keranjang.service';
import { TransaksiService } from '../../services/transaksi.service';
import { ProdukService } from '../../services/produk.service';
import { NetworkService } from '../../services/network.service';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-transaksi',
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, AppHeaderComponent, EmptyStateComponent],
  templateUrl: './transaksi.page.html',
  styleUrls: ['./transaksi.page.scss'],
})
export class TransaksiPage implements OnInit {
  items: ItemKeranjang[] = [];

  // Data pelanggan & pembayaran untuk Nested JSON transaksi (Tugas 2)
  namaPelanggan = 'Pelanggan Umum';
  noHpPelanggan = '-';
  alamatPelanggan = 'Pembelian Langsung di Toko';
  metodePembayaran = 'Tunai';

  constructor(
    private keranjangService: KeranjangService,
    private transaksiService: TransaksiService,
    private produkService: ProdukService,
    private networkService: NetworkService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.muatKeranjang();
  }

  ionViewWillEnter(): void {
    this.muatKeranjang();
  }

  private muatKeranjang(): void {
    this.items = this.keranjangService.getItems();
  }

  tambahQty(produkId: number): void {
    const item = this.items.find((i) => i.produk.id === produkId);
    if (item && item.qty < item.produk.stok) {
      this.keranjangService.tambah(item.produk);
    }
    this.muatKeranjang();
  }

  kurangiQty(produkId: number): void {
    this.keranjangService.kurangi(produkId);
    this.muatKeranjang();
  }

  hapusItem(produkId: number): void {
    this.keranjangService.hapus(produkId);
    this.muatKeranjang();
  }

  getTotalHarga(): number {
    return this.keranjangService.getTotalHarga();
  }

  async konfirmasiTransaksi(): Promise<void> {
    if (this.items.length === 0) return;

    if (!this.networkService.isOnline()) {
      const toast = await this.toastCtrl.create({
        message: 'Perangkat sedang offline. Keranjang tetap aman tersimpan; sambungkan internet untuk menyelesaikan transaksi ke server.',
        duration: 2800,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Konfirmasi Transaksi',
      message: `Pelanggan: ${this.namaPelanggan || 'Pelanggan Umum'} (${this.metodePembayaran}). Total belanja Rp ${this.getTotalHarga().toLocaleString('id-ID')}. Simpan transaksi ini ke server?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        { text: 'Konfirmasi', handler: () => this.prosesTransaksi() },
      ],
    });
    await alert.present();
  }

  bukaRiwayat(): void {
    this.router.navigate(['/riwayat']);
  }

  private async prosesTransaksi(): Promise<void> {
    const loading = await this.loadingCtrl.create({
      message: 'Menyimpan transaksi ke server...',
    });
    await loading.present();

    const itemsTransaksi = this.items.map((i) => ({
      produkId: i.produk.id,
      nama: i.produk.nama,
      qty: i.qty,
      hargaJual: i.produk.hargaJual,
      subtotal: i.qty * i.produk.hargaJual,
    }));

    this.transaksiService
      .simpanTransaksi({
        pelanggan: {
          nama: this.namaPelanggan.trim() || 'Pelanggan Umum',
          noHp: this.noHpPelanggan.trim() || '-',
          alamat: this.alamatPelanggan.trim() || 'Pembelian Langsung di Toko',
        },
        metodePembayaran: this.metodePembayaran,
        total: this.getTotalHarga(),
        items: itemsTransaksi,
      })
      .subscribe({
        next: async (res: any) => {
          await loading.dismiss();
          if (res?.result === 'success') {
            this.keranjangService.kosongkan();
            this.muatKeranjang();
            // Refresh cache produk karena stok di server baru berkurang
            this.produkService.sinkronkanData();

            const toast = await this.toastCtrl.create({
              message: 'Transaksi berhasil disimpan ke server & stok diperbarui!',
              duration: 2000,
              color: 'success',
              position: 'bottom',
            });
            await toast.present();
          } else {
            await this.tampilkanError(res?.message || 'Gagal menyimpan transaksi di server.');
          }
        },
        error: async () => {
          await loading.dismiss();
          await this.tampilkanError('Gagal menghubungi server API. Keranjang Anda tetap tersimpan di perangkat.');
        },
      });
  }

  private async tampilkanError(pesan: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2600,
      color: 'danger',
      position: 'bottom',
    });
    await toast.present();
  }
}
