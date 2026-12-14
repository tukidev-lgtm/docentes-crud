<?php

$ruta = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$ruta = preg_replace('#^/api(?=/|$)#', '', $ruta);
$ruta = trim($ruta, '/');

if ($ruta === '') {
    require __DIR__ . '/public/index.php';
    return true;
}
if (preg_match('#^[a-z_]+$#', $ruta) && is_file(__DIR__ . "/public/$ruta/index.php")) {
    require __DIR__ . "/public/$ruta/index.php";
    return true;
}
http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
echo '{"error":"Recurso no encontrado"}';
return true;
