<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include '../db_connect.php';

$sql = "
SELECT 
    p.Id_Producto,
    p.nombre,
    p.descripcion,
    p.precio,
    p.estado,
    p.imagen,

    c.Nombre_Categoria,
    r.Nombre_region,
    e.nombre_etiqueta,
    inv.cantidad_disponible

FROM producto p

INNER JOIN categoria c 
    ON p.id_categoria = c.Id_Categoria

INNER JOIN region r 
    ON p.id_region = r.Id_Region

LEFT JOIN inventario inv 
    ON p.Id_Producto = inv.id_producto

INNER JOIN producto_etiqueta pe 
    ON p.Id_Producto = pe.id_producto

INNER JOIN etiqueta e 
    ON pe.id_etiqueta = e.id_etiqueta

WHERE p.estado = 1 
AND pe.id_etiqueta = 3

ORDER BY p.Id_Producto DESC
LIMIT 3
";


$result = $conn->query($sql);

$productos = [];

while ($row = $result->fetch_assoc()) {

    $productos[] = [
        "Id_Producto"        => (int)$row["Id_Producto"],
        "nombre"             => $row["nombre"],
        "descripcion"        => $row["descripcion"],
        "precio"             => (int)$row["precio"],

        "estado"             => (int)$row["estado"],   // <--- ACTIVO / INACTIVO

        "imagen"             => $row["imagen"],

        "Nombre_Categoria"   => $row["Nombre_Categoria"],
        "Nombre_region"      => $row["Nombre_region"],

        "nombre_etiqueta"    => $row["nombre_etiqueta"], // <--- POPULAR, NUEVO, ETC

        "cantidad_disponible" => $row["cantidad_disponible"] !== null
            ? (int)$row["cantidad_disponible"]
            : 0
    ];
}

$conn->close();

echo json_encode($productos, JSON_UNESCAPED_UNICODE);