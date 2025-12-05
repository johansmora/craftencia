<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include '../db_connect.php';

$id = (int)($_GET['id'] ?? 0);

if ($id === 0) {
    echo json_encode([]);
    $conn->close();
    exit();
}

$sql = "
SELECT 
    p.Id_Producto,
    p.nombre,
    p.descripcion,
    p.precio,
    p.estado,
    p.id_categoria,
    p.id_region,
    p.imagen,
    pe.id_etiqueta,
    i.cantidad_disponible
FROM producto p
LEFT JOIN inventario i ON p.Id_Producto = i.id_producto
LEFT JOIN producto_etiqueta pe ON p.Id_Producto = pe.id_producto
WHERE p.Id_Producto = $id
LIMIT 1
";

$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    echo json_encode($result->fetch_assoc());
} else {
    echo json_encode([]);
}

$conn->close();
?>
