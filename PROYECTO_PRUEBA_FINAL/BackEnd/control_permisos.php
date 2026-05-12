<?php
session_start();
error_reporting(0);
header('Content-Type: application/json');

include 'db.php';

// 1. CONTROL DE SESIÓN ACTIVA 
// Si no hay una sesión válida, enviamos un error para que el JS redirija al login
if (!isset($_SESSION['autenticado']) || $_SESSION['autenticado'] !== true) {
    echo json_encode(["status" => "error", "message" => "Sesión no iniciada"]);
    exit();
}

// 2. OBTENER DATOS DEL USUARIO 
// Usamos los datos guardados en la sesión durante el Login.php
$datos_usuario = [
    "nombre" => $_SESSION['usuario_nombre'],
    "rol"    => $_SESSION['rol'] 
];

// 3. GESTIÓN Y VISUALIZACIÓN DE SALAS 
// Consultamos todas las salas registradas en la base de datos
$query_salas = "SELECT id, nombre, ubicacion, capacidad FROM salas";
$resultado = $conexion->query($query_salas);

$listado_salas = [];

if ($resultado->num_rows > 0) {
    while($fila = $resultado->fetch_assoc()) {
        $listado_salas[] = $fila;
    }
}

// 4. RESPUESTA FINAL
// Enviamos todo en un solo paquete JSON para que el JS lo procese
echo json_encode([
    "status" => "success",
    "usuario" => $datos_usuario,
    "salas" => $listado_salas
]);

$conexion->close();
?>