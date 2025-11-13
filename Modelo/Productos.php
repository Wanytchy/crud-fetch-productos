<?php
require_once __DIR__ . "/conexion.php";

class Producto {
    public $id;
    public $codigo;
    public $producto;
    public $precio;
    public $cantidad;

    private $db;

    public function __construct() {
        $this->db = DB::getInstance()->getConnection();
    }

    public function cargarDesdeArray($data) {
        $this->id       = $data["id"]       ?? null;
        $this->codigo   = trim($data["codigo"]   ?? "");
        $this->producto = trim($data["producto"] ?? "");
        $this->precio   = $data["precio"]   ?? null;
        $this->cantidad = $data["cantidad"] ?? null;
    }

    public function validar() {
        $errores = [];

        if ($this->codigo === "") {
            $errores[] = "El código es obligatorio.";
        }
        if ($this->producto === "") {
            $errores[] = "El nombre del producto es obligatorio.";
        }
        if ($this->precio === null || $this->precio === "" || !is_numeric($this->precio) || $this->precio < 0) {
            $errores[] = "El precio debe ser un número válido mayor o igual a 0.";
        }
        if ($this->cantidad === null || $this->cantidad === "" || !is_numeric($this->cantidad) || $this->cantidad < 0) {
            $errores[] = "La cantidad debe ser un número válido mayor o igual a 0.";
        }

        return $errores;
    }

    public function guardar() {
        $sql = "INSERT INTO productos (codigo, producto, precio, cantidad)
                VALUES (:codigo, :producto, :precio, :cantidad)";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ":codigo"   => $this->codigo,
            ":producto" => $this->producto,
            ":precio"   => $this->precio,
            ":cantidad" => $this->cantidad
        ]);
    }

    public function editar() {
        $sql = "UPDATE productos
                SET codigo = :codigo,
                    producto = :producto,
                    precio = :precio,
                    cantidad = :cantidad
                WHERE id = :id";
        $stmt = $this->db->prepare($sql);
        return $stmt->execute([
            ":codigo"   => $this->codigo,
            ":producto" => $this->producto,
            ":precio"   => $this->precio,
            ":cantidad" => $this->cantidad,
            ":id"       => $this->id
        ]);
    }

    public function buscarPorCodigo($codigo) {
        $sql = "SELECT * FROM productos WHERE codigo = :codigo";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([":codigo" => $codigo]);
        return $stmt->fetch();
    }

    public function listarTodos() {
        $sql = "SELECT * FROM productos ORDER BY id DESC";
        $stmt = $this->db->query($sql);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
}
?>
