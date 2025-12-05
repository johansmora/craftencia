document.addEventListener("DOMContentLoaded", () => {
  console.log("📌 DOMContentLoaded: Script de destacados iniciado");

  const contenedor = document.getElementById("destacados-container");
  console.log("📦 Contenedor encontrado:", contenedor);

  // formateador de precio (COP sin decimales)
  const formatPrice = (value) =>
    new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", minimumFractionDigits: 0 }).format(value);

  fetch("/ejerciciofinaldelbootcam/api/get_destacado.php")
    .then(res => {
      console.log("📥 Respuesta del fetch (status):", res.status);
      return res.json();
    })
    .then(rawData => {
      console.log("📦 Datos crudos recibidos desde PHP (destacados):", rawData);

      if (!Array.isArray(rawData)) {
        console.error("❌ ERROR: La API NO devolvió un array. Respuesta:", rawData);
        contenedor.innerHTML = "<p>Error en el formato de datos.</p>";
        return;
      }

      if (rawData.length === 0) {
        console.warn("⚠️ No hay productos destacados.");
        contenedor.innerHTML = "<p>No hay productos destacados.</p>";
        return;
      }

      // Normalizar la estructura para usar propiedades previsibles en el template
      const data = rawData.map(p => ({
        id: p.Id_Producto ?? p.id ?? null,
        nombre: p.nombre ?? p.Nombre ?? "",
        descripcion: p.descripcion ?? "",
        precio: (p.precio !== undefined && p.precio !== null) ? Number(p.precio) : null,
        etiqueta: p.nombre_etiqueta ?? p.etiqueta ?? "",
        categoria: p.Nombre_Categoria ?? p.categoria ?? "",
        region: p.Nombre_region ?? p.region ?? "",
        imagen: p.imagen ?? "" // ojo: verificar path en el template
      }));

      console.log("🔁 Datos normalizados:", data);

      contenedor.innerHTML = "";
      console.log("🎨 Renderizando cards de destacados…");

      data.forEach((p, index) => {
        console.log(`🧩 Producto #${index + 1}:`, p);

        // Construir etiqueta y precio con control de existencia
        const etiquetaHTML = p.etiqueta ? `<div class="label"><span>${p.etiqueta}</span></div>` : "";
        const precioHTML = p.precio !== null ? `<p class="price">${formatPrice(p.precio)}</p>` : "";

        // Asegúrate que la ruta de la imagen sea la correcta
        const imgSrc = p.imagen
          ? `/ejerciciofinaldelbootcam/assest/img/productos/${p.imagen}`
          : "/ejerciciofinaldelbootcam/assest/img/productos/placeholder.jpg";

const card = `
  <div class="card">
    <div class="top">
      <img src="${imgSrc}" alt="${p.nombre}">
    </div>

    ${etiquetaHTML}

    <div class="descr">
      <h2 class="title">${p.nombre}</h2>
      <p>${p.descripcion}</p>
    </div>

    <p class="category">${p.categoria} - ${p.region}</p>
    ${precioHTML}

    <div class="foot">
      <button data-id="${p.id}">Comprar</button>
    </div>
  </div>
`;

        contenedor.innerHTML += card;
      });

      console.log("✅ Destacados renderizados correctamente.");
    })
    .catch(err => {
      console.error("❌ Error cargando destacados:", err);
      contenedor.innerHTML = "<p>Error cargando productos destacados.</p>";
    });
});
