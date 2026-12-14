<?php
declare(strict_types=1);

final class ApiException extends RuntimeException
{
    public function __construct(string $mensaje, public readonly int $status = 400, public readonly ?array $detalles = null)
    {
        parent::__construct($mensaje);
    }
}

function responder(mixed $datos, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($datos, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function responder_error(string $mensaje, int $status = 400, ?array $detalles = null): never
{
    $cuerpo = ['error' => $mensaje];
    if ($detalles) {
        $cuerpo['detalles'] = $detalles;
    }
    responder($cuerpo, $status);
}

function metodo_no_permitido(array $permitidos): never
{
    header('Allow: ' . implode(', ', $permitidos));
    responder_error('Método no permitido', 405);
}

function cuerpo_json(): array
{
    $crudo = file_get_contents('php://input');
    if ($crudo === '' || $crudo === false) {
        return [];
    }
    $datos = json_decode($crudo, true);
    if (!is_array($datos)) {
        throw new ApiException('El cuerpo debe ser un objeto JSON válido', 400);
    }
    return $datos;
}

function exigir_json_en_escrituras(): void
{
    $metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (in_array($metodo, ['GET', 'HEAD', 'OPTIONS'], true)) {
        return;
    }
    $tipo = $_SERVER['CONTENT_TYPE'] ?? '';
    if (!str_starts_with(strtolower($tipo), 'application/json')) {
        responder_error('Se requiere Content-Type: application/json', 415);
    }
}
