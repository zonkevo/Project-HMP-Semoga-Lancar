<?php
require_once 'config.php';

$base64Image = isset($_POST['base64']) ? $_POST['base64'] : '';
$rawName     = isset($_POST['name']) ? $_POST['name'] : ('produk_' . time());

if ($base64Image === '') {
    http_response_code(400);
    echo json_encode(["result" => "fail", "message" => "Data gambar base64 kosong"]);
    exit();
}

// Hapus prefix data URI (contoh: 'data:image/png;base64,' atau 'data:image/jpeg;base64,')
if (strpos($base64Image, ',') !== false) {
    $parts = explode(',', $base64Image, 2);
    $base64Image = $parts[1];
}

$imageData = base64_decode($base64Image);
if ($imageData === false) {
    http_response_code(400);
    echo json_encode(["result" => "fail", "message" => "Format base64 tidak valid"]);
    exit();
}

// Bersihkan nama file agar aman disimpan di server
$safeName = preg_replace('/[^a-zA-Z0-9_-]/', '_', strtolower($rawName));
$filename = $safeName . '_' . time() . '.png';
$saveDir  = __DIR__ . '/images/';

if (!is_dir($saveDir)) {
    mkdir($saveDir, 0777, true);
}

if (file_put_contents($saveDir . $filename, $imageData) !== false) {
    echo json_encode([
        "result"   => "success",
        "filename" => $filename,
        "path"     => "images/" . $filename
    ]);
} else {
    http_response_code(500);
    echo json_encode(["result" => "fail", "message" => "Gagal menyimpan file gambar di server (cek izin folder images/)"]);
}
?>
