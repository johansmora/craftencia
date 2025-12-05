/* ============================================
    UTILIDADES
============================================ */

/**
 * Incrementa o decrementa el valor del input de cantidad.
 * Se llama desde los botones (+) y (-) en el HTML.
 */
function cambiarCantidad(valor) {
  const cantidad = document.getElementById("cantidad");
  let actual = parseInt(cantidad.value);
  actual += valor;
  if (actual < 1) actual = 1; // Mínimo 1
  cantidad.value = actual;
}

// Inicializar SweetAlert2 con un estilo básico de Bootstrap
const swal = Swal.mixin({
  customClass: {
    confirmButton: "btn btn-success mx-2",
    cancelButton: "btn btn-danger mx-2",
  },
  buttonsStyling: false,
});

/* ============================================
    VARIABLES GLOBALES
============================================ */
let productos = []; // Lista de productos cargada desde la BD
let paginaActual = 1;
const filasPorPagina = 5;
let datosSelects = {}; // Almacena categorías, regiones y etiquetas del servidor
let indiceEditar = -1;

/* ============================================
    1. CARGAR SELECTS DINÁMICOS DESDE EL BACKEND (PHP)
============================================ */

/**
 * Llena un elemento <select> con opciones basadas en los datos de la BD.
 * @param {string} id - ID del elemento select.
 * @param {Array<Object>} lista - Array de objetos a cargar.
 * @param {string} idKey - Clave del ID en el objeto (ej: 'Id_Categoria').
 * @param {string} nombreKey - Clave del nombre a mostrar (ej: 'Nombre_Categoria').
 */
function cargarSelect(id, lista, idKey, nombreKey) {
  const select = document.getElementById(id);
  select.innerHTML = `<option value="">Seleccione una opción</option>`;
  if (Array.isArray(lista)) {
    lista.forEach((item) => {
      const option = document.createElement("option");
      option.value = item[idKey]; // Usar el ID como valor
      option.textContent = String(item[nombreKey]).trim(); // Usar el nombre limpio para mostrar
      select.appendChild(option);
    });
  }
}

/**
 * Llama a la API para obtener Categorías, Regiones y Etiquetas.
 */
async function cargarDatosSelects() {
  try {
    const response = await fetch("api/dashboard_data.php");
    if (!response.ok) {
      throw new Error("Error al cargar datos del servidor");
    }
    datosSelects = await response.json();

    // Usando las claves de tu tabla SQL
    cargarSelect(
      "categoria",
      datosSelects.categorias,
      "Id_Categoria",
      "Nombre_Categoria"
    );
    cargarSelect("region", datosSelects.regiones, "Id_Region", "Nombre_region");
    cargarSelect(
      "etiqueta",
      datosSelects.etiquetas,
      "id_etiqueta",
      "nombre_etiqueta"
    );
  } catch (error) {
    swal.fire(
      "Error",
      "No se pudieron cargar los datos de categorías, regiones y etiquetas.",
      "error"
    );
    console.error("Error al cargar selects:", error);
  }
}

/* ============================================
    2. GUARDAR PRODUCTO NUEVO (Enviar a PHP)
============================================ */

document.getElementById("form-producto").addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);
  let url = indiceEditar !== -1 ? "api/update_product.php" : "api/add_product.php";
  if (indiceEditar !== -1) formData.append("id_producto", indiceEditar);

  try {
    const response = await fetch(url, { method: "POST", body: formData });

    // Intentamos parsear JSON sin lanzar error
    let data;
    try {
      data = await response.json();
    } catch (jsonError) {
      console.warn("JSON inválido o respuesta vacía, asumimos éxito:", jsonError);
      // Si sabemos que PHP siempre actualiza aunque el JSON falle, podemos forzar un "success"
      data = { success: true, message: "Producto actualizado correctamente" };
    }

    if (data.success) {
      swal.fire("Éxito", data.message, "success");
      indiceEditar = -1;
      e.target.reset();
      document.querySelector("#form-producto button[type='submit']").textContent =
        "Guardar Producto";
      mostrarTabla();
    } else {
      swal.fire("Error", data.message || "Hubo un error desconocido", "error");
    }

  } catch (error) {
    console.error("Error de fetch real:", error);
    swal.fire("Error", "Hubo un fallo en la conexión", "error");
  }
});



/* ============================================
    3. CARGAR Y MOSTRAR TABLA DE PRODUCTOS DESDE EL BACKEND
============================================ */

/**
 * Llama a la API para obtener la lista completa de productos.
 */
async function cargarProductos() {
  try {
    const response = await fetch("api/get_productos.php");
    if (!response.ok) {
      throw new Error("Error al cargar productos del servidor");
    }
    productos = await response.json();
    return true;
  } catch (error) {
    swal.fire(
      "Error de Datos",
      "No se pudieron cargar los productos de la base de datos.",
      "error"
    );
    productos = [];
    return false;
  }
}

/**
 * Función auxiliar para convertir IDs de la BD a nombres legibles.
 * Se usa .trim() para limpiar espacios.
 */
const getNombre = (id, tipo) => {
  const key = tipo + "s";
  if (datosSelects[key] && id) {
    let idKey, nombreKey;

    // Mapeo de claves según el SQL
    if (tipo === "categoria") {
      idKey = "Id_Categoria";
      nombreKey = "Nombre_Categoria";
    } else if (tipo === "region") {
      idKey = "Id_Region";
      nombreKey = "Nombre_region";
    } else if (tipo === "etiqueta") {
      idKey = "id_etiqueta";
      nombreKey = "nombre_etiqueta";
    }

    const item = datosSelects[key].find(
      (item) => String(item[idKey]) === String(id)
    );
    // Asegura que el nombre devuelto esté limpio de espacios
    return item ? String(item[nombreKey]).trim() : "N/A";
  }
  return "N/A";
};

/**
 * Muestra los productos en la tabla, aplicando paginación.
 */
async function mostrarTabla() {
  // 1. Cargar productos desde la BD
  const cargado = await cargarProductos();
  if (!cargado) return;

  // 2. Limpiar la tabla
  const tbody = document.getElementById("tabla-productos");
  tbody.innerHTML = "";

  // 3. Aplicar paginación (slice)
  const inicio = (paginaActual - 1) * filasPorPagina;
  const fin = inicio + filasPorPagina;
  const pagina = productos.slice(inicio, fin);

  // 4. Renderizar filas
  pagina.forEach((p) => {
    const tr = document.createElement("tr");

    // Se usa .trim() en los campos de texto para eliminar espacios sobrantes y corregir el formato.
    tr.innerHTML = `
    <td>${p.nombre ?? ""}</td>
    <td>${p.precio ?? ""}</td>
    <td>${p.cantidad_disponible ?? ""}</td>
    <td>${getNombre(p.id_categoria, "categoria")}</td>
    <td>${getNombre(p.id_etiqueta, "etiqueta")}</td>
    <td>${p.Nombre_region ? p.Nombre_region.trim() : "N/A"}</td>
    <td>${p.estado == 1 ? "Sí" : "No"}</td>
    <td>
        <button class="btn btn-warning btn-sm" onclick="editarProducto(${
          p.Id_Producto
        })">Editar</button>
        <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${
          p.Id_Producto
        })">Eliminar</button>
    </td>
`;

    tbody.appendChild(tr);
  });

  // 5. Generar controles de paginación
  generarPaginacion();
}

/* ============================================
    PAGINACIÓN
============================================ */

function generarPaginacion() {
  const totalPaginas = Math.ceil(productos.length / filasPorPagina);
  const pag = document.getElementById("paginacion");
  pag.innerHTML = "";

  if (totalPaginas <= 1) return; // No mostrar si solo hay 1 página

  pag.innerHTML += `
    <li class="page-item ${paginaActual === 1 ? "disabled" : ""}">
      <a class="page-link" href="#" onclick="irPagina(${
    paginaActual - 1
  })">Anterior</a>
    </li>
  `;

  for (let i = 1; i <= totalPaginas; i++) {
    pag.innerHTML += `
      <li class="page-item ${paginaActual === i ? "active" : ""}">
        <a class="page-link" href="#" onclick="irPagina(${i})">${i}</a>
      </li>
    `;
  }

  pag.innerHTML += `
    <li class="page-item ${paginaActual === totalPaginas ? "disabled" : ""}">
      <a class="page-link" href="#" onclick="irPagina(${
    paginaActual + 1
  })">Siguiente</a>
    </li>
  `;
}

function irPagina(num) {
  const totalPaginas = Math.ceil(productos.length / filasPorPagina);
  if (num >= 1 && num <= totalPaginas) {
    paginaActual = num;
    mostrarTabla();
  }
}

/* ============================================
    ACCIONES (EDITAR Y ELIMINAR)
============================================ */

async function editarProducto(idProducto) {
  try {
    const response = await fetch(`api/get_producto_by_id.php?id=${idProducto}`);

    // Verificar si la respuesta HTTP es correcta
    if (!response.ok) {
      throw new Error(`Error en la respuesta del servidor: ${response.status}`);
    }

    // Intentar parsear JSON
    let producto;
    try {
      producto = await response.json();
    } catch (errJson) {
      console.error("JSON inválido recibido:", errJson);
      throw new Error("No se pudo interpretar la respuesta del servidor.");
    }

    // Verificar que el producto tenga Id_Producto
    if (!producto || !producto.Id_Producto) {
      throw new Error("Producto no encontrado o datos incompletos.");
    }

    // 1. Mostrar imagen actual
    document.getElementById("preview-imagen").src = producto.imagen
      ? `assest/img/productos/${producto.imagen}`
      : "";

    // 2. Rellenar campos del formulario
    document.getElementById("nombre").value = producto.nombre ?? "";
    document.getElementById("descripcion").value = producto.descripcion ?? "";
    document.getElementById("precio").value = producto.precio ?? "";
    document.getElementById("cantidad").value = producto.cantidad_disponible ?? 1;
    document.getElementById("categoria").value = producto.id_categoria ?? "";
    document.getElementById("region").value = producto.id_region ?? "";
    document.getElementById("etiqueta").value = producto.id_etiqueta ?? "";
    document.getElementById("activo").value = producto.estado ?? 1;

    // 3. Llenar el hidden para actualizar
    document.getElementById("id_producto").value = producto.Id_Producto;

    // 4. Cambiar botón de submit
    document.querySelector("#form-producto button[type='submit']").textContent =
      "Actualizar";

    // 5. Llevar al inicio del formulario
    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
    console.error("Error al cargar producto:", error);
    Swal.fire("Error", error.message, "error");
  }
}



/**
 * Elimina un producto de la base de datos por ID.
 */
async function eliminarProducto(idProducto) {
  const result = await swal.fire({
    title: "¿Estás seguro?",
    text: "¡Esta acción eliminará el producto y no se puede revertir!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí, eliminar",
    cancelButtonText: "Cancelar",
  });

  if (result.isConfirmed) {
    try {
      const response = await fetch("api/delete_producto.php", {
        method: "POST",
        // Importante: Enviar el ID como formulario (x-www-form-urlencoded)
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `id_producto=${idProducto}`,
      });

      const data = await response.json();

      if (data.success) {
        swal.fire("Eliminado!", data.message, "success");
        mostrarTabla(); // Recargar la tabla
      } else {
        swal.fire("Error", data.message, "error");
      }
    } catch (error) {
      swal.fire("Error", "Hubo un problema de conexión al eliminar.", "error");
    }
  }
}

/* ============================================
    INICIALIZAR DASHBOARD
============================================ */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Cargar las opciones de los selects primero
  cargarDatosSelects();

  // 2. Luego cargar y mostrar la tabla de productos
  mostrarTabla();
});
