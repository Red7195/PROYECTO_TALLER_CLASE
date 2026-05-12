<?php
include 'db.php';
header('Content-Type: application/json');
$n = $_POST['nombre']; $u = $_POST['ubicacion']; $c = $_POST['capacidad'];
$stmt = $conexion->prepare("INSERT INTO salas (nombre, ubicacion, capacidad) VALUES (?,?,?)");
$stmt->bind_param("ssi", $n, $u, $c);
if($stmt->execute()) echo json_encode(["status"=>"success", "message"=>"Sala creada"]);
else echo json_encode(["status"=>"error", "message"=>"Error al crear"]);
?>