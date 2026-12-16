import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Cabang } from '../models/cabang.model';

/**
 * Menyediakan daftar lokasi cabang Toko Makmur Jaya (Pusat + 2 Cabang Baru)
 * dari REST API (branches.php) dengan fallback lokal agar peta tetap bisa
 * menampilkan lokasi cabang walau API belum tersedia/offline (Tugas 8).
 */
@Injectable({
  providedIn: 'root',
})
export class CabangService {
  private readonly apiUrl = environment.apiUrl;

  readonly cabangDefault: Cabang[] = [
    {
      id: 1,
      nama: 'Toko Makmur Jaya — Pusat (Rungkut)',
      alamat: 'Jl. Raya Kalirungkut No. 88, Rungkut, Surabaya',
      jamOperasional: 'Setiap Hari, 07.00 – 21.00 WIB',
      latitude: -7.3204,
      longitude: 112.7681,
      telepon: '031-8491234',
    },
    {
      id: 2,
      nama: 'Toko Makmur Jaya — Cabang Tenggilis',
      alamat: 'Jl. Raya Tenggilis Mejoyo No. 24, Tenggilis, Surabaya',
      jamOperasional: 'Senin – Sabtu, 07.30 – 20.30 WIB',
      latitude: -7.3192,
      longitude: 112.7538,
      telepon: '031-8495678',
    },
    {
      id: 3,
      nama: 'Toko Makmur Jaya — Cabang Gubeng',
      alamat: 'Jl. Dharmawangsa No. 52, Gubeng, Surabaya',
      jamOperasional: 'Setiap Hari, 08.00 – 21.00 WIB',
      latitude: -7.2756,
      longitude: 112.7585,
      telepon: '031-5012345',
    },
  ];

  constructor(private http: HttpClient) {}

  getDaftarCabang(): Observable<{ data: Cabang[]; dariFallback: boolean }> {
    return this.http.get<Cabang[]>(`${this.apiUrl}/branches.php`).pipe(
      map((res) => ({
        data: Array.isArray(res) && res.length >= 2 ? res : this.cabangDefault,
        dariFallback: false,
      })),
      catchError(() => of({ data: this.cabangDefault, dariFallback: true }))
    );
  }
}
