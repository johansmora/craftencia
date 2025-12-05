
document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#FormContact form");

    form.addEventListener("submit", function (e) {
        e.preventDefault();


        const nombre = form.querySelector("input[type='text']").value.trim();
        const telefono = form.querySelector("input[type='number']").value.trim();
        const asunto = form.querySelector("select").value;
        const mensajeTexto = form.querySelector("textarea").value.trim();


        if (!nombre || !telefono || !mensajeTexto || asunto === "Selecciona uno") {
            alert("Por favor llena todos los campos antes de enviar.");
            return;
        }

        let mensaje = 
`Hola, quisiera más información:

 *Nombre:* ${nombre}
 *Teléfono:* ${telefono}
 *Asunto:* ${asunto}

 *Mensaje:* 
${mensajeTexto}

¿Me puedes ayudar?`;

        const numero = "573182622036"; 

        // Convertir mensaje para URL
        const url = `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;


        window.open(url, "_blank");
    });
});


