<?php
include 'db.php';
header('Content-Type: application/json');
$id = $_GET['id'];
$stmt = $conexion->prepare("DELETE FROM salas WHERE id = ?");
$stmt->bind_param("i", $id);
if($stmt->execute()) echo json_encode(["status"=>"success", "message"=>"Sala eliminada"]);
?>