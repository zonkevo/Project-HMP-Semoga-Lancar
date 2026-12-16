import { Injectable } from '@angular/core';
import Dexie from 'dexie';
import { Produk } from '../models/produk.model';
import { Transaksi } from '../models/transaksi.model';

const KUNCI_WAKTU_SINKRON = 'simobile-waktu-sinkron';

/**
 * Service IndexedDB menggunakan Dexie.js (sesuai materi Week 11).
 * Menyimpan cache daftar produk dan riwayat transaksi agar aplikasi
 * tetap menampilkan data terakhir saat perangkat offline (Tugas 6).
 */
@Injectable({
  providedIn: 'root',
})
export class DexieService extends Dexie {
  produkCache: Dexie.Table<Produk, number>;
  transaksiCache: Dexie.Table<Transaksi, number>;

  constructor() {
    super('SimobileDatabase');
    this.version(1).stores({
      produkCache: 'id, nama, kategori',
      transaksiCache: 'id, tanggal',
    });
    this.produkCache = this.table('produkCache');
    this.transaksiCache = this.table('transaksiCache');
  }

  async simpanCacheProduk(daftar: Produk[]): Promise<void> {
    await this.transaction('rw', this.produkCache, async () => {
      await this.produkCache.clear();
      if (daftar.length > 0) {
        await this.produkCache.bulkPut(daftar);
      }
    });
    localStorage.setItem(KUNCI_WAKTU_SINKRON, new Date().toISOString());
  }

  async ambilCacheProduk(): Promise<Produk[]> {
    return this.produkCache.toArray();
  }

  async ambilProdukById(id: number): Promise<Produk | undefined> {
    return this.produkCache.get(id);
  }

  async simpanCacheTransaksi(daftar: Transaksi[]): Promise<void> {
    await this.transaction('rw', this.transaksiCache, async () => {
      await this.transaksiCache.clear();
      if (daftar.length > 0) {
        await this.transaksiCache.bulkPut(daftar);
      }
    });
  }

  async ambilCacheTransaksi(): Promise<Transaksi[]> {
    return this.transaksiCache.toArray();
  }

  async ambilTransaksiById(id: number): Promise<Transaksi | undefined> {
    return this.transaksiCache.get(id);
  }

  getWaktuSinkronTerakhir(): string | null {
    return localStorage.getItem(KUNCI_WAKTU_SINKRON);
  }
}
