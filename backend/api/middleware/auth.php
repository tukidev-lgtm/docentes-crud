<?php
declare(strict_types=1);

const ROL_ADMIN      = 'admin';
const ROL_SECRETARIA = 'secretaria';
const ROL_DOCENTE    = 'docente';

const ROLES_PERSONAL = [ROL_ADMIN, ROL_SECRETARIA];

function usuario_actual(): ?array
{
    static $cache = false;
    if ($cache !== false) {
        return $cache;
    }
    $id = $_SESSION['id_usuario'] ?? null;
    if (!is_int($id)) {
        return $cache = null;
    }
    $usuario = UsuarioService::buscarPorId($id);
    if ($usuario === null || !$usuario['activo']) {
        cerrar_sesion();
        return $cache = null;
    }
    return $cache = $usuario;
}

function requerir_sesion(): array
{
    $usuario = usuario_actual();
    if ($usuario === null) {
        throw new ApiException('Debe iniciar sesión', 401);
    }
    return $usuario;
}

function requerir_rol(array $roles): array
{
    $usuario = requerir_sesion();
    if (!array_intersect($roles, $usuario['roles'])) {
        throw new ApiException('No tiene permiso para esta acción', 403);
    }
    return $usuario;
}

function cerrar_sesion(): void
{
    $_SESSION = [];
    if (session_status() === PHP_SESSION_ACTIVE) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires'  => time() - 3600,
            'path'     => $p['path'],
            'secure'   => $p['secure'],
            'httponly' => $p['httponly'],
            'samesite' => $p['samesite'],
        ]);
        session_destroy();
    }
}
