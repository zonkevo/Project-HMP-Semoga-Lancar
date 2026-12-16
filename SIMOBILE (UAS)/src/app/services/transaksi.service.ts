import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, firstValueFrom, from } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ItemTransaksi, Pelanggan, Transaksi } from '../models/transaksi.model';
import { DexieService } from './dexie.service';
import { NetworkService } from './network.service';

export { ItemTransaksi, Pelanggan, Transaksi };

export interface HasilTransaksiList {
  data: Transaksi[];
  dariCache: boolean;
  pesanError?: string;
}

export interface HasilTransaksiDetail {
  data: Transaksi | null;
  dariCache: boolean;
  pesanError?: string;
}

/**
 * Mengelola transaksi melalui REST API PHP + MySQL dengan struktur Nested JSON
 * (pelanggan + array items), serta cache IndexedDB agar riwayat tetap bisa
 * dibaca saat offline.
 */
@Injectable({
  providedIn: 'root',
})
export class TransaksiService {
  private readonly apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    private dexieService: DexieService,
    private networkService: NetworkService
  ) {}

  getTransaksiList(): Observable<HasilTransaksiList> {
    if (!this.networkService.isOnline()) {
      return from(this.dexieService.ambilCacheTransaksi()).pipe(
        map((cached) => ({
          data: cached,
          dariCache: true,
          pesanError: 'Mode offline: menampilkan riwayat transaksi terakhir dari cache lokal.',
        }))
      );
    }

    return this.http.get<Transaksi[]>(`${this.apiUrl}/transactions.php`).pipe(
      map((res) => (Array.isArray(res) ? res : [])),
      tap((data) => {
        this.dexieService.simpanCacheTransaksi(data).catch((err) => console.error('Gagal cache transaksi:', err));
      }),
      map((data) => ({ data, dariCache: false })),
      catchError(() =>
        from(this.dexieService.ambilCacheTransaksi()).pipe(
          map((cached) => ({
            data: cached,
            dariCache: true,
            pesanError:
              cached.length > 0
                ? 'Server tidak dapat dijangkau. Menampilkan riwayat terakhir dari cache.'
                : 'Gagal memuat riwayat transaksi dari server.',
          }))
        )
      )
    );
  }

  getTransaksiDetail(id: number): Observable<HasilTransaksiDetail> {
    if (!this.networkService.isOnline()) {
      return from(this.dexieService.ambilTransaksiById(id)).pipe(
        map((trx) => ({
          data: trx ?? null,
          dariCache: true,
          pesanError: 'Mode offline: menampilkan detail transaksi dari cache lokal.',
        }))
      );
    }

    return this.http.get<Transaksi>(`${this.apiUrl}/transaction_detail.php?id=${id}`).pipe(
      map((trx) => ({ data: trx, dariCache: false })),
      catchError(() =>
        from(this.dexieService.ambilTransaksiById(id)).pipe(
          map((trx) => ({
            data: trx ?? null,
            dariCache: true,
            pesanError: trx
              ? 'Server tidak terjangkau. Menampilkan detail transaksi dari cache.'
              : 'Gagal memuat detail transaksi dari server.',
          }))
        )
      )
    );
  }

  simpanTransaksi(payload: {
    pelanggan: Pelanggan;
    metodePembayaran: string;
    total: number;
    items: ItemTransaksi[];
  }): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('pelanggan_nama', payload.pelanggan.nama || 'Pelanggan Umum');
    body.set('pelanggan_hp', payload.pelanggan.noHp || '-');
    body.set('pelanggan_alamat', payload.pelanggan.alamat || 'Pembelian Langsung di Toko');
    body.set('metode_pembayaran', payload.metodePembayaran || 'Tunai');
    body.set('total', String(payload.total));
    body.set('items', JSON.stringify(payload.items));

    return this.http.post(`${this.apiUrl}/new_transaction.php`, body.toString(), { headers });
  }

  async sinkronkanTransaksi(): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.http.get<Transaksi[]>(`${this.apiUrl}/transactions.php`));
      if (Array.isArray(res)) {
        await this.dexieService.simpanCacheTransaksi(res);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  hitungTransaksiHariIni(daftar: Transaksi[]): number {
    const hariIni = new Date().toDateString();
    return daftar.filter((t) => new Date(t.tanggal).toDateString() === hariIni).length;
  }

  hitungProdukTerlarisId(daftar: Transaksi[]): number | null {
    if (daftar.length === 0) return null;
    const totalTerjual = new Map<number, number>();
    daftar.forEach((t) => {
      (t.items || []).forEach((item) => {
        totalTerjual.set(item.produkId, (totalTerjual.get(item.produkId) || 0) + Number(item.qty));
      });
    });

    let idTerlaris: number | null = null;
    let qtyTertinggi = 0;
    totalTerjual.forEach((qty, produkId) => {
      if (qty > qtyTertinggi) {
        qtyTertinggi = qty;
        idTerlaris = produkId;
      }
    });
    return idTerlaris;
  }
}
