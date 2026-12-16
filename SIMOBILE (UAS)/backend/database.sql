-- =========================================================================
-- DATABASE SIMOBILE (Toko Makmur Jaya - Bu Marni)
-- Import file ini via phpMyAdmin (lokal XAMPP atau ubaya.cloud/phpmyadmin)
-- Catatan: jika di ubaya.cloud, pilih dulu database hybrid_[NRP] Anda,
-- lalu langsung jalankan query CREATE TABLE & INSERT di bawah ini.
-- =========================================================================

CREATE TABLE IF NOT EXISTS `products` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(100) NOT NULL,
  `kategori` VARCHAR(50) NOT NULL,
  `harga_beli` INT NOT NULL,
  `harga_jual` INT NOT NULL,
  `stok` INT NOT NULL DEFAULT 0,
  `gambar` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `pelanggan` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(100) NOT NULL,
  `no_hp` VARCHAR(30) DEFAULT '-',
  `alamat` VARCHAR(255) DEFAULT '-',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `transaksi` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `tanggal` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `pelanggan_id` INT NOT NULL,
  `metode_pembayaran` VARCHAR(30) NOT NULL DEFAULT 'Tunai',
  `total` INT NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_transaksi_pelanggan`
    FOREIGN KEY (`pelanggan_id`) REFERENCES `pelanggan`(`id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `transaksi_item` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `transaksi_id` INT NOT NULL,
  `produk_id` INT NOT NULL,
  `nama_produk` VARCHAR(100) NOT NULL,
  `qty` INT NOT NULL,
  `harga_jual` INT NOT NULL,
  `subtotal` INT NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_item_transaksi`
    FOREIGN KEY (`transaksi_id`) REFERENCES `transaksi`(`id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cabang` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(120) NOT NULL,
  `alamat` VARCHAR(255) NOT NULL,
  `jam_operasional` VARCHAR(100) NOT NULL,
  `latitude` DOUBLE NOT NULL,
  `longitude` DOUBLE NOT NULL,
  `telepon` VARCHAR(30) DEFAULT '-',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Data Awal Produk (12 produk dari UTS)
INSERT INTO `products` (`nama`, `kategori`, `harga_beli`, `harga_jual`, `stok`, `gambar`) VALUES
('Indomie Goreng', 'Makanan', 2500, 3000, 50, 'assets/produk/indomie.jpg'),
('Aqua Botol 600ml', 'Minuman', 2800, 3500, 40, 'assets/produk/aqua.jpg'),
('Teh Pucuk Harum', 'Minuman', 3000, 4000, 0, 'assets/produk/tehpucuk.jpg'),
('Beras Rojolele 5kg', 'Sembako', 60000, 68000, 15, 'assets/produk/beras.jpg'),
('Minyak Goreng 1L', 'Sembako', 15000, 17500, 25, 'assets/produk/minyakgoreng.jpg'),
('Gula Pasir 1kg', 'Sembako', 12000, 14000, 30, 'assets/produk/gulapasir.jpg'),
('Sabun Mandi Lifebuoy', 'Kebutuhan Rumah', 3200, 4000, 20, 'assets/produk/sabun.jpg'),
('Sikat Gigi Formula', 'Kebutuhan Rumah', 4500, 6000, 0, 'assets/produk/sikatgigi.jpg'),
('Kopi Kapal Api Sachet', 'Minuman', 1000, 1500, 100, 'assets/produk/kopi.jpg'),
('Roti Tawar Sari Roti', 'Makanan', 12000, 14500, 10, 'assets/produk/roti.jpg'),
('Telur Ayam 1kg', 'Sembako', 26000, 29000, 18, 'assets/produk/telur.jpg'),
('Deterjen Rinso 800gr', 'Kebutuhan Rumah', 9000, 11000, 12, 'assets/produk/rinso.jpg');

-- Data Awal Pelanggan
INSERT INTO `pelanggan` (`nama`, `no_hp`, `alamat`) VALUES
('Pelanggan Umum', '-', 'Pembelian Langsung di Toko'),
('Ibu Sari', '081234567890', 'Jl. Kali Rungkut No. 45, Surabaya'),
('Pak Budi Santoso', '085678901234', 'Jl. Tenggilis Mejoyo Blok C-12, Surabaya');

-- Data Awal Transaksi (untuk menguji Nested JSON & Dashboard)
INSERT INTO `transaksi` (`tanggal`, `pelanggan_id`, `metode_pembayaran`, `total`) VALUES
(NOW(), 2, 'Tunai', 94500),
(NOW(), 3, 'QRIS', 21500);

INSERT INTO `transaksi_item` (`transaksi_id`, `produk_id`, `nama_produk`, `qty`, `harga_jual`, `subtotal`) VALUES
(1, 4, 'Beras Rojolele 5kg', 1, 68000, 68000),
(1, 5, 'Minyak Goreng 1L', 1, 17500, 17500),
(1, 1, 'Indomie Goreng', 3, 3000, 9000),
(2, 2, 'Aqua Botol 600ml', 4, 3500, 14000),
(2, 1, 'Indomie Goreng', 2, 3000, 6000),
(2, 9, 'Kopi Kapal Api Sachet', 1, 1500, 1500);

-- Data Awal Lokasi Cabang Toko Makmur Jaya (Pusat + 2 Cabang Baru)
INSERT INTO `cabang` (`nama`, `alamat`, `jam_operasional`, `latitude`, `longitude`, `telepon`) VALUES
('Toko Makmur Jaya — Pusat (Rungkut)', 'Jl. Raya Kalirungkut No. 88, Rungkut, Surabaya', 'Setiap Hari, 07.00 – 21.00 WIB', -7.3204, 112.7681, '031-8491234'),
('Toko Makmur Jaya — Cabang Tenggilis', 'Jl. Raya Tenggilis Mejoyo No. 24, Tenggilis, Surabaya', 'Senin – Sabtu, 07.30 – 20.30 WIB', -7.3192, 112.7538, '031-8495678'),
('Toko Makmur Jaya — Cabang Gubeng', 'Jl. Dharmawangsa No. 52, Gubeng, Surabaya', 'Setiap Hari, 08.00 – 21.00 WIB', -7.2756, 112.7585, '031-5012345');
