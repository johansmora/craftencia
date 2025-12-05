<?php
// Iniciar la sesión para poder acceder a las variables de sesión
session_start();

// 1. Destruir TODAS las variables de sesión.
$_SESSION = array();

// 2. Si se utiliza cookies de sesión, también hay que destruirla.
// Nota: Esto borrará la cookie, no la sesión en el servidor.
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params["path"], $params["domain"],
        $params["secure"], $params["httponly"]
    );
}

// 3. Finalmente, destruir la sesión.
session_destroy();

// 4. Redirigir al usuario a la página de login
header("Location: login.html");
exit;
?>