<?php
declare(strict_types=1);

require_once __DIR__ . '/config/env.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/session.php';
require_once __DIR__ . '/utils/response.php';
require_once __DIR__ . '/utils/validation.php';
require_once __DIR__ . '/middleware/auth.php';
foreach (glob(__DIR__ . '/services/*.php') as $archivo) {
    require_once $archivo;
}
foreach (glob(__DIR__ . '/handlers/*.php') as $archivo) {
    require_once $archivo;
}

cargar_env(__DIR__ . '/.env');

set_exception_handler(function (Throwable $e): void {
    if ($e instanceof ApiException) {
        responder_error($e->getMessage(), $e->status, $e->detalles);
    }
    if ($e instanceof PDOException) {
        $error = traducir_error_pdo($e);
        if ($error !== null) {
            responder_error($error[1], $error[0]);
        }
    }
    error_log('[docentes-crud] ' . $e);
    responder_error('Error interno del servidor', 500);
});

header('X-Content-Type-Options: nosniff');
iniciar_sesion();
exigir_json_en_escrituras();
