import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProdukService } from '../../services/produk.service';
import { KeranjangService } from '../../services/keranjang.service';
import { NetworkService } from '../../services/network.service';
import { DexieService } from '../../services/dexie.service';
import { Produk } from '../../models/produk.model';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';

@Component({
  selector: 'app-produk',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    ProductCardComponent,
    EmptyStateComponent,
    AppHeaderComponent,
  ],
  templateUrl: './produk.page.html',
  styleUrls: ['./produk.page.scss'],
})
export class ProdukPage implements OnInit, OnDestroy {
  keyword = '';
  semuaProduk: Produk[] = [];
  daftarProduk: Produk[] = [];

  sedangMemuat = false;
  dariCache = false;
  pesanError = '';
  waktuSinkron: string | null = null;
  private subs = new Subscription();

  constructor(
    private produkService: ProdukService,
    private keranjangService: KeranjangService,
    private networkService: NetworkService,
    private dexieService: DexieService,
    private router: Router,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Otomatis refresh tampilan saat koneksi kembali online & tersinkron (Tugas 6)
    this.subs.add(
      this.networkService.onlineReconnect$.subscribe(() => {
        this.muatProduk();
      })
    );
    this.muatProduk();
  }

  ionViewWillEnter(): void {
    this.muatProduk();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  muatProduk(event?: any): void {
    this.sedangMemuat = !event;
    this.pesanError = '';

    this.produkService.getProdukList().subscribe({
      next: (hasil) => {
        this.semuaProduk = hasil.data;
        this.dariCache = hasil.dariCache;
        this.pesanError = hasil.pesanError ?? '';
        this.waktuSinkron = this.dexieService.getWaktuSinkronTerakhir();
        this.filterProduk();
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
      error: () => {
        this.pesanError = 'Gagal memuat daftar produk dari server.';
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
    });
  }

  /** Filter real-time via two-way binding ngModel tanpa tombol submit */
  filterProduk(): void {
    const k = (this.keyword || '').trim().toLowerCase();
    if (!k) {
      this.daftarProduk = [...this.semuaProduk];
    } else {
      this.daftarProduk = this.semuaProduk.filter(
        (p) => p.nama.toLowerCase().includes(k) || p.kategori.toLowerCase().includes(k)
      );
    }
  }

  bukaDetail(produk: Produk): void {
    this.router.navigate(['/produk', produk.id]);
  }

  bukaTambahProduk(): void {
    this.router.navigate(['/produk/tambah']);
  }

  bukaHalamanOffline(): void {
    this.router.navigate(['/offline']);
  }

  async tambahKeKeranjang(produk: Produk): Promise<void> {
    this.keranjangService.tambah(produk);
    const toast = await this.toastCtrl.create({
      message: `${produk.nama} ditambahkan ke keranjang`,
      duration: 1200,
      color: 'success',
      position: 'bottom',
    });
    await toast.present();
  }
}
