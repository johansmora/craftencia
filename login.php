<?php
session_start();
include 'db_connect.php'; 

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    $user = $_POST['usuario'] ?? '';
    $password = $_POST['contrasena'] ?? '';

    // Consulta SQL con parámetros para seguridad
    $sql = "SELECT ID_Usuario, User FROM usuario WHERE User = ? AND Password = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $user, $password);

    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 1) {
        // Autenticación exitosa
        $row = $result->fetch_assoc();
        $_SESSION['user_id'] = $row['ID_Usuario'];
        $_SESSION['username'] = $row['User'];
        
        // Redirigir al dashboard.html
        header("Location: dashboard.html"); 
        exit();
    } else {
        // Fallo de autenticación: REDIRIGIR CON PARÁMETRO DE ERROR
        $conn->close();
        header("Location: login.html?error=credenciales"); 
        exit();
    }

    $stmt->close();
    $conn->close();
} else {
    header("Location: login.html"); 
    exit();
}
?>