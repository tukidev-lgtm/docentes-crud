<?php
declare(strict_types=1);

function manejar_usuarios(): never
{
    $admin = requerir_rol([ROL_ADMIN]);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            responder(UsuarioService::listarCuentas());

        case 'PATCH':
            $id = id_de_consulta();
            $objetivo = UsuarioService::buscarPorId($id);
            if ($objetivo === null) {
                throw new ApiException('Usuario no encontrado', 404);
            }
            $datos = cuerpo_json();
            $v = new Validador($datos);
            $activo = $v->booleano('activo', false);
            $roles  = array_key_exists('roles', $datos) ? $v->listaEnteros('roles') : null;
            $v->validar();

            $idAdmin = UsuarioService::idRol(ROL_ADMIN);
            $esAdminActivo  = $objetivo['activo'] && in_array(ROL_ADMIN, $objetivo['roles'], true);
            $pierdeAdmin    = ($activo === false) || ($roles !== null && !in_array($idAdmin, $roles, true));
            if ($esAdminActivo && $pierdeAdmin && UsuarioService::contarAdminsActivos() <= 1) {
                throw new ApiException('Debe quedar al menos un administrador activo', 409);
            }

            UsuarioService::actualizarCuenta($id, $activo, $roles);
            responder(UsuarioService::buscarPorId($id));

        default:
            metodo_no_permitido(['GET', 'PATCH']);
    }
}

function manejar_roles(): never
{
    requerir_rol([ROL_ADMIN]);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            responder(UsuarioService::listarRoles());

        case 'POST':
            $v = new Validador(cuerpo_json());
            $nombre = $v->texto('nombre', 50);
            $desc   = $v->texto('descripcion', 255, false);
            $v->validar();
            $id = UsuarioService::crearRol(mb_strtolower($nombre), $desc);
            responder(['id_rol' => $id, 'nombre' => mb_strtolower($nombre), 'descripcion' => $desc], 201);

        default:
            metodo_no_permitido(['GET', 'POST']);
    }
}

function manejar_docentes(): never
{
    requerir_rol(ROLES_PERSONAL);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            responder(UsuarioService::listarDocentes(($_GET['activos'] ?? '') === '1'));

        case 'POST':
            $v = new Validador(cuerpo_json());
            $nombre = $v->texto('nombre', 120);
            $correo = $v->correo('correo', false);
            $v->validar();
            $id = UsuarioService::crearDocente($nombre, $correo);
            responder(UsuarioService::buscarPorId($id), 201);

        case 'PUT':
            $id = id_de_consulta();
            exigir_docente_sin_cuenta(exigir_docente_existente($id));
            $v = new Validador(cuerpo_json());
            $nombre = $v->texto('nombre', 120);
            $correo = $v->correo('correo', false);
            $activo = $v->booleano('activo');
            $v->validar();
            UsuarioService::actualizarDocente($id, $nombre, $correo, $activo);
            responder(UsuarioService::buscarPorId($id));

        case 'DELETE':
            $id = id_de_consulta();
            exigir_docente_sin_cuenta(exigir_docente_existente($id));
            $resultado = UsuarioService::eliminarODesactivarDocente($id);
            responder([
                'resultado' => $resultado,
                'mensaje'   => $resultado === 'eliminado'
                    ? 'Docente eliminado'
                    : 'El docente tiene asignaciones o inasistencias: se dio de baja en lugar de eliminarlo',
            ]);

        default:
            metodo_no_permitido(['GET', 'POST', 'PUT', 'DELETE']);
    }
}

function exigir_docente_existente(int $id): array
{
    $u = UsuarioService::buscarPorId($id);
    if ($u === null || !in_array(ROL_DOCENTE, $u['roles'], true)) {
        throw new ApiException('Docente no encontrado', 404);
    }
    return $u;
}

function exigir_docente_sin_cuenta(array $docente): void
{
    if ($docente['tiene_cuenta'] || array_diff($docente['roles'], [ROL_DOCENTE])) {
        throw new ApiException('Este docente tiene una cuenta del sistema; un administrador lo gestiona desde Usuarios', 409);
    }
}
