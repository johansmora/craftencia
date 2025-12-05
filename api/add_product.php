<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include '../db_connect.php'; 

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $nombre = $_POST['nombre'] ?? '';
    $descripcion = $_POST['descripcion'] ?? '';
    $precio = (int)($_POST['precio'] ?? 0);
    $id_categoria = (int)($_POST['categoria'] ?? 0);
    $id_region = (int)($_POST['region'] ?? 0);
    $cantidad = (int)($_POST['cantidad'] ?? 1);
    $id_etiqueta = (int)($_POST['etiqueta'] ?? 0);
    $estado = (int)($_POST['activo'] ?? 1);

    $imagen_nombre = "";
    $target_dir = "../assest/img/productos/";

    if (isset($_FILES["imagen"]) && $_FILES["imagen"]["error"] == 0) {
        $file_name = basename($_FILES["imagen"]["name"]);
        $file_ext = strtolower(pathinfo($file_name, PATHINFO_EXTENSION));
        $imagen_nombre = time() . "_" . uniqid() . "." . $file_ext;
        $target_file = $target_dir . $imagen_nombre;

        if (!is_dir($target_dir)) mkdir($target_dir, 0777, true);

        if (!move_uploaded_file($_FILES["imagen"]["tmp_name"], $target_file)) {
            echo json_encode(["success" => false, "message" => "Error al subir la imagen."]);
            $conn->close();
            exit;
        }
    }

    $conn->begin_transaction();

    try {
        // Insertar producto incluyendo imagen
        $sql_producto = "INSERT INTO producto (nombre, descripcion, precio, id_categoria, id_region, estado, imagen) 
                         VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt_producto = $conn->prepare($sql_producto);
        $stmt_producto->bind_param("ssiiiss", $nombre, $descripcion, $precio, $id_categoria, $id_region, $estado, $imagen_nombre);
        $stmt_producto->execute();
        $id_producto = $conn->insert_id;
        $stmt_producto->close();

        // Insertar inventario
        $sql_inventario = "INSERT INTO inventario (id_producto, cantidad_disponible) VALUES (?, ?)";
        $stmt_inventario = $conn->prepare($sql_inventario);
        $stmt_inventario->bind_param("ii", $id_producto, $cantidad);
        $stmt_inventario->execute();
        $stmt_inventario->close();

        // Insertar etiqueta si existe
        if ($id_etiqueta > 0) {
            $sql_etiqueta = "INSERT INTO producto_etiqueta (id_producto, id_etiqueta) VALUES (?, ?)";
            $stmt_etiqueta = $conn->prepare($sql_etiqueta);
            $stmt_etiqueta->bind_param("ii", $id_producto, $id_etiqueta);
            $stmt_etiqueta->execute();
            $stmt_etiqueta->close();
        }

        $conn->commit();
        echo json_encode(["success" => true, "message" => "Producto agregado exitosamente."]);

    } catch (Exception $e) {
        $conn->rollback();
        if ($imagen_nombre !== "") @unlink($target_dir . $imagen_nombre);
        echo json_encode(["success" => false, "message" => "Error al agregar el producto: " . $e->getMessage()]);
    }

    $conn->close();
} else {
    echo json_encode(["success" => false, "message" => "Método no permitido."]);
}
?>
