<?php
require_once 'config.php';

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "ID produk tidak valid"]);
    exit();
}

$stmt = $conn->prepare("SELECT id, nama, kategori, harga_beli, harga_jual, stok, gambar FROM products WHERE id = ?");
$stmt->bind_param("i", $id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode([
        "id"        => (int)$row["id"],
        "nama"      => $row["nama"],
        "kategori"  => $row["kategori"],
        "hargaBeli" => (int)$row["harga_beli"],
        "hargaJual" => (int)$row["harga_jual"],
        "stok"      => (int)$row["stok"],
        "gambar"    => $row["gambar"] ?? ""
    ]);
} else {
    http_response_code(404);
    echo json_encode(["result" => "error", "message" => "Produk tidak ditemukan"]);
}

$stmt->close();
$conn->close();
?>
