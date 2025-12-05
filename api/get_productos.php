<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include '../db_connect.php';

// Consulta SQL CORRECTA
$sql = "
SELECT 
    p.Id_Producto,
    p.nombre,
    p.descripcion,
    p.precio,
    p.estado,
    
    p.id_categoria,           -- NECESARIO PARA JS
    p.id_region,              -- NECESARIO PARA JS
    pe.id_etiqueta,           -- NECESARIO PARA JS
    
    c.Nombre_Categoria,
    r.Nombre_region,
    e.nombre_etiqueta,
    
    i.cantidad_disponible
FROM producto p
LEFT JOIN inventario i ON p.Id_Producto = i.id_producto
LEFT JOIN producto_etiqueta pe ON p.Id_Producto = pe.id_producto
LEFT JOIN categoria c ON p.id_categoria = c.Id_Categoria
LEFT JOIN region r ON p.id_region = r.Id_Region
LEFT JOIN etiqueta e ON pe.id_etiqueta = e.id_etiqueta
ORDER BY p.Id_Producto DESC
";

$result = $conn->query($sql);
$productos = [];

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $productos[] = $row;
    }
}

$conn->close();

echo json_encode($productos);
?>
