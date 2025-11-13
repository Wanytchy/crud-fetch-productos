<?php
header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/Modelo/Productos.php";

$response = [
    "success" => false,
    "message" => "Acción no válida",
    "accion"  => null,
    "errors"  => [],
    "data"    => null
];

$accion = $_POST["accion"] ?? "";

$producto = new Producto();

switch ($accion) {
    case "guardar":
        $producto->cargarDesdeArray($_POST);
        $errores = $producto->validar();

        if (!empty($errores)) {
            $response["message"] = "Hay errores en el formulario.";
            $response["errors"]  = $errores;
            break;
        }

        if ($producto->guardar()) {
            $response["success"] = true;
            $response["message"] = "Producto guardado correctamente.";
            $response["accion"]  = "guardar";
        } else {
            $response["message"] = "No se pudo guardar el producto.";
        }
        break;

    case "editar":
        $producto->cargarDesdeArray($_POST);
        if (empty($producto->id)) {
            $response["message"] = "Falta el ID del producto.";
            break;
        }

        $errores = $producto->validar();
        if (!empty($errores)) {
            $response["message"] = "Hay errores en el formulario.";
            $response["errors"]  = $errores;
            break;
        }

        if ($producto->editar()) {
            $response["success"] = true;
            $response["message"] = "Producto actualizado correctamente.";
            $response["accion"]  = "editar";
        } else {
            $response["message"] = "No se pudo actualizar el producto.";
        }
        break;

    case "buscar":
        $codigoBuscar = trim($_POST["codigo"] ?? "");
        if ($codigoBuscar === "") {
            $response["message"] = "Debe ingresar el código para buscar.";
            break;
        }
        $data = $producto->buscarPorCodigo($codigoBuscar);
        if ($data) {
            $response["success"] = true;
            $response["message"] = "Producto encontrado.";
            $response["accion"]  = "buscar";
            $response["data"]    = $data;
        } else {
            $response["message"] = "No se encontró ningún producto con ese código.";
        }
        break;

    case "listar":
        $lista = $producto->listarTodos();
        $response["success"] = true;
        $response["message"] = "Listado de productos.";
        $response["accion"]  = "listar";
        $response["data"]    = $lista;
        break;

    default:
        $response["message"] = "Acción no reconocida.";
        break;
}

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
