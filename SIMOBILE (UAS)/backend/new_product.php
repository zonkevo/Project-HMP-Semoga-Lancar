<?php
require_once 'config.php';

$nama      = isset($_POST['nama']) ? trim($_POST['nama']) : '';
$kategori  = isset($_POST['kategori']) ? trim($_POST['kategori']) : '';
$hargaBeli = isset($_POST['hargaBeli']) ? (int)$_POST['hargaBeli'] : 0;
$hargaJual = isset($_POST['hargaJual']) ? (int)$_POST['hargaJual'] : 0;
$stok      = isset($_POST['stok']) ? (int)$_POST['stok'] : 0;
$gambar    = isset($_POST['gambar']) ? trim($_POST['gambar']) : '';

if ($nama === '' || $kategori === '' || $hargaBeli <= 0 || $hargaJual <= 0 || $stok < 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "Data produk tidak valid"]);
    exit();
}

$stmt = $conn->prepare("INSERT INTO products (nama, kategori, harga_beli, harga_jual, stok, gambar) VALUES (?, ?, ?, ?, ?, ?)");
$stmt->bind_param("ssiiis", $nama, $kategori, $hargaBeli, $hargaJual, $stok, $gambar);

if ($stmt->execute()) {
    echo json_encode([
        "result" => "success",
        "id"     => $stmt->insert_id
    ]);
} else {
    http_response_code(500);
    echo json_encode(["result" => "error", "message" => "Gagal menyimpan produk baru"]);
}

$stmt->close();
$conn->close();
?>
