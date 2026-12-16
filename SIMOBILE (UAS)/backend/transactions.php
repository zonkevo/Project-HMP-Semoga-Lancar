<?php
require_once 'config.php';

// Endpoint Nested JSON (Tugas 2):
// Mengembalikan daftar transaksi, di mana setiap transaksi memiliki:
// - objek `pelanggan` { id, nama, noHp, alamat }
// - array `items` [ { produkId, nama, qty, hargaJual, subtotal } ]
$sql = "SELECT t.id, t.tanggal, t.metode_pembayaran, t.total,
               p.id AS pelanggan_id, p.nama AS pelanggan_nama, p.no_hp AS pelanggan_hp, p.alamat AS pelanggan_alamat
        FROM transaksi t
        INNER JOIN pelanggan p ON t.pelanggan_id = p.id
        ORDER BY t.tanggal DESC, t.id DESC";

$result = $conn->query($sql);
$transactions = [];

if ($result && $result->num_rows > 0) {
    $itemStmt = $conn->prepare("SELECT produk_id, nama_produk, qty, harga_jual, subtotal FROM transaksi_item WHERE transaksi_id = ?");

    while ($row = $result->fetch_assoc()) {
        $trxId = (int)$row['id'];
        $itemStmt->bind_param("i", $trxId);
        $itemStmt->execute();
        $itemRes = $itemStmt->get_result();

        $items = [];
        while ($it = $itemRes->fetch_assoc()) {
            $items[] = [
                "produkId"  => (int)$it["produk_id"],
                "nama"      => $it["nama_produk"],
                "qty"       => (int)$it["qty"],
                "hargaJual" => (int)$it["harga_jual"],
                "subtotal"  => (int)$it["subtotal"]
            ];
        }

        $transactions[] = [
            "id"               => $trxId,
            "tanggal"          => $row["tanggal"],
            "metodePembayaran" => $row["metode_pembayaran"],
            "total"            => (int)$row["total"],
            "pelanggan"        => [
                "id"     => (int)$row["pelanggan_id"],
                "nama"   => $row["pelanggan_nama"],
                "noHp"   => $row["pelanggan_hp"],
                "alamat" => $row["pelanggan_alamat"]
            ],
            "items"            => $items
        ];
    }
    $itemStmt->close();
}

echo json_encode($transactions);
$conn->close();
?>
