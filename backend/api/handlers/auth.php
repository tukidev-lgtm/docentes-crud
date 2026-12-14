<?php
declare(strict_types=1);

function manejar_registro(): never
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        metodo_no_permitido(['POST']);
    }
    $v = new Validador(cuerpo_json());
    $nombre     = $v->texto('nombre', 120);
    $correo     = $v->correo('correo');
    $contrasena = $v->contrasena('contrasena');
    $v->validar();

    if (UsuarioService::credenciales($correo) !== null) {
        throw new ApiException('Ya existe una cuenta con ese correo', 409, ['correo' => 'Ya registrado']);
    }
    $id = UsuarioService::registrar($nombre, $correo, $contrasena);
    responder([
        'id_usuario' => $id,
        'mensaje'    => 'Cuenta creada. Un administrador debe habilitarla antes de que pueda iniciar sesión.',
    ], 201);
}

function manejar_sesion(): never
{
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            responder(requerir_sesion());

        case 'POST':
            $v = new Validador(cuerpo_json());
            $correo     = $v->correo('correo');
            $contrasena = $v->texto('contrasena', 200);
            $v->validar();

            $cred = UsuarioService::credenciales($correo);

            $hash = $cred['pwd_hash'] ?? '$2y$10$usesomesillystringfore7hnbRJHxXVLeakoG8K30oukPsA.ztMG';
            $valida = password_verify($contrasena, $hash) && $cred !== null;
            if (!$valida) {
                throw new ApiException('Correo o contraseña incorrectos', 401);
            }
            if (!$cred['activo']) {
                throw new ApiException('Su cuenta todavía no fue habilitada por un administrador', 403);
            }
            if (password_needs_rehash($cred['pwd_hash'], PASSWORD_BCRYPT)) {
                UsuarioService::actualizarHash((int) $cred['id_usuario'], password_hash($contrasena, PASSWORD_BCRYPT));
            }
            session_regenerate_id(true);
            $_SESSION['id_usuario'] = (int) $cred['id_usuario'];
            responder(UsuarioService::buscarPorId((int) $cred['id_usuario']));

        case 'DELETE':
            cerrar_sesion();
            responder(['mensaje' => 'Sesión cerrada']);

        default:
            metodo_no_permitido(['GET', 'POST', 'DELETE']);
    }
}
