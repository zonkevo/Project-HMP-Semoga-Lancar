import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, firstValueFrom, from } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Produk } from '../models/produk.model';
import { DexieService } from './dexie.service';
import { NetworkService } from './network.service';

export interface HasilProdukList {
  data: Produk[];
  dariCache: boolean;
  pesanError?: string;
}

export interface HasilProdukDetail {
  data: Produk | null;
  dariCache: boolean;
  pesanError?: string;
}

/**
 * Service pengelolaan produk via REST API PHP + MySQL (Week 8 & 9),
 * dilengkapi fallback cache IndexedDB Dexie.js saat offline (Week 11 & Tugas 6),
 * serta upload foto kamera base64 (Week 10 & Tugas 5).
 */
@Injectable({
  providedIn: 'root',
})
export class ProdukService {
  private readonly apiUrl = environment.apiUrl;
  private produkTerakhir = new BehaviorSubject<Produk[]>([]);
  readonly produk$ = this.produkTerakhir.asObservable();

  constructor(
    private http: HttpClient,
    private dexieService: DexieService,
    private networkService: NetworkService
  ) {}

  /** Mengubah path relatif `images/...` dari server menjadi URL lengkap */
  resolveGambarUrl(gambar?: string): string {
    if (!gambar) return '';
    if (gambar.startsWith('http://') || gambar.startsWith('https://') || gambar.startsWith('data:') || gambar.startsWith('assets/')) {
      return gambar;
    }
    return `${this.apiUrl}/${gambar.replace(/^\/+/, '')}`;
  }

  private normalisasiProduk(p: Produk): Produk {
    return {
      ...p,
      id: Number(p.id),
      hargaBeli: Number(p.hargaBeli),
      hargaJual: Number(p.hargaJual),
      stok: Number(p.stok),
      gambar: this.resolveGambarUrl(p.gambar),
    };
  }

  /** Ambil daftar produk dari REST API, otomatis simpan ke IndexedDB & fallback ke cache bila offline */
  getProdukList(keyword = ''): Observable<HasilProdukList> {
    const k = (keyword || '').trim();
    const url = k
      ? `${this.apiUrl}/products.php?search=${encodeURIComponent(k)}`
      : `${this.apiUrl}/products.php`;

    if (!this.networkService.isOnline()) {
      return from(this.ambilDariCache(k)).pipe(
        map((cached) => ({
          data: cached,
          dariCache: true,
          pesanError: 'Perangkat sedang offline. Menampilkan data produk terakhir dari penyimpanan lokal.',
        }))
      );
    }

    return this.http.get<Produk[]>(url).pipe(
      map((res) => (Array.isArray(res) ? res.map((p) => this.normalisasiProduk(p)) : [])),
      tap((data) => {
        if (!k) {
          this.produkTerakhir.next(data);
          this.dexieService.simpanCacheProduk(data).catch((err) => console.error('Gagal simpan cache IndexedDB:', err));
        }
      }),
      map((data) => ({ data, dariCache: false })),
      catchError(() =>
        from(this.ambilDariCache(k)).pipe(
          map((cached) => ({
            data: cached,
            dariCache: true,
            pesanError:
              cached.length > 0
                ? 'Server tidak dapat dijangkau. Menampilkan data terakhir dari cache offline.'
                : 'Gagal menghubungi server API. Periksa koneksi internet atau konfigurasi server backend.',
          }))
        )
      )
    );
  }

  private async ambilDariCache(keyword: string): Promise<Produk[]> {
    const semua = await this.dexieService.ambilCacheProduk();
    const normal = semua.map((p) => this.normalisasiProduk(p));
    this.produkTerakhir.next(normal);
    if (!keyword) return normal;
    const lower = keyword.toLowerCase();
    return normal.filter(
      (p) => p.nama.toLowerCase().includes(lower) || p.kategori.toLowerCase().includes(lower)
    );
  }

  /** Ambil detail 1 produk via API (product_detail.php?id=...) dengan fallback IndexedDB */
  getProdukDetail(id: number): Observable<HasilProdukDetail> {
    if (!this.networkService.isOnline()) {
      return from(this.dexieService.ambilProdukById(id)).pipe(
        map((p) => ({
          data: p ? this.normalisasiProduk(p) : null,
          dariCache: true,
          pesanError: 'Mode offline: menampilkan detail produk dari cache lokal.',
        }))
      );
    }

    return this.http.get<Produk>(`${this.apiUrl}/product_detail.php?id=${id}`).pipe(
      map((p) => ({ data: this.normalisasiProduk(p), dariCache: false })),
      catchError(() =>
        from(this.dexieService.ambilProdukById(id)).pipe(
          map((p) => ({
            data: p ? this.normalisasiProduk(p) : null,
            dariCache: true,
            pesanError: p
              ? 'Server tidak terjangkau. Menampilkan detail dari cache lokal.'
              : 'Gagal memuat detail produk dari server.',
          }))
        )
      )
    );
  }

  /** Tambah produk baru ke database via POST application/x-www-form-urlencoded (Week 9) */
  tambahProduk(produk: Omit<Produk, 'id'>): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('nama', produk.nama);
    body.set('kategori', produk.kategori);
    body.set('hargaBeli', String(produk.hargaBeli));
    body.set('hargaJual', String(produk.hargaJual));
    body.set('stok', String(produk.stok));
    body.set('gambar', produk.gambar ?? '');

    return this.http.post(`${this.apiUrl}/new_product.php`, body.toString(), { headers });
  }

  /** Update produk di database via POST (Week 9) */
  updateProduk(produk: Produk): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', String(produk.id));
    body.set('nama', produk.nama);
    body.set('kategori', produk.kategori);
    body.set('hargaBeli', String(produk.hargaBeli));
    body.set('hargaJual', String(produk.hargaJual));
    body.set('stok', String(produk.stok));
    body.set('gambar', produk.gambar ?? '');

    return this.http.post(`${this.apiUrl}/update_product.php`, body.toString(), { headers });
  }

  /** Hapus produk dari database via POST (Week 9) */
  hapusProduk(id: number): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', String(id));

    return this.http.post(`${this.apiUrl}/delete_product.php`, body.toString(), { headers });
  }

  /** Upload foto base64 hasil Capacitor Camera ke upload_image.php (Week 10) */
  uploadGambar(namaProduk: string, base64: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', namaProduk);
    body.set('base64', base64);

    return this.http.post(`${this.apiUrl}/upload_image.php`, body.toString(), { headers });
  }

  /** Sinkronisasi otomatis produk dari API ke IndexedDB saat koneksi kembali online */
  async sinkronkanData(): Promise<boolean> {
    try {
      const res = await firstValueFrom(this.http.get<Produk[]>(`${this.apiUrl}/products.php`));
      if (Array.isArray(res)) {
        const normal = res.map((p) => this.normalisasiProduk(p));
        await this.dexieService.simpanCacheProduk(normal);
        this.produkTerakhir.next(normal);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
}
