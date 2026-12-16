<?php
require_once 'config.php';

// Endpoint Nested JSON Detail Transaksi (Tugas 2)
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "ID transaksi tidak valid"]);
    exit();
}

$stmt = $conn->prepare(
    "SELECT t.id, t.tanggal, t.metode_pembayaran, t.total,
            p.id AS pelanggan_id, p.nama AS pelanggan_nama, p.no_hp AS pelanggan_hp, p.alamat AS pelanggan_alamat
     FROM transaksi t
     INNER JOIN pelanggan p ON t.pelanggan_id = p.id
     WHERE t.id = ?"
);
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $itemStmt = $conn->prepare("SELECT produk_id, nama_produk, qty, harga_jual, subtotal FROM transaksi_item WHERE transaksi_id = ?");
    $itemStmt->bind_param("i", $id);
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
    $itemStmt->close();

    echo json_encode([
        "id"               => (int)$row["id"],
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
    ]);
} else {
    http_response_code(404);
    echo json_encode(["result" => "error", "message" => "Transaksi tidak ditemukan"]);
}

$stmt->close();
$conn->close();
?>
