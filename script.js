document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("formProducto");
    const btnGuardar = document.getElementById("btnGuardar");
    const btnEditar = document.getElementById("btnEditar");
    const btnBuscar = document.getElementById("btnBuscar");
    const btnLimpiar = document.getElementById("btnLimpiar");
    const btnRefrescar = document.getElementById("btnRefrescar");
    const tablaBody = document.querySelector("#tablaProductos tbody");

    function limpiarFormulario() {
        form.reset();
        document.getElementById("id").value = "";
    }

    function mostrarErrores(errores) {
        Swal.fire({
            icon: "error",
            title: "Errores de validación",
            html: "<ul style='text-align:left'>" + errores.map(e => `<li>${e}</li>`).join("") + "</ul>"
        });
    }

    function enviarAccion(accion) {
        const formData = new FormData(form);
        formData.append("accion", accion);

        // Validación rápida en cliente
        if (accion === "guardar" || accion === "editar") {
            const codigo = formData.get("codigo").trim();
            const producto = formData.get("producto").trim();
            const precio = formData.get("precio").trim();
            const cantidad = formData.get("cantidad").trim();

            let erroresCliente = [];
            if (!codigo) erroresCliente.push("El código es obligatorio.");
            if (!producto) erroresCliente.push("El nombre del producto es obligatorio.");
            if (precio === "" || isNaN(precio) || Number(precio) < 0) erroresCliente.push("El precio debe ser un número válido.");
            if (cantidad === "" || isNaN(cantidad) || Number(cantidad) < 0) erroresCliente.push("La cantidad debe ser un número válido.");

            if (erroresCliente.length > 0) {
                mostrarErrores(erroresCliente);
                return;
            }
        }

        fetch("registrar.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            switch (accion) {
                case "guardar":
                    if (data.success) {
                        Swal.fire("Éxito", data.message, "success");
                        limpiarFormulario();
                        listarProductos();
                    } else {
                        if (data.errors && data.errors.length) {
                            mostrarErrores(data.errors);
                        } else {
                            Swal.fire("Error", data.message || "No se pudo guardar.", "error");
                        }
                    }
                    break;

                case "editar":
                    if (data.success) {
                        Swal.fire("Actualizado", data.message, "success");
                        limpiarFormulario();
                        listarProductos();
                    } else {
                        if (data.errors && data.errors.length) {
                            mostrarErrores(data.errors);
                        } else {
                            Swal.fire("Error", data.message || "No se pudo actualizar.", "error");
                        }
                    }
                    break;

                case "buscar":
                    if (data.success && data.data) {
                        const p = data.data;
                        document.getElementById("id").value = p.id;
                        document.getElementById("codigo").value = p.codigo;
                        document.getElementById("producto").value = p.producto;
                        document.getElementById("precio").value = p.precio;
                        document.getElementById("cantidad").value = p.cantidad;

                        Swal.fire("Encontrado", data.message, "success");
                    } else {
                        Swal.fire("Aviso", data.message || "No se encontró el producto.", "info");
                    }
                    break;

                default:
                    console.warn("Acción no manejada en JS:", accion);
                    break;
            }
        })
        .catch(err => {
            console.error(err);
            Swal.fire("Error", "Ocurrió un error en la petición.", "error");
        });
    }

    function listarProductos() {
        const formData = new FormData();
        formData.append("accion", "listar");

        fetch("registrar.php", {
            method: "POST",
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            if (data.success && Array.isArray(data.data)) {
                tablaBody.innerHTML = "";
                data.data.forEach(p => {
                    const tr = document.createElement("tr");
                    tr.innerHTML = `
                        <td>${p.id}</td>
                        <td>${p.codigo}</td>
                        <td>${p.producto}</td>
                        <td>${p.precio}</td>
                        <td>${p.cantidad}</td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary btn-editar-fila">Editar</button>
                        </td>
                    `;
                    tr.querySelector(".btn-editar-fila").addEventListener("click", () => {
                        document.getElementById("id").value = p.id;
                        document.getElementById("codigo").value = p.codigo;
                        document.getElementById("producto").value = p.producto;
                        document.getElementById("precio").value = p.precio;
                        document.getElementById("cantidad").value = p.cantidad;
                        window.scrollTo({ top: 0, behavior: "smooth" });
                    });
                    tablaBody.appendChild(tr);
                });
            } else {
                tablaBody.innerHTML = "<tr><td colspan='6' class='text-center'>Sin datos</td></tr>";
            }
        })
        .catch(err => {
            console.error(err);
            Swal.fire("Error", "No se pudo listar los productos.", "error");
        });
    }

    // Listeners
    btnGuardar.addEventListener("click", () => {
        enviarAccion("guardar");
    });

    btnEditar.addEventListener("click", () => {
        const id = document.getElementById("id").value;
        if (!id) {
            Swal.fire("Aviso", "Debe buscar o seleccionar un producto antes de actualizar.", "info");
            return;
        }
        enviarAccion("editar");
    });

    btnBuscar.addEventListener("click", () => {
        const codigo = document.getElementById("codigo").value.trim();
        if (!codigo) {
            Swal.fire("Aviso", "Ingrese un código para buscar.", "info");
            return;
        }
        enviarAccion("buscar");
    });

    btnLimpiar.addEventListener("click", () => {
        limpiarFormulario();
    });

    btnRefrescar.addEventListener("click", () => {
        listarProductos();
    });

    // Cargar lista inicial
    listarProductos();
});
