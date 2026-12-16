import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

/**
 * Memantau status koneksi internet perangkat (online/offline)
 * dan memicu event sinkronisasi otomatis saat koneksi kembali tersedia (Tugas 6).
 */
@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  private statusOnline = new BehaviorSubject<boolean>(navigator.onLine);
  readonly online$ = this.statusOnline.asObservable();

  private reconnectSubject = new Subject<void>();
  readonly onlineReconnect$ = this.reconnectSubject.asObservable();

  constructor() {
    window.addEventListener('online', () => {
      this.statusOnline.next(true);
      this.reconnectSubject.next();
    });

    window.addEventListener('offline', () => {
      this.statusOnline.next(false);
    });
  }

  isOnline(): boolean {
    return this.statusOnline.value;
  }
}
