<?php
include 'db.php';
header('Content-Type: application/json');

// Validar que lleguen los datos obligatorios
if (!isset($_POST['id'], $_POST['nombre'], $_POST['ubicacion'], $_POST['capacidad'])) {
    echo json_encode(["status" => "error", "message" => "Datos incompletos"]);
    exit;
}

$id = $_POST['id'];
$nombre = $_POST['nombre'];
$ubicacion = $_POST['ubicacion'];
$capacidad = $_POST['capacidad'];

// Preparar la consulta de actualización
$stmt = $conexion->prepare("UPDATE salas SET nombre = ?, ubicacion = ?, capacidad = ? WHERE id = ?");
$stmt->bind_param("ssii", $nombre, $ubicacion, $capacidad, $id);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "Sala actualizada correctamente"]);
} else {
    echo json_encode(["status" => "error", "message" => "Error al actualizar la sala"]);
}

$stmt->close();
$conexion->close();
?>