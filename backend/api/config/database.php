<?php
declare(strict_types=1);

function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
            env('DB_HOST', '127.0.0.1'),
            env('DB_PORT', '3306'),
            env('DB_NAME', 'docentes_crud')
        );
        $pdo = new PDO($dsn, env('DB_USER', 'docentes_app'), env('DB_PASSWORD', ''), [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
            PDO::ATTR_STRINGIFY_FETCHES  => false,
        ]);
    }
    return $pdo;
}

function traducir_error_pdo(PDOException $e): ?array
{
    $sqlState = $e->errorInfo[0] ?? $e->getCode();
    $codigo   = (int) ($e->errorInfo[1] ?? 0);
    $mensaje  = $e->errorInfo[2] ?? $e->getMessage();

    if ($sqlState === '45000') {
        return [409, $mensaje];
    }
    return match ($codigo) {
        1062    => [409, 'Ya existe un registro con esos datos'],
        1451    => [409, 'No se puede eliminar: tiene datos asociados'],
        1452    => [422, 'Alguna referencia no existe'],
        4025    => [422, 'Los datos no cumplen las reglas de la base'],
        default => null,
    };
}
