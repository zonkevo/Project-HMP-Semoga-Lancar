<?php
require_once 'config.php';

$id = isset($_POST['id']) ? (int)$_POST['id'] : 0;
if ($id <= 0) {
    http_response_code(400);
    echo json_encode(["result" => "error", "message" => "ID produk tidak valid"]);
    exit();
}

$stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["result" => "success"]);
} else {
    http_response_code(500);
    echo json_encode(["result" => "error", "message" => "Gagal menghapus produk"]);
}

$stmt->close();
$conn->close();
?>
