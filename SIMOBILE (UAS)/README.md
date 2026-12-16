# SIMOBILE — Aplikasi Kasir & Stok Cabang Toko Makmur Jaya (UAS)

Aplikasi kasir mobile untuk **Toko Makmur Jaya** (Bu Marni) yang dibangun menggunakan **Ionic 7 + Angular 17 (Standalone Components)** dengan backend **PHP + MySQL REST API**, penyimpanan offline **IndexedDB (Dexie.js)**, **Local Storage**, **Capacitor Camera API**, **PWA (Service Worker + Splash Screen + Offline Fallback)**, dan **Leaflet Maps** — sesuai materi kuliah **Hybrid Mobile Programming (Week 8–14)**.

---

## Daftar Fitur UAS yang Diimplementasikan (Tugas 1–8)

| # | Tugas UAS | Implementasi |
|---|---|---|
| 1 | **Integrasi Web Service** | Seluruh data produk, transaksi, dan cabang dikonsumsi dari REST API PHP + MySQL (`backend/*.php`) menggunakan `HttpClient` + `Observable`, dilengkapi loading indicator dan pesan error jelas di setiap pemanggilan API. |
| 2 | **Penanganan Nested JSON** | Endpoint `transactions.php` dan `transaction_detail.php` mengembalikan JSON bersarang (`pelanggan: { id, nama, noHp, alamat }` + `items: [ { produkId, nama, qty, hargaJual, subtotal } ]`) yang dipetakan ke model `Transaksi`, `Pelanggan`, `ItemTransaksi` dan ditampilkan di halaman Riwayat & Detail Transaksi. |
| 3 | **CRUD Produk via API** | Tambah (`new_product.php`), ubah (`update_product.php`), dan hapus (`delete_product.php`) produk tersimpan permanen ke MySQL menggunakan **Prepared Statements** (`mysqli`) dan `application/x-www-form-urlencoded`. |
| 4 | **Local Storage** | Preferensi tema gelap/terang (`ThemeService`) dan **isi keranjang belanja yang belum checkout** (`KeranjangService`) disimpan di `localStorage` agar tidak hilang saat aplikasi ditutup atau di-refresh. |
| 5 | **Camera Handling** | Form Tambah & Edit Produk menyediakan pilihan **URL Gambar** atau **Kamera / Galeri** menggunakan `@capacitor/camera` + `@ionic/pwa-elements`, upload foto base64 ke `upload_image.php`, serta penanganan khusus jika pengguna menolak izin akses kamera. |
| 6 | **IndexedDB untuk Mode Offline** | Menggunakan **Dexie.js** (`DexieService`) untuk menyimpan cache produk dan riwayat transaksi di IndexedDB. Saat offline, aplikasi tetap menampilkan data terakhir; begitu koneksi kembali menyala (`NetworkService`), data otomatis disinkronkan. |
| 7 | **Konversi ke PWA** | Dilengkapi `@angular/service-worker`, `ngsw-config.json`, `manifest.webmanifest` (di `src/` dan `public/`), ikon PWA lengkap (72px–512px), **splash screen** custom, serta halaman fallback offline (`src/offline.html` & route `/offline`). |
| 8 | **Peta Cabang dengan Leaflet** | Halaman **Lokasi Cabang** (`/cabang`) menampilkan 3 lokasi cabang Toko Makmur Jaya (Pusat Rungkut, Cabang Tenggilis, Cabang Gubeng) menggunakan **Leaflet** (`leaflet`), lengkap dengan popup nama, alamat, jam operasional, telepon, serta fitur Geolocation untuk mencari cabang terdekat. |

---

## Cara Menjalankan Backend API (PHP + MySQL)

Anda dapat memilih **Opsi A (XAMPP Lokal)** untuk pengembangan/demo cepat di laptop, atau **Opsi B (Hosting `ubaya.cloud`)** sesuai materi Week 8 agar bisa diakses dari HP/PWA.

### Opsi A: Menggunakan XAMPP Lokal (Laptop)
1. Nyalakan **Apache** dan **MySQL** di XAMPP Control Panel.
2. Buka `http://localhost/phpmyadmin`, buat database baru bernama **`simobile_db`**.
3. Pilih database `simobile_db` → tab **Import** → pilih file `backend/database.sql` → klik **Import**.
4. Salin seluruh folder `backend/` ke `C:\xampp\htdocs\simobile-api\` (Windows) atau `/Applications/XAMPP/htdocs/simobile-api/` (Mac).
5. Pastikan konfigurasi di `backend/config.php`:
   ```php
   $servername = "localhost";
   $username   = "root";
   $password   = "";
   $dbname     = "simobile_db";
   ```
6. Pastikan endpoint di `src/environments/environment.ts`:
   ```ts
   apiUrl: 'http://localhost/simobile-api'
   ```
7. Uji di browser: buka `http://localhost/simobile-api/products.php` — harus muncul JSON 12 produk.

### Opsi B: Menggunakan Hosting `ubaya.cloud` (Sesuai Materi Week 8)
1. Login ke `http://ubaya.cloud/phpmyadmin` dengan username `hybrid_[NRP]` dan password `ubaya`.
2. Pilih database `hybrid_[NRP]` Anda → tab **Import** → import file `backend/database.sql`.
3. Edit `backend/config.php`:
   ```php
   $servername = "localhost";
   $username   = "hybrid_NRP_ANDA";
   $password   = "ubaya";
   $dbname     = "hybrid_NRP_ANDA";
   ```
4. Upload semua isi folder `backend/` via FileZilla/WinSCP (SFTP host `103.16.116.155`, port `22`, user `hybrid_[NRP]`, pass `ubaya`) ke `/var/www/html/hybrid/[NRP]/`.
5. Ubah izin folder `images/` di server menjadi `777` (agar `upload_image.php` bisa menyimpan foto kamera).
6. Ubah `apiUrl` pada `src/environments/environment.ts` dan `src/environments/environment.prod.ts` menjadi:
   ```ts
   apiUrl: 'https://ubaya.cloud/hybrid/NRP_ANDA'
   ```

### Daftar Endpoint REST API
- `GET  /products.php` (opsional `?search=keyword`) — daftar produk
- `GET  /product_detail.php?id=1` — detail produk
- `POST /new_product.php` — tambah produk baru
- `POST /update_product.php` — ubah produk
- `POST /delete_product.php` — hapus produk
- `POST /upload_image.php` — upload foto base64 ke folder `images/`
- `GET  /transactions.php` — daftar transaksi (**Nested JSON**: `pelanggan` + `items[]`)
- `GET  /transaction_detail.php?id=1` — detail transaksi (**Nested JSON**)
- `POST /new_transaction.php` — simpan transaksi baru & kurangi stok produk
- `GET  /branches.php` — daftar lokasi cabang untuk Leaflet

---

## Cara Instalasi & Menjalankan Aplikasi

**Prasyarat:** Node.js 18 LTS / 20 LTS dan Ionic CLI (`npm install -g @ionic/cli`).

1. Masuk ke folder proyek dan install seluruh dependency (termasuk `@capacitor/camera`, `@ionic/pwa-elements`, `dexie`, `@angular/service-worker`, `leaflet`, `@types/leaflet`):
   ```bash
   cd SIMOBILE
   npm install --force
   ```
2. Jalankan mode development:
   ```bash
   ionic serve
   ```
   Buka `http://localhost:8100` di browser.

---

## Build & Deploy PWA (Tugas 7 — Sesuai Materi Week 12)

> Service Worker hanya aktif pada build produksi (`ionic build --prod`), bukan `ionic serve`.

1. Pastikan `apiUrl` di `src/environments/environment.prod.ts` sudah mengarah ke URL server HTTPS Anda (misalnya `https://ubaya.cloud/hybrid/[NRP]`).
2. Build produksi:
   ```bash
   ionic build --prod
   ```
3. Untuk uji PWA di laptop sebelum upload:
   ```bash
   npx http-server www -p 8080
   ```
   Buka `http://localhost:8080` di Chrome → DevTools → tab **Application** → cek **Manifest** & **Service Workers** → uji centang **Offline** untuk memverifikasi mode offline & IndexedDB.
4. Untuk deploy ke hosting PWA kampus (`pwa[NRP].ubaya.fun`):
   - Login SFTP ke `103.16.116.155` port `22`, username `pwa[NRP]`, password `ubaya`.
   - Upload seluruh isi folder `www/` ke `/var/www/html/pwa/pwa[NRP]/` (hapus `index.php` jika ada).
   - Buka `https://pwa[NRP].ubaya.fun` di HP → pilih **Add to Home Screen / Install App**.

---

## Cara Menguji Mode Offline saat Demo

1. Buka aplikasi dalam keadaan online (minimal buka tab **Produk** dan **Riwayat** sekali agar IndexedDB terisi cache).
2. Matikan koneksi internet (atau aktifkan mode **Offline** di Chrome DevTools → Network).
3. Refresh / buka tab **Produk**: daftar produk terakhir tetap tampil dari IndexedDB beserta banner status offline.
4. Nyalakan kembali koneksi internet: aplikasi otomatis mendeteksi event `online`, menyinkronkan data dari server, dan menampilkan notifikasi toast sinkronisasi berhasil.
