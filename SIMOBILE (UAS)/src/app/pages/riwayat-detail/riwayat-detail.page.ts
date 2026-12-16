import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import { TransaksiService, Transaksi } from '../../services/transaksi.service';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';
import { EmptyStateComponent } from '../../components/empty-state/empty-state.component';

@Component({
  selector: 'app-riwayat-detail',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent, EmptyStateComponent],
  templateUrl: './riwayat-detail.page.html',
})
export class RiwayatDetailPage implements OnInit {
  transaksi: Transaksi | null = null;
  sedangMemuat = false;
  dariCache = false;
  pesanError = '';

  constructor(
    private route: ActivatedRoute,
    private transaksiService: TransaksiService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.muatDetail();
  }

  muatDetail(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.sedangMemuat = true;
    this.pesanError = '';

    this.transaksiService.getTransaksiDetail(id).subscribe({
      next: (hasil) => {
        this.transaksi = hasil.data;
        this.dariCache = hasil.dariCache;
        this.pesanError = hasil.pesanError ?? '';
        this.sedangMemuat = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.pesanError = 'Gagal memuat detail transaksi dari server.';
        this.sedangMemuat = false;
        this.cdr.markForCheck();
      },
    });
  }
}
