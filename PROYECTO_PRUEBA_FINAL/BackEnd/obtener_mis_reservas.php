<?php
session_start();
include 'db.php';
header('Content-Type: application/json');

$id_usuario = $_SESSION['usuario_id']; // Usamos el ID del que inició sesión

$sql = "SELECT r.id, s.nombre as sala_nombre, r.fecha, r.hora_inicio, r.hora_fin 
        FROM reservas r 
        JOIN salas s ON r.id_sala = s.id 
        WHERE r.id_usuario = ? 
        ORDER BY r.fecha DESC";

$stmt = $conexion->prepare($sql);
$stmt->bind_param("i", $id_usuario);
$stmt->execute();
$res = $stmt->get_result(); 

$reservas = [];
while($f = $res->fetch_assoc()) { $reservas[] = $f; }
echo json_encode($reservas);
?>