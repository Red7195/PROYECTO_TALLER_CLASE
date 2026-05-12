<?php
// Evitar que PHP muestre errores de texto que rompan el JSON
error_reporting(0);
header('Content-Type: application/json');

include 'db.php';

$nombre = $_POST['nombre'] ?? '';
$correo = $_POST['correo'] ?? '';
$contraseña = $_POST['contraseña'] ?? '';
$confirmar_contraseña = $_POST['confirmar_contraseña'] ?? '';

// 1. Validar contraseñas enviando JSON
if ($contraseña !== $confirmar_contraseña) {
    echo json_encode(["status" => "error", "message" => "Las contraseñas no coinciden."]);
    exit();
}

$password_segura = password_hash($contraseña, PASSWORD_DEFAULT);

$stmt = $conexion->prepare("INSERT INTO usuarios (nombre, correo, contraseña) VALUES (?,?,?)");
$stmt->bind_param("sss", $nombre, $correo, $password_segura);

if ($stmt->execute()) {
    echo json_encode(["status" => "success", "message" => "¡Registro exitoso! Ya puedes iniciar sesión."]);
} else {
    if ($conexion->errno === 1062) {
        echo json_encode(["status" => "error", "message" => "Este correo ya está registrado."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Error en la base de datos."]);
    }
}

$stmt->close();
$conexion->close();
?>