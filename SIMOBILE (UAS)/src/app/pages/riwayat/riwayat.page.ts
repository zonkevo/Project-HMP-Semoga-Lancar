import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { TransaksiService, Transaksi } from '../../services/transaksi.service';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-riwayat',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent, EmptyStateComponent],
  templateUrl: './riwayat.page.html',
})
export class RiwayatPage implements OnInit {
  daftarTransaksi: Transaksi[] = [];
  sedangMemuat = false;
  dariCache = false;
  pesanError = '';

  constructor(
    private transaksiService: TransaksiService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.muatData();
  }

  ionViewWillEnter(): void {
    this.muatData();
  }

  muatData(event?: any): void {
    this.sedangMemuat = !event;
    this.pesanError = '';

    this.transaksiService.getTransaksiList().subscribe({
      next: (hasil) => {
        this.daftarTransaksi = hasil.data;
        this.dariCache = hasil.dariCache;
        this.pesanError = hasil.pesanError ?? '';
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
      error: () => {
        this.pesanError = 'Gagal memuat riwayat transaksi dari server.';
        this.sedangMemuat = false;
        if (event) event.target.complete();
        this.cdr.markForCheck();
      },
    });
  }

  bukaDetail(transaksi: Transaksi): void {
    this.router.navigate(['/riwayat', transaksi.id]);
  }
}
