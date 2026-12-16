import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Produk } from '../models/produk.model';

export interface ItemKeranjang {
  produk: Produk;
  qty: number;
}

const KUNCI_KERANJANG = 'simobile-keranjang';

/**
 * Mengelola keranjang belanja dan menyimpannya ke Local Storage (Week 10 & Tugas 4)
 * agar isi keranjang yang belum checkout tidak hilang saat aplikasi ditutup.
 */
@Injectable({
  providedIn: 'root',
})
export class KeranjangService {
  private items: ItemKeranjang[] = [];
  private totalItemSubject = new BehaviorSubject<number>(0);
  readonly totalItem$ = this.totalItemSubject.asObservable();

  constructor() {
    this.muatDariLocalStorage();
  }

  private muatDariLocalStorage(): void {
    try {
      const tersimpan = localStorage.getItem(KUNCI_KERANJANG);
      if (tersimpan) {
        const parsed = JSON.parse(tersimpan);
        if (Array.isArray(parsed)) {
          this.items = parsed;
        }
      }
    } catch {
      this.items = [];
    }
    this.perbaruiCounter();
  }

  private simpanKeLocalStorage(): void {
    localStorage.setItem(KUNCI_KERANJANG, JSON.stringify(this.items));
    this.perbaruiCounter();
  }

  private perbaruiCounter(): void {
    this.totalItemSubject.next(this.getTotalItem());
  }

  getItems(): ItemKeranjang[] {
    return this.items;
  }

  tambah(produk: Produk): void {
    if (produk.stok <= 0) return;

    const existing = this.items.find((i) => i.produk.id === produk.id);
    if (existing) {
      if (existing.qty < produk.stok) {
        existing.qty += 1;
      }
    } else {
      this.items.push({ produk, qty: 1 });
    }
    this.simpanKeLocalStorage();
  }

  kurangi(produkId: number): void {
    const existing = this.items.find((i) => i.produk.id === produkId);
    if (!existing) return;

    existing.qty -= 1;
    if (existing.qty <= 0) {
      this.hapus(produkId);
    } else {
      this.simpanKeLocalStorage();
    }
  }

  hapus(produkId: number): void {
    this.items = this.items.filter((i) => i.produk.id !== produkId);
    this.simpanKeLocalStorage();
  }

  getTotalItem(): number {
    return this.items.reduce((total, i) => total + i.qty, 0);
  }

  getTotalHarga(): number {
    return this.items.reduce((total, i) => total + i.qty * i.produk.hargaJual, 0);
  }

  kosongkan(): void {
    this.items = [];
    localStorage.removeItem(KUNCI_KERANJANG);
    this.perbaruiCounter();
  }
}
