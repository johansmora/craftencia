<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

include '../db_connect.php'; 

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    
    $id_producto = (int)($_POST['id_producto'] ?? 0);

    if ($id_producto === 0) {
        echo json_encode(["success" => false, "message" => "ID de producto inválido."]);
        $conn->close();
        exit;
    }
    
    $conn->begin_transaction();
    
    try {
        // 0. Obtener el nombre de la imagen
        $sqlImg = "SELECT imagen FROM producto WHERE Id_Producto = $id_producto";
        $result = $conn->query($sqlImg);
        $imagen = "";
        if ($result && $result->num_rows > 0) {
            $row = $result->fetch_assoc();
            $imagen = $row['imagen'];
        }

        // 1. Eliminar de producto_etiqueta
        $conn->query("DELETE FROM producto_etiqueta WHERE id_producto = $id_producto");
        
        // 2. Eliminar de inventario
        $conn->query("DELETE FROM inventario WHERE id_producto = $id_producto");
        
        // 3. Finalmente, eliminar el producto
        $conn->query("DELETE FROM producto WHERE Id_Producto = $id_producto");

        // 4. Borrar la imagen del servidor
        if (!empty($imagen)) {
            $filePath = "../assest/img/productos/" . $imagen;
            if (file_exists($filePath)) {
                unlink($filePath);
            }
        }
        
        // Confirmar transacción
        $conn->commit();
        echo json_encode(["success" => true, "message" => "Producto eliminado permanentemente."]);

    } catch (Exception $e) {
        // Revertir en caso de error
        $conn->rollback();
        echo json_encode(["success" => false, "message" => "Error al eliminar: " . $e->getMessage()]);
    }

    $conn->close();
} else {
    echo json_encode(["success" => false, "message" => "Método no permitido."]);
}
?>
