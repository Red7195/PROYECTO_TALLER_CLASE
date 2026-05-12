<?php
session_start();
include 'db.php';
header('Content-Type: application/json');

// Aquí NO filtramos por usuario, traemos TODO y unimos con la tabla usuarios
$sql = "SELECT r.id, u.nombre as usuario_nombre, s.nombre as sala_nombre, r.fecha, r.hora_inicio, r.hora_fin 
        FROM reservas r 
        JOIN usuarios u ON r.id_usuario = u.id 
        JOIN salas s ON r.id_sala = s.id 
        ORDER BY r.fecha DESC";

$res = $conexion->query($sql);
$reservas = [];
while($f = $res->fetch_assoc()) { $reservas[] = $f; }
echo json_encode($reservas); 
?>