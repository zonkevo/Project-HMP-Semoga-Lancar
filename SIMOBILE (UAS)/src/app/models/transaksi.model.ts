export interface Pelanggan {
  id?: number;
  nama: string;
  noHp: string;
  alamat: string;
}

export interface ItemTransaksi {
  produkId: number;
  nama: string;
  qty: number;
  hargaJual: number;
  subtotal?: number;
}

/**
 * Model Nested JSON untuk endpoint transactions.php & transaction_detail.php (Tugas 2):
 * Satu transaksi memiliki objek bersarang `pelanggan` serta array `items`.
 */
export interface Transaksi {
  id: number;
  tanggal: string;
  metodePembayaran: string;
  total: number;
  pelanggan: Pelanggan;
  items: ItemTransaksi[];
}
