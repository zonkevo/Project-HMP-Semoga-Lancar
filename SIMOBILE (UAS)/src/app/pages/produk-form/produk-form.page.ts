import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AlertController, IonicModule, LoadingController, ToastController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { firstValueFrom } from 'rxjs';
import { ProdukService } from '../../services/produk.service';
import { NetworkService } from '../../services/network.service';
import { AppHeaderComponent } from '../../components/app-header/app-header.component';

@Component({
  selector: 'app-produk-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, AppHeaderComponent],
  templateUrl: './produk-form.page.html',
  styleUrls: ['./produk-form.page.scss'],
})
export class ProdukFormPage implements OnInit {
  form!: FormGroup;
  modeEdit = false;
  produkId: number | null = null;
  sedangMemuat = false;

  // Pilihan sumber gambar sesuai materi Week 10 (URL vs Camera / Galeri)
  sumberGambar: 'URL' | 'Camera' = 'URL';
  base64Foto = '';
  pesanIzinKamera = '';

  daftarKategori = ['Makanan', 'Minuman', 'Sembako', 'Kebutuhan Rumah', 'Lainnya'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private produkService: ProdukService,
    private networkService: NetworkService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.buatForm();

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.modeEdit = true;
      this.produkId = Number(idParam);
      this.muatProdukEdit(this.produkId);
    }
  }

  private muatProdukEdit(id: number): void {
    this.sedangMemuat = true;
    this.produkService.getProdukDetail(id).subscribe({
      next: (hasil) => {
        if (hasil.data) {
          this.form.patchValue({
            nama: hasil.data.nama,
            kategori: hasil.data.kategori,
            hargaBeli: String(hasil.data.hargaBeli),
            hargaJual: String(hasil.data.hargaJual),
            stok: String(hasil.data.stok),
            gambar: hasil.data.gambar ?? '',
          });
        }
        this.sedangMemuat = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.sedangMemuat = false;
        this.tampilkanToast('Gagal memuat data produk untuk diedit.', 'danger');
        this.cdr.markForCheck();
      },
    });
  }

  private buatForm(): void {
    this.form = this.fb.group({
      nama: ['', [Validators.required, Validators.minLength(3)]],
      kategori: ['', Validators.required],
      hargaBeli: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(1)]],
      hargaJual: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(1)]],
      stok: ['', [Validators.required, Validators.pattern(/^[0-9]+$/), Validators.min(0)]],
      gambar: [''],
    });
  }

  get f() {
    return this.form.controls;
  }

  /**
   * Ambil foto langsung dari kamera atau galeri menggunakan Capacitor Camera API (Week 10 & Tugas 5).
   * Menangani penolakan izin kamera secara jelas tanpa membuat aplikasi error/kehilangan isian form.
   */
  async ambilFoto(sumber: 'camera' | 'photos'): Promise<void> {
    this.pesanIzinKamera = '';
    try {
      const image = await Camera.getPhoto({
        quality: 60,
        allowEditing: false,
        resultType: CameraResultType.Base64,
        source: sumber === 'camera' ? CameraSource.Camera : CameraSource.Photos,
      });

      if (image.base64String) {
        const format = image.format || 'png';
        this.base64Foto = `data:image/${format};base64,${image.base64String}`;
        this.cdr.markForCheck();
      }
    } catch (err: any) {
      const msg = String(err?.message || err || '').toLowerCase();

      if (msg.includes('cancel') || msg.includes('user cancelled')) {
        await this.tampilkanToast('Pengambilan foto dibatalkan.', 'warning');
        return;
      }

      if (
        msg.includes('denied') ||
        msg.includes('permission') ||
        msg.includes('notallowederror') ||
        msg.includes('not allowed')
      ) {
        this.pesanIzinKamera =
          'Akses kamera/galeri ditolak. Aktifkan izin kamera pada pengaturan browser atau HP Anda, atau gunakan opsi URL Gambar.';
        const alert = await this.alertCtrl.create({
          header: 'Izin Kamera Ditolak',
          message:
            'Aplikasi tidak mendapat izin untuk mengakses kamera perangkat. Silakan izinkan akses kamera di pengaturan browser/HP, atau pilih input URL Gambar agar tetap bisa melanjutkan.',
          buttons: ['Mengerti'],
        });
        await alert.present();
        this.cdr.markForCheck();
        return;
      }

      this.pesanIzinKamera =
        'Kamera tidak tersedia pada perangkat/browser ini. Anda tetap dapat memasukkan URL gambar secara manual.';
      await this.tampilkanToast('Gagal membuka kamera. Cek izin atau ketersediaan kamera.', 'danger');
      this.cdr.markForCheck();
    }
  }

  async simpan(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      await this.tampilkanToast('Form belum lengkap / masih ada isian yang salah.', 'danger');
      return;
    }

    if (!this.networkService.isOnline()) {
      await this.tampilkanToast('Perangkat sedang offline. Sambungkan internet untuk menyimpan produk ke server.', 'warning');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: this.modeEdit ? 'Menyimpan perubahan ke server...' : 'Menyimpan produk baru ke server...',
    });
    await loading.present();

    try {
      const nilaiForm = this.form.value;
      let gambarUrl: string = nilaiForm.gambar || '';

      // Jika user memotret/memilih foto via Capacitor Camera, upload base64 dulu ke upload_image.php (Week 10)
      if (this.sumberGambar === 'Camera' && this.base64Foto) {
        const uploadRes: any = await firstValueFrom(
          this.produkService.uploadGambar(nilaiForm.nama, this.base64Foto)
        );
        if (uploadRes?.result === 'success' && uploadRes?.path) {
          gambarUrl = uploadRes.path;
        } else {
          throw new Error(uploadRes?.message || 'Upload foto gagal di server.');
        }
      }

      const payload = {
        nama: nilaiForm.nama,
        kategori: nilaiForm.kategori,
        hargaBeli: Number(nilaiForm.hargaBeli),
        hargaJual: Number(nilaiForm.hargaJual),
        stok: Number(nilaiForm.stok),
        gambar: gambarUrl,
      };

      const response: any =
        this.modeEdit && this.produkId !== null
          ? await firstValueFrom(this.produkService.updateProduk({ id: this.produkId, ...payload }))
          : await firstValueFrom(this.produkService.tambahProduk(payload));

      await loading.dismiss();

      if (response?.result === 'success') {
        await this.tampilkanToast(
          this.modeEdit ? 'Produk berhasil diperbarui di server.' : 'Produk baru berhasil disimpan ke server.',
          'success'
        );
        this.router.navigate(['/tabs/produk']);
      } else {
        await this.tampilkanToast(response?.message || 'Server gagal memproses data produk.', 'danger');
      }
    } catch (err: any) {
      await loading.dismiss();
      await this.tampilkanToast(
        err?.message || 'Gagal menghubungi server API. Periksa koneksi internet dan server backend.',
        'danger'
      );
    }
  }

  private async tampilkanToast(pesan: string, warna: 'success' | 'danger' | 'warning'): Promise<void> {
    const toast = await this.toastCtrl.create({
      message: pesan,
      duration: 2400,
      color: warna,
      position: 'bottom',
    });
    await toast.present();
  }
}
