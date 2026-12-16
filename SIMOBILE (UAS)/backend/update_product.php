<?php
require_once 'config.php';

$id        = isset($_POST['id']) ? (int)$_POST['id'] : 0;
$nama      = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$kategori  = isset($_POST['kategori']) ? trim($_POST['kategori']) : '';
$hargaBeli = isset($_POST['hargaBeli']) ? (int)$_POST['hargaBeli'] : 0;
$hargaJual = isset($_POST['hargaJual']) ? (int)$_POST['hargaJual'] : 0;
$stok      = isset($_POST['stok']) ? (int)$_POST['stok'] : 0;
$gambar    = isset($_POST['gambar']) ? trim($_POST['gambar']) : '';

if ($id <= 0 || $nama === '' || $kategori === '' || $hargaBeli <= 0 || $hargaJual <= 0 || $stok < 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "Data update produk tidak valid"]);
    exit();
}

$stmt = $conn->prepare("UPDATE products SET nama = ?, kategori = ?, harga_beli = ?, harga_jual = ?, stok = ?, gambar = ? WHERE id = ?");
$stmt->bind_param("ssiiisi", $nama, $kategori, $hargaBeli, $hargaJual, $stok, $gambar, $id);

if ($stmt->execute()) {
    echo json_encode(["result" => "success"]);
} else {
    http_response_code(500);
    echo json_encode(["result" => "error", "message" => "Gagal memperbarui produk"]);
}

$stmt->close();
$conn->close();
?>
