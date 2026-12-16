<?php
require_once 'config.php';

$search = isset($_GET['search']) ? trim($_GET['search']) : '';

if ($search !== '') {
    $like = '%' . $search . '%';
    $stmt = $conn->prepare("SELECT id, nama, kategori, harga_beli, harga_jual, stok, gambar FROM products WHERE nama LIKE ? OR kategori LIKE ? ORDER BY id ASC");
    $stmt->bind_param("ss", $like, $like);
    $stmt->execute();
    $result = $stmt->get_result();
} else {
    $result = $conn->query("SELECT id, nama, kategori, harga_beli, harga_jual, stok, gambar FROM products ORDER BY id ASC");
}

$data = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "id"        => (int)$row["id"],
            "nama"      => $row["nama"],
            "kategori"  => $row["kategori"],
            "hargaBeli" => (int)$row["harga_beli"],
            "hargaJual" => (int)$row["harga_jual"],
            "stok"      => (int)$row["stok"],
            "gambar"    => $row["gambar"] ?? ""
        ];
    }
}

echo json_encode($data);
$conn->close();
?>
