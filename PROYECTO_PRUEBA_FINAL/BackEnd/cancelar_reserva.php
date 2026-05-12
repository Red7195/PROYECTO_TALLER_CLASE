<?php
session_start();
include 'db.php';
header('Content-Type: application/json');

if (!isset($_GET['id'])) {
    echo json_encode(["status" => "error", "message" => "ID no proporcionado"]);
    exit;
}

$id_reserva = $_GET['id'];

// Eliminamos la reserva físicamente de la tabla
$stmt = $conexion->prepare("DELETE FROM reservas WHERE id = ?");
$stmt->bind_param("i", $id_reserva);

if ($stmt->execute()) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => $conexion->error]);
}
?>