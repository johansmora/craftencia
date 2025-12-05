<?php
// Configuración de la base de datos para XAMPP
$servername = "localhost";
$username = "root"; // Usuario por defecto de XAMPP
$password = "";     // Contraseña por defecto de XAMPP (vacía)
$dbname = "craftencia"; // Nombre de la base de datos desde el archivo SQL

// Crear conexión
$conn = new mysqli($servername, $username, $password, $dbname);

// Verificar conexión
if ($conn->connect_error) {
    // Detener la ejecución y mostrar error en caso de fallo
    die("Conexión fallida: " . $conn->connect_error);
}

// Opcional: Establecer el juego de caracteres
$conn->set_charset("utf8mb4");
// NOTA: Este archivo debe estar en la carpeta raíz (craftencia/)
?>