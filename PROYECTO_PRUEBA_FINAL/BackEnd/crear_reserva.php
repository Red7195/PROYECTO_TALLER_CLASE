<?php
session_start();
include 'db.php';
header('Content-Type: application/json');

// Verificar sesión
if (!isset($_SESSION['usuario_id'])) {
    echo json_encode(["status" => "error", "message" => "Sesión no iniciada"]);
    exit();
}

$id_usuario = $_SESSION['usuario_id'];
$id_sala = $_POST['id_sala'];
$fecha = $_POST['fecha'];
$h_inicio = $_POST['hora_inicio'];
$h_fin = $_POST['hora_fin'];

// 1. Validación básica (Fase 10): La hora de inicio no puede ser después que la de fin
if ($h_inicio >= $h_fin) {
    echo json_encode(["status" => "error", "message" => "La hora de inicio debe ser anterior a la hora de término."]);
    exit();
}

// 2. LÓGICA DE TRASLAPE (Fase 7)
// Explicación: Una reserva choca si (NuevoInicio < FinExistente) Y (NuevoFin > InicioExistente)
$sql_check = "SELECT * FROM reservas 
              WHERE id_sala = ? 
              AND fecha = ? 
              AND (? < hora_fin AND ? > hora_inicio)";

$stmt = $conexion->prepare($sql_check);
// El orden de los parámetros es: id_sala, fecha, h_inicio, h_fin
$stmt->bind_param("isss", $id_sala, $fecha, $h_inicio, $h_fin);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    echo json_encode(["status" => "error", "message" => "Conflicto de horario: La sala ya está ocupada en ese intervalo."]);
    exit();
}

// 3. Si pasó la validación, insertar (Fase 7)
$ins = $conexion->prepare("INSERT INTO reservas (id_usuario, id_sala, fecha, hora_inicio, hora_fin) VALUES (?,?,?,?,?)");
$ins->bind_param("iisss", $id_usuario, $id_sala, $fecha, $h_inicio, $h_fin);

if ($ins->execute()) {
    echo json_encode(["status" => "success", "message" => "Reserva realizada con éxito."]);
} else {
    echo json_encode(["status" => "error", "message" => "Error al guardar la reserva: " . $conexion->error]);
}
?>