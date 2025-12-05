<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include '../db_connect.php'; 

$response = [];

// Función auxiliar para obtener datos
function fetchData($conn, $sql, $key) {
    $result = $conn->query($sql);
    $data = [];
    if ($result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $data[] = $row;
        }
    }
    return $data;
}

// 1. Obtener Categorías (tabla categoria)
$response['categorias'] = fetchData($conn, "SELECT Id_Categoria, Nombre_Categoria FROM categoria", 'categorias');

// 2. Obtener Regiones (tabla region)
$response['regiones'] = fetchData($conn, "SELECT Id_Region, Nombre_region FROM region", 'regiones');

// 3. Obtener Etiquetas (tabla etiqueta)
$response['etiquetas'] = fetchData($conn, "SELECT id_etiqueta, nombre_etiqueta FROM etiqueta", 'etiquetas');

$conn->close();

echo json_encode($response);
?>