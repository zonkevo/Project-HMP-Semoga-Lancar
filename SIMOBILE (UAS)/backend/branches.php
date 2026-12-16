<?php
require_once 'config.php';

$result = $conn->query("SELECT id, nama, alamat, jam_operasional, latitude, longitude, telepon FROM cabang ORDER BY id ASC");
$data = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "id"             => (int)$row["id"],
            "nama"           => $row["nama"],
            "alamat"         => $row["alamat"],
            "jamOperasional" => $row["jam_operasional"],
            "latitude"       => (float)$row["latitude"],
            "longitude"      => (float)$row["longitude"],
            "telepon"        => $row["telepon"] ?? "-"
        ];
    }
}

echo json_encode($data);
$conn->close();
?>
