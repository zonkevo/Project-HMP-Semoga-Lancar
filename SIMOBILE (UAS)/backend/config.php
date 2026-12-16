<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// =========================================================================
// KONFIGURASI DATABASE MYSQL
// - Jika menggunakan hosting ubaya.cloud (sesuai materi Week 8):
//   $username = "hybrid_NRP_ANDA";
//   $password = "ubaya";
//   $dbname   = "hybrid_NRP_ANDA";
// - Jika menggunakan XAMPP lokal di laptop:
//   $username = "root";
//   $password = "";
//   $dbname   = "simobile_db";
// =========================================================================
$servername = "localhost";
$username   = "hybrid_160723006";
$password   = "ubaya";
$dbname     = "hybrid_160723006";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode([
        "result"  => "error",
        "message" => "Koneksi database gagal: " . $conn->connect_error
    ]);
    exit();
}
$conn->set_charset("utf8mb4");
?>
