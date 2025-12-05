document.addEventListener("DOMContentLoaded", async () => {
    try {
        const res = await fetch("api/get_productos_full.php");
        const productos = await res.json();

        const contenedores = document.querySelectorAll(".swiper-wrapper[data-region]");

        contenedores.forEach(wrapper => {
            const region = wrapper.dataset.region;

            const productosRegion = productos.filter(
                p => p.Nombre_region.toLowerCase() === region.toLowerCase()
            );

            if (productosRegion.length === 0) {
                wrapper.innerHTML += `
                    <div class="swiper-slide">
                        <img src="assest/img/logo_empresa.png">
                        <div class="swiper-text">
                            <h3>Sin productos</h3>
                            <p>No hay productos aún en esta región.</p>
                            <span>0</span>
                            <button disabled>No disponible</button>
                        </div>
                    </div>`;
                return;
            }

            productosRegion.forEach(p => {
                wrapper.innerHTML += `
 <div class="swiper-slide">
                        <img src="assest/img/productos/${p.imagen}" alt="${p.nombre}">
                        <div class="swiper-text">
                                    ${
                p.nombre_etiqueta
                    ? `<span class="producto-etiqueta">${p.nombre_etiqueta}</span>`
                    : ``
            }
                            <h3>${p.nombre}</h3>
                            <p>${p.descripcion}</p>
                                        <p class="categoria-producto">
                <strong>Categoría:</strong> ${p.Nombre_Categoria}
            </p>
                            <span>$${p.precio}</span>
                            <button>Comprar</button>
                        </div>
                    </div>
`;
            });
        });

        // Reinicializar los sliders
        document.querySelectorAll(".mySwiper").forEach(swiperEl => {
            new Swiper(swiperEl, {
                slidesPerView: 1,
                spaceBetween: 20,
                loop: true,
                autoplay: {
                    delay: 2500,
                    disableOnInteraction: false,
                },
                breakpoints: {
                    768: { slidesPerView: 2 },
                    1024: { slidesPerView: 4 },
                    1400: { slidesPerView: 6 },
                }
            });
        });

    } catch (error) {
        console.error("Error cargando productos:", error);
    }
});
