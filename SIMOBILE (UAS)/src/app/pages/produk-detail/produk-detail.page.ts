import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController, IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { ProdukService } from '../../services/produk.service';
import { Produk } from '../../models/produk.model';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-produk-detail',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent, EmptyStateComponent],
  templateUrl: './produk-detail.page.html',
  styleUrls: ['./produk-detail.page.scss'],
})
export class ProdukDetailPage implements OnInit {
  produk: Produk | null = null;
  keuntunganPerItem = 0;
  gambarGagal = false;

  sedangMemuat = false;
  dariCache = false;
  pesanError = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private produkService: ProdukService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.muatProduk();
  }

  ionViewWillEnter(): void {
    this.muatProduk();
  }

  muatProduk(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.sedangMemuat = true;
    this.pesanError = '';
    this.gambarGagal = false;

    this.produkService.getProdukDetail(id).subscribe({
      next: (hasil) => {
        this.produk = hasil.data;
        this.dariCache = hasil.dariCache;
        this.pesanError = hasil.pesanError ?? '';
        if (this.produk) {
          this.keuntunganPerItem = this.produk.hargaJual - this.produk.hargaBeli;
        }
        this.sedangMemuat = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.pesanError = 'Gagal memuat detail produk dari server.';
        this.sedangMemuat = false;
        this.cdr.markForCheck();
      },
    });
  }

  onGambarError(): void {
    this.gambarGagal = true;
  }

  bukaEdit(): void {
    if (this.produk) {
      this.router.navigate(['/produk/edit', this.produk.id]);
    }
  }

  async konfirmasiHapus(): Promise<void> {
    if (!this.produk) return;
    const alert = await this.alertCtrl.create({
      header: 'Hapus Produk',
      message: `Yakin ingin menghapus "${this.produk.nama}" secara permanen dari server?`,
      buttons: [
        { text: 'Batal', role: 'cancel' },
        {
          text: 'Hapus',
          role: 'destructive',
          handler: () => this.hapusProduk(),
        },
      ],
    });
    await alert.present();
  }

  private async hapusProduk(): Promise<void> {
    if (!this.produk) return;
    const loading = await this.loadingCtrl.create({ message: 'Menghapus produk...' });
    await loading.present();

    this.produkService.hapusProduk(this.produk.id).subscribe({
      next: async (res: any) => {
        await loading.dismiss();
        if (res?.result === 'success') {
          const toast = await this.toastCtrl.create({
            message: 'Produk berhasil dihapus dari server.',
            duration: 1800,
            color: 'success',
          });
          await toast.present();
          this.router.navigate(['/tabs/produk']);
        } else {
          await this.tampilkanError(res?.message || 'Gagal menghapus produk.');
        }
      },
      error: async () => {
        await loading.dismiss();
        await this.tampilkanError('Gagal terhubung ke server. Pastikan koneksi internet aktif untuk menghapus produk.');
      },
    });
  }

  private async tampilkanError(pesan: string): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2500,
      color: 'danger',
    });
    await toast.present();
  }
}
