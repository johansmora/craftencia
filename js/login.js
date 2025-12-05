        // Obtener los parámetros de la URL
        const urlParams = new URLSearchParams(window.location.search);
        
        // Verificar si existe el parámetro 'error' y es igual a 'credenciales'
        if (urlParams.get('error') === 'credenciales') {
            Swal.fire({
                icon: 'error',
                title: 'Error de Autenticación',
                text: 'Usuario o contraseña incorrectos. Por favor, inténtalo de nuevo.',
                confirmButtonText: 'Entendido'
            }).then(() => {
                // Opcional: Limpiar la URL para que la alerta no aparezca si el usuario recarga
                history.replaceState(null, '', window.location.pathname);
            });
        }