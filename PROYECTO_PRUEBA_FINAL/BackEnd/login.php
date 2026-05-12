<?php
session_start(); // Inicia la sesión

error_reporting(0);
header('Content-Type: application/json');

include 'db.php'; 

$correo_ingresado = $_POST['correo'] ?? '';
$pass_ingresada   = $_POST['contraseña'] ?? '';

$stmt = $conexion->prepare("SELECT id, nombre, contraseña, rol FROM usuarios WHERE correo = ?");
$stmt->bind_param("s", $correo_ingresado);
$stmt->execute();
$resultado = $stmt->get_result();

if ($usuario = $resultado->fetch_assoc()) {
    if (password_verify($pass_ingresada, $usuario['contraseña'])) {
        // ¡LOGIN CORRECTO!
        // Guardamos datos importantes en la sesión
        $_SESSION['usuario_id'] = $usuario['id'];
        $_SESSION['usuario_nombre'] = $usuario['nombre'];
        $_SESSION['correo'] = $correo_ingresado; 
        $_SESSION['rol'] = $usuario['rol']; // Guardar el rol aquí
        // ... después de verificar la contraseña ...
        $_SESSION['autenticado'] = true;
          // Redirigimos a la raíz (el .htaccess se encargará de llamar al index.php)
        echo json_encode(["status" => "success", "message" => "¡Bienvenido! Redirigiendo..."]);
    } else {
        echo json_encode(["status" => "error", "message" => "Contraseña incorrecta."]);
    }
} else {
    echo json_encode(["status" => "error", "message" => "El correo no está registrado."]);
}
exit();
?>