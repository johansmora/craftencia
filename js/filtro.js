function normalizarTexto(texto) {
  return texto
    ?.toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // quita tildes
    .toLowerCase()
    .trim();
}
function cargarRegiones() {
  fetch("api/dashboard_data.php")
    .then((res) => res.json())
    .then((data) => {
      const regiones = data.regiones || [];
      const contenedor = document.querySelector(".etiquetas");
      contenedor.innerHTML = "";

      regiones.forEach((region) => {
        const nombre = region.Nombre_region;

        const tag = document.createElement("a");
        tag.href = "#";
        tag.textContent = nombre;
        tag.classList.add(`${nombre.toLowerCase()}-tag`);

        tag.addEventListener("click", function (e) {
          e.preventDefault();
          this.classList.toggle("activo-filtro");
          aplicarFiltros();
        });

        contenedor.appendChild(tag);
      });
    })
    .catch((err) => console.error("Error cargando regiones:", err));
}

function cargarCategorias() {
  fetch("api/dashboard_data.php")
    .then((res) => res.json())
    .then((data) => {
      const categorias = data.categorias || [];
      const contenedor = document.querySelector(".Categoria");
      contenedor.innerHTML = "<h4>Categoria</h4>";

      categorias.forEach((cat) => {
        const nombre = cat.Nombre_Categoria;

        const div = document.createElement("div");
        div.classList.add("filter-option");

        div.innerHTML = `
                    <input type="checkbox" name="${nombre}" id="${nombre}">
                    <label for="${nombre}">${nombre}</label>
                `;

        contenedor.appendChild(div);
      });
    })
    .catch((err) => console.error("Error cargando categorías:", err));
}

function cargarEtiquetas() {
  fetch("api/dashboard_data.php")
    .then((res) => res.json())
    .then((data) => {
      const etiquetas = data.etiquetas || [];
      const contenedor = document.querySelector(".colmate");
      contenedor.innerHTML = "<h4>Etiqueta del producto</h4>";

      etiquetas.forEach((et) => {
        const nombre = et.nombre_etiqueta;

        const div = document.createElement("div");
        div.classList.add("filter-option");

        div.innerHTML = `
                    <input type="checkbox" name="${nombre}" id="${nombre}">
                    <label for="${nombre}">${nombre}</label>
                `;

        contenedor.appendChild(div);
      });
    })
    .catch((err) => console.error("Error cargando etiquetas:", err));
}

// =======================================================
// 1. VARIABLES GLOBALES Y DATOS QUEMADOS
// =======================================================

let todosLosProductos = [];
let productosFiltradosGlobal = []; // Almacenará los productos después de aplicar filtros
const PRODUCTOS_POR_PAGINA = 9;
let paginaActual = 1;

// Referencias a elementos del DOM (Catálogo y Filtros)
const productosContainer = document.getElementById("productos-container");
const paginacionContainer = document.getElementById("pagination");
const sidebarFiltros = document.querySelector(".sidebar-filtros");
const precioRange = document.getElementById("precio");
const valorPrecio = document.getElementById("valor-precio");

// ------------------------------------------------------------------------------------------------
// NUEVAS VARIABLES GLOBALES PARA LA CESTA (Mini-Carrito)
// ------------------------------------------------------------------------------------------------
let productosEnCesta = []; // Array para simular las compras

// Referencias del DOM para la Cesta Rápida
const cestaRapida = document.getElementById("cesta-rapida");
const btnAbrirCesta = document.getElementById("abrir-cesta");
const btnCerrarCesta = document.getElementById("cerrar-cesta");
const cestaContador = document.getElementById("cesta-contador");
const cestaItemsContainer = document.getElementById("cesta-items-container");
const cestaTotalElement = document.getElementById("cesta-total");

// 📌 NUEVA REFERENCIA: Para la capa de fondo que cierra el filtro
const backdropFiltros = document.getElementById("backdrop-filtros");

// =======================================================
// 2. FUNCIONES DE UTILERÍA Y RENDERIZADO (CATÁLOGO)
// =======================================================

const formatPrice = (value) => {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    minimumFractionDigits: 0,
  }).format(value);
};
const cerrarFiltros = () => {
  // Si la barra está activa, simula un clic en el botón de toggle
  if (sidebarFiltros.classList.contains("activo")) {
    document.getElementById("btn-toggle-filtros").click();
  }
};
const crearTarjetaProducto = (producto) => {


  const card = document.createElement("article");
  card.classList.add("product-card");

  const precioFormateado = formatPrice(producto.precio);
  // Asegúrate de que 'producto.region' exista y sea un string
  const regionColorVar = `--${
    producto.region ? producto.region.toLowerCase() : "default"
  }`;

  const etiquetaTag = producto.etiqueta
    ? `<span class="status-tag ${producto.etiqueta
        .toLowerCase()
        .replace(/ /g, "-")}">${producto.etiqueta}</span>`
    : "";

  // 💡 Aquí puedes ver si producto.imagen tiene una URL válida


  card.innerHTML = `
        <div class="product-header">
            <span class="region-badge" style="background-color: var(${regionColorVar}, var(--default-region));">
                ${producto.region}
            </span>

            ${etiquetaTag}

            <img src="${producto.imagen}" alt="${producto.nombre}">
        </div>

        <div class="product-info">
            <p class="category-info">${producto.categoria}</p>
            <h4>${producto.nombre}</h4>
            <p class="price">${precioFormateado}</p>
            <button class="btn-ver-producto" data-id="${producto.id}">Comprar</button>
        </div>
    `;

  return card;
};

/** 🔢 Genera y dibuja los botones de paginación. */
const renderizarBotonesPaginacion = (totalProductos) => {
  if (!paginacionContainer) return;

  paginacionContainer.innerHTML = "";
  const totalPaginas = Math.ceil(totalProductos / PRODUCTOS_POR_PAGINA);

  if (totalPaginas <= 1) return;

  // --- 1. Botón Anterior (Prev) ---
  const btnPrev = document.createElement("button");
  btnPrev.textContent = "Anterior";
  btnPrev.classList.add("btn-nav", "btn-prev");
  btnPrev.disabled = paginaActual === 1;
  btnPrev.addEventListener("click", () => {
    if (paginaActual > 1) {
      paginaActual--;
      renderizarProductos(productosFiltradosGlobal);
      window.scrollTo({
        top: productosContainer.offsetTop - 150,
        behavior: "smooth",
      });
    }
  });
  paginacionContainer.appendChild(btnPrev);

  // --- 2. Botones Numéricos ---
  for (let i = 1; i <= totalPaginas; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    btn.dataset.pagina = i;

    if (i === paginaActual) {
      btn.classList.add("activo");
    }

    btn.addEventListener("click", function () {
      paginaActual = parseInt(this.dataset.pagina);
      renderizarProductos(productosFiltradosGlobal);
      window.scrollTo({
        top: productosContainer.offsetTop - 150,
        behavior: "smooth",
      });
    });

    paginacionContainer.appendChild(btn);
  }

  // --- 3. Botón Siguiente (Next) ---
  const btnNext = document.createElement("button");
  btnNext.textContent = "Siguiente";
  btnNext.classList.add("btn-nav", "btn-next");
  btnNext.disabled = paginaActual === totalPaginas;
  btnNext.addEventListener("click", () => {
    if (paginaActual < totalPaginas) {
      paginaActual++;
      renderizarProductos(productosFiltradosGlobal);
      window.scrollTo({
        top: productosContainer.offsetTop - 150,
        behavior: "smooth",
      });
    }
  });
  paginacionContainer.appendChild(btnNext);
};

/** 🖼️ Renderiza el array de productos en el contenedor, aplicando paginación. */
const renderizarProductos = (productos) => {
  // 🚨 1. INICIO: Confirma cuántos productos se recibieron


  productosContainer.innerHTML = "";
  productosFiltradosGlobal = productos;

  if (productos.length === 0) {
    // 🚨 2. CASO VACÍO: Se activa si no hay productos


    productosContainer.innerHTML =
      '<p class="no-results">No se encontraron productos con estos filtros.</p>';
    renderizarBotonesPaginacion(0);
    return;
  }

  const inicio = (paginaActual - 1) * PRODUCTOS_POR_PAGINA;
  const fin = inicio + PRODUCTOS_POR_PAGINA;

  // 🚨 3. PAGINACIÓN: Muestra el rango que se va a renderizar
  console.log(
    `RENDERIZAR: Página actual: ${paginaActual}, Rango (inicio/fin): ${inicio} / ${fin}`
  );

  const productosDeLaPagina = productos.slice(inicio, fin);

  // 🚨 4. PRODUCTOS A MOSTRAR: Confirma cuántos productos irán a la tarjeta
  console.log(
    "RENDERIZAR: Productos a dibujar en esta página:",
    productosDeLaPagina.length
  );

  productosDeLaPagina.forEach((producto) => {
    // La función crearTarjetaProducto (donde ya pusiste el log) se llama aquí
    productosContainer.appendChild(crearTarjetaProducto(producto));
  });

  // 🚨 5. FIN: Confirma la creación de la paginación
  console.log("RENDERIZAR: Paginación generada.");

  renderizarBotonesPaginacion(productos.length);
};
// =======================================================
// 5. INICIALIZACIÓN (DOMContentLoaded) - VERSIÓN ÚNICA Y CORREGIDA
// =======================================================
function normalizarProductos(data) {
  return data.map((p) => ({
    id: parseInt(p.Id_Producto),
    nombre: p.nombre,
    descripcion: p.descripcion,
    precio: parseInt(p.precio),

    etiqueta: p.nombre_etiqueta || null, // ✔ SU PROPIA PROPIEDAD

    categoria: p.Nombre_Categoria,
    region: p.Nombre_region,

    // ⚠️ CORRECCIÓN CRÍTICA: La propiedad 'imagen' era necesaria para la Card
    imagen: p.imagen
      ? "/ejerciciofinaldelbootcam/assest/img/productos/" + p.imagen
      : "/ejerciciofinaldelbootcam/assest/img/productos/placeholder.jpg", // Usar un placeholder válido
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  // =======================================================
  // 1. CARGA DE FILTROS ASÍNCRONOS
  // (Estos cargan los elementos del DOM, pero no afectan la lista de productos)

  // =======================================================
  cargarRegiones();
  cargarCategorias();
  cargarEtiquetas();

  // =======================================================
  // 2. CARGA DE PRODUCTOS PRINCIPAL
  // (Esta es la operación ASÍNCRONA crítica)
  // =======================================================
  fetch("/ejerciciofinaldelbootcam/api/get_productos_full.php")
    .then((res) => {
      if (!res.ok) {
        // Manejo de errores de HTTP, por ejemplo, 404 o 500
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then((data) => {

      // Normaliza los datos (convierte strings a números, añade paths de imagen)
      todosLosProductos = normalizarProductos(data);

      if (todosLosProductos.length === 0) {
        productosContainer.innerHTML =
          '<p class="no-results">No hay productos disponibles.</p>';
        return; // Salir de la función si no hay productos
      }

      // 3. LÓGICA DE INICIALIZACIÓN DEL CATÁLOGO

      // 1. Obtener precios válidos y no NaN
      const precios = todosLosProductos
        .map((p) => p.precio)
        .filter((p) => !isNaN(p));

      // 2. Calcular el precio máximo de forma segura
      // Si hay precios, usa el máximo. Si no, usa 0 o un valor muy alto por defecto (ej: 1,000,000)
      const maxPrice = precios.length > 0 ? Math.max(...precios) : 1000000;

      // 3. Establecer el rango de precio
      precioRange.max = maxPrice;
      precioRange.value = maxPrice; // Inicializar en el valor MÁXIMO
      valorPrecio.textContent = formatPrice(maxPrice);

      // 4. Mostrar productos iniciales
      // Esto llama a renderizarProductos, mostrando el catálogo completo al inicio
      aplicarFiltros();
    })
    .catch((err) => {
      console.error("Error al cargar productos o en la API:", err);
      productosContainer.innerHTML = `<p class="no-results error-load">Error al cargar el catálogo. Por favor, inténtelo de nuevo más tarde.</p>`;
    });

  // =======================================================
  // 4. ASIGNACIÓN DE EVENTOS (SIEMPRE FUERA DEL FETCH)
  // Estos eventos garantizan que la interfaz de usuario es reactiva
  // =======================================================

  // --- 4.1. Lógica de Animación (Intersection Observer) ---
  const elements = document.querySelectorAll("[data-anim]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("mostrar");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  elements.forEach((el) => observer.observe(el));

  // Checkboxes (Categoría y Etiquetas)
  sidebarFiltros?.addEventListener("change", (e) => {
    if (e.target.matches('input[type="checkbox"]')) {
      aplicarFiltros();
    }
  });

  // Búsqueda
  document.getElementById("buscar")?.addEventListener("input", aplicarFiltros);

  // Rango de Precio - Actualizar texto al mover
  precioRange?.addEventListener("input", () => {
    // Asegurarse de que precioRange existe antes de usarlo
    if (precioRange) {
      valorPrecio.textContent = formatPrice(parseInt(precioRange.value));
    }
  });

  // Rango de Precio - Aplicar filtro al soltar
  precioRange?.addEventListener("change", aplicarFiltros);

  // --- 4.3. Evento del Botón Toggle de Filtros (Móvil) ---
  const btnToggleFiltros = document.getElementById("btn-toggle-filtros");

  if (btnToggleFiltros && sidebarFiltros) {
    btnToggleFiltros.addEventListener("click", () => {
      sidebarFiltros.classList.toggle("activo");
      const isActivo = sidebarFiltros.classList.contains("activo");

      // Lógica de cambio de texto/icono (Usando un operador ternario para simplificar)
      btnToggleFiltros.innerHTML = isActivo
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-x">
                       <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                   </svg> Ocultar Filtros`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-filter">
                       <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                   </svg> Mostrar Filtros`;
    });
  }

  // --- 4.4. Eventos de la Cesta Rápida ---
  btnAbrirCesta?.addEventListener("click", toggleCestaRapida);
  btnCerrarCesta?.addEventListener("click", toggleCestaRapida);
  backdropFiltros?.addEventListener("click", cerrarFiltros);

  // Event delegation para controles de la cesta
  cestaItemsContainer?.addEventListener("click", (e) => {
    if (
      e.target.matches(".btn-cantidad-mas") ||
      e.target.matches(".btn-cantidad-menos")
    ) {
      const productoId = e.target.dataset.id;
      const delta = parseInt(e.target.dataset.delta);
      actualizarCantidad(productoId, delta);
    }

    if (e.target.matches(".btn-cesta-eliminar")) {
      const productoId = e.target.dataset.id;
      eliminarProducto(productoId);
    }
  });

  // Event Delegation para botones "Comprar"
  productosContainer?.addEventListener("click", (e) => {
    if (e.target.matches(".btn-ver-producto")) {
      const productoId = parseInt(e.target.dataset.id);
      agregarProductoACesta(productoId);
    }
  });

  // Inicializar el renderizado de la cesta
  renderizarCesta();
});
// =======================================================
// 3. LÓGICA DE FILTRADO
// =======================================================

const aplicarFiltros = () => {
    console.log("🔥 APLICANDO FILTROS...");

    if (!sidebarFiltros) return;

    // ======================================================
    // 1. RECOLECCIÓN DE TODOS LOS FILTROS
    // ======================================================
    const regionesActivas = Array.from(
        sidebarFiltros.querySelectorAll(".etiquetas a.activo-filtro")
    ).map(el => el.textContent.trim());

    const categoriasActivas = Array.from(
        sidebarFiltros.querySelectorAll(".Categoria input:checked")
    ).map(el => el.name);

    const etiquetasActivas = Array.from(
        sidebarFiltros.querySelectorAll(".colmate input:checked")
    ).map(el => el.name);

    // --- FIX — Evitar que precioMaximo sea 0 ---
    let precioMaximo = precioRange ? parseInt(precioRange.value) : Infinity;
    if (!precioMaximo || precioMaximo === 0) precioMaximo = Infinity;

    const terminoBusqueda =
        document.getElementById("buscar")?.value.toLowerCase().trim() || "";

    const noHayFiltros =
        regionesActivas.length === 0 &&
        categoriasActivas.length === 0 &&
        terminoBusqueda.length === 0 &&
        etiquetasActivas.length === 0;
    console.log("📌 Filtros recogidos:");
    console.log("  Regiones activas:", regionesActivas);
    console.log("  Categorías activas:", categoriasActivas);
    console.log("  Precio Máximo:", precioMaximo);
    console.log("  Etiquetas activas::", etiquetasActivas);
    console.log("  Búsqueda:", terminoBusqueda || "(vacía)");
    console.log("  ¿Sin filtros?:", noHayFiltros);

    // ======================================================
    // 2. APLICACIÓN DE FILTROS
    // ======================================================
    const productosFiltrados = todosLosProductos.filter(producto => {
        // -- PRECIO --
        if (producto.precio > precioMaximo) return false;

        if (!noHayFiltros) {
            // -- REGIÓN --
            if (
                regionesActivas.length > 0 &&
                !regionesActivas.map(normalizarTexto)
                    .includes(normalizarTexto(producto.region))
            ) return false;

            // -- CATEGORÍA --
            if (
                categoriasActivas.length > 0 &&
                !categoriasActivas.map(normalizarTexto)
                    .includes(normalizarTexto(producto.categoria))
            ) return false;

            if (etiquetasActivas.length > 0) {
            const etiquetaProducto = normalizarTexto(producto.etiqueta);
            const estadosNormalizados = etiquetasActivas.map(normalizarTexto);

            // Si el producto NO tiene etiqueta (etiquetaProducto es falsy) O si la etiqueta del producto NO está en las seleccionadas.
            if (!estadosNormalizados.includes(etiquetaProducto)) {
                
                // Excepción: Si el filtro activo es "Sin Etiqueta" (si lo tienes implementado)
                const filtroSinEtiquetaActivo = estadosNormalizados.includes(normalizarTexto("Sin Etiqueta"));

                // Si no tiene etiqueta Y el filtro "Sin Etiqueta" no está marcado, o si tiene etiqueta y no es la seleccionada, lo descartamos.
                if (!etiquetaProducto && !filtroSinEtiquetaActivo) {
                    return false;
                }
                
                // Si tiene etiqueta, pero no está seleccionada, lo descartamos.
                if (etiquetaProducto && !estadosNormalizados.includes(etiquetaProducto)) {
                    return false;
                }
            }
        }

            // -- BÚSQUEDA --
            if (terminoBusqueda.length > 0) {
                const texto = `
                    ${producto.nombre}
                    ${producto.region}
                    ${producto.categoria}
                    ${producto.etiqueta || ""}
                `.toLowerCase();

                if (!normalizarTexto(texto).includes(normalizarTexto(terminoBusqueda)))
                    return false;
            }
        }

        return true;
    });



    paginaActual = 1;
    renderizarProductos(productosFiltrados);
};



// =======================================================
// 4. LÓGICA DE LA CESTA (Mini-Carrito)
// =======================================================

/** Abre o cierra el modal de la Cesta Rápida */
const toggleCestaRapida = () => {
  cestaRapida.classList.toggle("abierto");
  const isAbierto = cestaRapida.classList.contains("abierto");
  btnAbrirCesta.setAttribute("aria-expanded", isAbierto);
};

/** Renderiza el contenido de los productos en el modal de la cesta */
const renderizarCesta = () => {
  cestaItemsContainer.innerHTML = "";

  if (productosEnCesta.length === 0) {
    cestaItemsContainer.innerHTML =
      '<p class="cesta-vacia">Tu cesta está vacía.</p>';
    cestaTotalElement.textContent = formatPrice(0);
    cestaContador.textContent = 0;
    return;
  }

  let subtotalGeneral = 0;
  let totalItemsContados = 0;

  productosEnCesta.forEach((item) => {
    const precioTotalItem = item.precio * item.cantidad;
    subtotalGeneral += precioTotalItem;
    totalItemsContados += item.cantidad;

    const itemHTML = document.createElement("div");
    itemHTML.classList.add("cesta-item");
    itemHTML.dataset.id = item.id;

    itemHTML.innerHTML = `
            <div class="item-header-cesta">
                <p class="item-nombre">${item.nombre}</p>
                <button class="btn-cesta-eliminar" data-id="${
                  item.id
                }">×</button>
            </div>

            <div class="item-control">
                <p class="item-precio-unitario">${formatPrice(
                  item.precio
                )} c/u</p>

                <div class="cantidad-selector">
                    <button class="btn-cantidad-menos" data-id="${
                      item.id
                    }" data-delta="-1">-</button>
                    <span class="cantidad-valor">${item.cantidad}</span>
                    <button class="btn-cantidad-mas" data-id="${
                      item.id
                    }" data-delta="1">+</button>
                </div>
            </div>

            <p class="item-subtotal">Subtotal: ${formatPrice(
              precioTotalItem
            )}</p>
        `;
    cestaItemsContainer.appendChild(itemHTML);
  });

  cestaContador.textContent = totalItemsContados;
  cestaTotalElement.textContent = formatPrice(subtotalGeneral);
};

/** 🛒 Función para agregar un producto a la cesta simulada */
const agregarProductoACesta = (productoId) => {
  const id = parseInt(productoId);

  // 1. Verificar si el producto ya existe en la cesta
  const itemExistente = productosEnCesta.find((item) => item.id === id);

  if (itemExistente) {
    // 2. Si existe, solo incrementamos la cantidad
    itemExistente.cantidad++;
  } else {
    // 3. Si no existe, buscamos el producto original y lo agregamos con cantidad: 1
    const producto = todosLosProductos.find((p) => p.id === id);

    if (producto) {
      productosEnCesta.push({ ...producto, cantidad: 1 });
    }
  }

  renderizarCesta();
  toggleCestaRapida(); // Abre la cesta automáticamente
};

/** 🔄 Actualiza la cantidad de un producto en la cesta y vuelve a renderizar. */
const actualizarCantidad = (productoId, delta) => {
  const id = parseInt(productoId);

  const itemIndex = productosEnCesta.findIndex((item) => item.id === id);

  if (itemIndex > -1) {
    const item = productosEnCesta[itemIndex];
    const nuevaCantidad = item.cantidad + delta;

    if (nuevaCantidad > 0) {
      productosEnCesta[itemIndex].cantidad = nuevaCantidad;
    } else {
      productosEnCesta.splice(itemIndex, 1);
    }

    renderizarCesta();
  }
};

/** ❌ Función para eliminar un producto por completo (usada por el botón de eliminar) */
const eliminarProducto = (productoId) => {
  const id = parseInt(productoId);
  productosEnCesta = productosEnCesta.filter((item) => item.id !== id);
  renderizarCesta();
};

// =======================================================
// 6. BOTÓN "Ir a Pagar" → Enviar productos por WhatsApp
// =======================================================
document.getElementById("btn-whatsapp-pago")?.addEventListener("click", (e) => {
    e.preventDefault();

    if (productosEnCesta.length === 0) {
        alert("Tu cesta está vacía.");
        return;
    }

    const numero = "573182622036"; 

    let mensaje = "Hola, buenas tardes. Me gustaría comprar estos productos:%0A%0A";

    productosEnCesta.forEach(item => {
      const imagenURL = encodeURIComponent(item.imagen); 
        mensaje += `• ${item.nombre} (${item.cantidad} x ${formatPrice(item.precio)}) = ${formatPrice(item.precio * item.cantidad)}%0A`;
        mensaje += `Imagen: ${imagenURL}%0A%0A`;  
    });

    const total = productosEnCesta.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

    mensaje += `%0ATotal a pagar: ${formatPrice(total)}%0A`;
    mensaje += "%0A¿Me puedes ayudar con la compra?";

    const url = `https://wa.me/${numero}?text=${mensaje}`;

    window.open(url, "_blank");
});
