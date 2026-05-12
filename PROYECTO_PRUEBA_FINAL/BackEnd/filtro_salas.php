<?php
require_once 'db.php'; 
header('Content-Type: application/json');

$fecha = $_GET['fecha'] ?? '';
$inicio = $_GET['inicio'] ?? '';
$fin = $_GET['fin'] ?? '';

try {
    // Usamos $conexion (MySQLi) en lugar de $pdo
    $query = "SELECT * FROM salas WHERE id NOT IN (
        SELECT id_sala FROM reservas 
        WHERE fecha = ? 
        AND estado = 'activa'
        AND hora_inicio < ? 
        AND hora_fin > ?
    )";

    $stmt = $conexion->prepare($query);
    // En MySQLi el orden es: tipos de datos ("sss") y luego las variables
    $stmt->bind_param("sss", $fecha, $fin, $inicio);
    $stmt->execute();
    
    $resultado = $stmt->get_result();
    $salas = $resultado->fetch_all(MYSQLI_ASSOC);

    echo json_encode($salas ? $salas : []);

} catch (Exception $e) {
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>