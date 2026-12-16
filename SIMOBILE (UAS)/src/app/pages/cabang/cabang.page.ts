import { AfterViewInit, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, ToastController } from '@ionic/angular';
import * as L from 'leaflet';
import { CabangService } from '../../services/cabang.service';
import { Cabang } from '../../models/cabang.model';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';

@Component({
  selector: 'app-cabang',
  standalone: true,
  imports: [CommonModule, IonicModule, AppHeaderComponent],
  templateUrl: './cabang.page.html',
  styleUrls: ['./cabang.page.scss'],
})
export class CabangPage implements OnInit, AfterViewInit, OnDestroy {
  daftarCabang: Cabang[] = [];
  sedangMemuat = true;
  dariFallback = false;

  latUser: number | null = null;
  lonUser: number | null = null;
  cabangTerdekatNama = '';
  jarakTerdekatKm: number | null = null;

  private map: L.Map | null = null;
  private markerCabangMap = new Map<number, L.Marker>();
  private markerUser: L.Marker | null = null;

  // Ikon marker SVG lokal (data URI) agar tidak pernah broken link di PWA / offline
  private readonly ikonCabang = L.icon({
    iconUrl:
      'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="38" height="48" viewBox="0 0 38 48">
          <path d="M19 0C8.5 0 0 8.5 0 19c0 14.2 19 29 19 29s19-14.8 19-29C38 8.5 29.5 0 19 0z" fill="#2e7d32" stroke="#ffffff" stroke-width="2"/>
          <circle cx="19" cy="18" r="8" fill="#fbc02d"/>
        </svg>`
      ),
    iconSize: [34, 44],
    iconAnchor: [17, 44],
    popupAnchor: [0, -40],
  });

  private readonly ikonUser = L.icon({
    iconUrl:
      'data:image/svg+xml;charset=UTF-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30">
          <circle cx="15" cy="15" r="12" fill="#1976d2" fill-opacity="0.25"/>
          <circle cx="15" cy="15" r="7" fill="#1976d2" stroke="#ffffff" stroke-width="3"/>
        </svg>`
      ),
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });

  constructor(
    private cabangService: CabangService,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cabangService.getDaftarCabang().subscribe((hasil) => {
      this.daftarCabang = hasil.data;
      this.dariFallback = hasil.dariFallback;
      this.sedangMemuat = false;
      this.cdr.markForCheck();
      setTimeout(() => this.inisialisasiPeta(), 150);
    });
  }

  ngAfterViewInit(): void {
    if (!this.sedangMemuat && !this.map) {
      setTimeout(() => this.inisialisasiPeta(), 150);
    }
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private inisialisasiPeta(): void {
    const container = document.getElementById('map-cabang');
    if (!container || this.daftarCabang.length === 0) return;

    if (this.map) {
      this.map.remove();
      this.map = null;
    }

    const pusat = this.daftarCabang[0];
    this.map = L.map('map-cabang').setView([pusat.latitude, pusat.longitude], 13);

    // Tile layer HTTPS OpenStreetMap (kompatibel penuh di PWA HTTPS & browser)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.map);

    this.markerCabangMap.clear();
    const bounds: L.LatLngTuple[] = [];

    // Tambahkan marker untuk setiap cabang Toko Makmur Jaya dengan popup info lengkap (Tugas 8)
    this.daftarCabang.forEach((cabang) => {
      const popupHtml = `
        <div style="min-width: 190px; font-family: Poppins, sans-serif;">
          <strong style="color: #2e7d32; font-size: 14px;">${cabang.nama}</strong><br/>
          <div style="margin-top: 6px; font-size: 12px; color: #333;">
            <div><strong>Alamat:</strong> ${cabang.alamat}</div>
            <div style="margin-top: 3px;"><strong>Jam Buka:</strong> ${cabang.jamOperasional}</div>
            ${cabang.telepon ? `<div style="margin-top: 3px;"><strong>Telp:</strong> ${cabang.telepon}</div>` : ''}
          </div>
        </div>
      `;

      const marker = L.marker([cabang.latitude, cabang.longitude], { icon: this.ikonCabang })
        .addTo(this.map!)
        .bindPopup(popupHtml);

      this.markerCabangMap.set(cabang.id, marker);
      bounds.push([cabang.latitude, cabang.longitude]);
    });

    if (bounds.length > 1) {
      this.map.fitBounds(bounds, { padding: [36, 36] });
    }

    // Pastikan ukuran tile dirender sempurna di dalam ion-content
    setTimeout(() => this.map?.invalidateSize(), 300);
  }

  fokusKeCabang(cabang: Cabang): void {
    if (!this.map) return;
    this.map.flyTo([cabang.latitude, cabang.longitude], 15, { duration: 0.7 });
    const marker = this.markerCabangMap.get(cabang.id);
    if (marker) {
      marker.openPopup();
    }
  }

  /** Ambil lokasi pengguna via Geolocation API (Week 14) & cari cabang terdekat */
  cariLokasiSaya(): void {
    if (!navigator.geolocation) {
      this.tampilkanToast('Browser ini tidak mendukung fitur Geolocation.', 'danger');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.latUser = position.coords.latitude;
        this.lonUser = position.coords.longitude;

        if (this.map) {
          if (this.markerUser) {
            this.markerUser.setLatLng([this.latUser, this.lonUser]);
          } else {
            this.markerUser = L.marker([this.latUser, this.lonUser], { icon: this.ikonUser })
              .addTo(this.map)
              .bindPopup('<strong>Lokasi Anda Saat Ini</strong>');
          }
          this.map.flyTo([this.latUser, this.lonUser], 13);
        }

        this.hitungCabangTerdekat(this.latUser, this.lonUser);
        this.cdr.markForCheck();
      },
      () => {
        this.tampilkanToast('Izin lokasi ditolak atau GPS tidak aktif.', 'warning');
      }
    );
  }

  private hitungCabangTerdekat(lat: number, lon: number): void {
    let terdekat: Cabang | null = null;
    let minKm = Number.MAX_VALUE;

    for (const c of this.daftarCabang) {
      const d = this.hitungJarakKm(lat, lon, c.latitude, c.longitude);
      if (d < minKm) {
        minKm = d;
        terdekat = c;
      }
    }

    if (terdekat) {
      this.cabangTerdekatNama = terdekat.nama;
      this.jarakTerdekatKm = Math.round(minKm * 100) / 100;
    }
  }

  private hitungJarakKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  private async tampilkanToast(pesan: string, warna: 'success' | 'danger' | 'warning'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2200,
      color: warna,
      position: 'bottom',
    });
    await toast.present();
  }
}
