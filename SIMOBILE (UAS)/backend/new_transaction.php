<?php
require_once 'config.php';

$namaPelanggan    = isset($_POST['pelanggan_nama']) && trim($_POST['pelanggan_nama']) !== '' ? trim($_POST['pelanggan_nama']) : 'Pelanggan Umum';
$noHpPelanggan    = isset($_POST['pelanggan_hp']) && trim($_POST['pelanggan_hp']) !== '' ? trim($_POST['pelanggan_hp']) : '-';
$alamatPelanggan  = isset($_POST['pelanggan_alamat']) && trim($_POST['pelanggan_alamat']) !== '' ? trim($_POST['pelanggan_alamat']) : 'Pembelian Langsung di Toko';
$metodePembayaran = isset($_POST['metode_pembayaran']) && trim($_POST['metode_pembayaran']) !== '' ? trim($_POST['metode_pembayaran']) : 'Tunai';
$total            = isset($_POST['total']) ? (int)$_POST['total'] : 0;
$itemsJson        = isset($_POST['items']) ? $_POST['items'] : '[]';

$items = json_decode($itemsJson, true);
if (!is_array($items) || count($items) === 0 || $total <= 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "Item transaksi kosong atau tidak valid"]);
    exit();
}

$conn->begin_transaction();

try {
    // 1. Simpan atau cari data pelanggan
    $pelStmt = $conn->prepare("INSERT INTO pelanggan (nama, no_hp, alamat) VALUES (?, ?, ?)");
    $pelStmt->bind_param("sss", $namaPelanggan, $noHpPelanggan, $alamatPelanggan);
    $pelStmt->execute();
    $pelangganId = $pelStmt->insert_id;
    $pelStmt->close();

    // 2. Simpan header transaksi
    $trxStmt = $conn->prepare("INSERT INTO transaksi (pelanggan_id, metode_pembayaran, total) VALUES (?, ?, ?)");
    $trxStmt->bind_param("isi", $pelangganId, $metodePembayaran, $total);
    $trxStmt->execute();
    $transaksiId = $trxStmt->insert_id;
    $trxStmt->close();

    // 3. Simpan detail item & kurangi stok produk
    $itemStmt = $conn->prepare("INSERT INTO transaksi_item (transaksi_id, produk_id, nama_produk, qty, harga_jual, subtotal) VALUES (?, ?, ?, ?, ?, ?)");
    $stokStmt = $conn->prepare("UPDATE products SET stok = GREATEST(0, stok - ?) WHERE id = ?");

    foreach ($items as $item) {
        $produkId  = (int)$item['produkId'];
        $nama      = (string)$item['nama'];
        $qty       = (int)$item['qty'];
        $hargaJual = (int)$item['hargaJual'];
        $subtotal  = $qty * $hargaJual;

        $itemStmt->bind_param("iisiii", $transaksiId, $produkId, $nama, $qty, $hargaJual, $subtotal);
        $itemStmt->execute();

        $stokStmt->bind_param("ii", $qty, $produkId);
        $stokStmt->execute();
    }

    $itemStmt->close();
    $stokStmt->close();

    $conn->commit();
    echo json_encode([
        "result" => "success",
        "id"     => $transaksiId
    ]);
} catch (Exception $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode([
        "result"  => "error",
        "message" => "Gagal menyimpan transaksi: " . $e->getMessage()
    ]);
}

$conn->close();
?>
