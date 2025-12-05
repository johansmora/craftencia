<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include '../db_connect.php';

if (!isset($_POST['id_producto'])) {
    echo json_encode(["success" => false, "message" => "ID de producto no recibido"]);
    exit;
}

$id = intval($_POST['id_producto']);
$nombre = trim($_POST['nombre']);
$descripcion = trim($_POST['descripcion']);
$precio = floatval($_POST['precio']);
$cantidad = intval($_POST['cantidad']);
$categoria = intval($_POST['categoria']);
$region = intval($_POST['region']);
$etiqueta = intval($_POST['etiqueta']);
$estado = intval($_POST['estado']);

// Actualizar producto (sin imagen por ahora)
$sqlProducto = "UPDATE producto SET 
    nombre='$nombre',
    descripcion='$descripcion',
    precio=$precio,
    id_categoria=$categoria,
    id_region=$region,
    estado=$estado
    WHERE Id_Producto=$id";

$ok1 = $conn->query($sqlProducto);

// Actualizar inventario
$sqlInventario = "UPDATE inventario SET cantidad_disponible=$cantidad WHERE id_producto=$id";
$ok2 = $conn->query($sqlInventario);

// Actualizar o insertar etiqueta
$sqlEtiquetaExiste = "SELECT * FROM producto_etiqueta WHERE id_producto=$id";
$existeEtiqueta = $conn->query($sqlEtiquetaExiste);

if ($existeEtiqueta->num_rows > 0) {
    $sqlEtiqueta = "UPDATE producto_etiqueta SET id_etiqueta=$etiqueta WHERE id_producto=$id";
} else {
    $sqlEtiqueta = "INSERT INTO producto_etiqueta (id_producto, id_etiqueta) VALUES ($id, $etiqueta)";
}

$ok3 = $conn->query($sqlEtiqueta);

// Actualizar imagen si hay nueva
if (!empty($_FILES['imagen']['name'])) {
    $dir = "../assest/img/productos/";
    if (!is_dir($dir)) mkdir($dir, 0777, true);

    $nombreArchivo = time() . "_" . basename($_FILES["imagen"]["name"]);
    $rutaFinal = $dir . $nombreArchivo;

    if (move_uploaded_file($_FILES["imagen"]["tmp_name"], $rutaFinal)) {
        $sqlImg = "UPDATE producto SET imagen='$nombreArchivo' WHERE Id_Producto=$id";
        $conn->query($sqlImg);
    }
}

if ($ok1 && $ok2 && $ok3) {
    echo json_encode(["success" => true, "message" => "Producto actualizado correctamente"]);
} else {
    echo json_encode(["success" => false, "message" => "Error al actualizar el producto"]);
}

$conn->close();
?>
