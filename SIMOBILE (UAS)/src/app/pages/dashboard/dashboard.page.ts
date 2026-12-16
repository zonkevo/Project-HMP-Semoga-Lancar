import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { ProdukService } from '../../services/produk.service';
import { TransaksiService } from '../../services/transaksi.service';
import { NetworkService } from '../../services/network.service';
import { Produk } from '../../models/produk.model';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { ProductCardComponent } from '../../components/product-card/product-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent, ProductCardComponent],
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit, OnDestroy {
  totalProduk = 0;
  totalTransaksiHariIni = 0;
  produkTerlaris: Produk | null = null;
  tanggalHariIni = new Date();

  sedangMemuat = false;
  dariCache = false;
  pesanError = '';
  private subs = new Subscription();

  constructor(
    private produkService: ProdukService,
    private transaksiService: TransaksiService,
    private networkService: NetworkService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subs.add(
      this.networkService.onlineReconnect$.subscribe(() => {
        this.muatData();
      })
    );
    this.muatData();
  }

  ionViewWillEnter(): void {
    this.muatData();
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  muatData(event?: any): void {
    this.sedangMemuat = !event;
    this.pesanError = '';

    forkJoin({
      produk: this.produkService.getProdukList(),
      transaksi: this.transaksiService.getTransaksiList(),
    }).subscribe({
      next: ({ produk, transaksi }) => {
        const daftarProduk = produk.data;
        const daftarTransaksi = transaksi.data;

        this.totalProduk = daftarProduk.length;
        this.totalTransaksiHariIni = this.transaksiService.hitungTransaksiHariIni(daftarTransaksi);

        const idTerlaris = this.transaksiService.hitungProdukTerlarisId(daftarTransaksi);
        if (idTerlaris !== null) {
          this.produkTerlaris = daftarProduk.find((p) => p.id === idTerlaris) ?? daftarProduk[0] ?? null;
        } else {
          this.produkTerlaris = daftarProduk[0] ?? null;
        }

        this.dariCache = produk.dariCache || transaksi.dariCache;
        this.pesanError = produk.pesanError || transaksi.pesanError || '';
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
      error: () => {
        this.pesanError = 'Gagal memuat ringkasan dashboard dari server.';
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
    });
  }

  bukaDetailTerlaris(produk: Produk): void {
    this.router.navigate(['/produk', produk.id]);
  }

  bukaPetaCabang(): void {
    this.router.navigate(['/cabang']);
  }
}
