<?php
declare(strict_types=1);

function manejar_materias(): never
{
    requerir_rol(ROLES_PERSONAL);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            responder(CatalogoService::listarMaterias());

        case 'POST':
        case 'PUT':
            $v = new Validador(cuerpo_json());
            $nombre = $v->texto('nombre', 100);
            $v->validar();
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                responder(['id_materia' => CatalogoService::crearMateria($nombre), 'nombre' => $nombre], 201);
            }
            $id = id_de_consulta();
            if (!CatalogoService::actualizarMateria($id, $nombre)) {
                throw new ApiException('Materia no encontrada', 404);
            }
            responder(['id_materia' => $id, 'nombre' => $nombre]);

        case 'DELETE':
            if (!CatalogoService::eliminarMateria(id_de_consulta())) {
                throw new ApiException('Materia no encontrada', 404);
            }
            responder(['mensaje' => 'Materia eliminada']);

        default:
            metodo_no_permitido(['GET', 'POST', 'PUT', 'DELETE']);
    }
}

function manejar_grupos(): never
{
    requerir_rol(ROLES_PERSONAL);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $anio = filter_var($_GET['anio'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1901, 'max_range' => 2155]]);
            responder(CatalogoService::listarGrupos($anio === false || $anio === null ? null : $anio));

        case 'POST':
        case 'PUT':
            $v = new Validador(cuerpo_json());
            $nombre = $v->texto('nombre', 20);
            $anio   = $v->entero('anio_lectivo', true, 1901, 2155);
            $turno  = $v->opcion('turno', CatalogoService::TURNOS);
            $v->validar();
            $grupo = ['nombre' => $nombre, 'anio_lectivo' => $anio, 'turno' => $turno];
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                responder(['id_grupo' => CatalogoService::crearGrupo($nombre, $anio, $turno)] + $grupo, 201);
            }
            $id = id_de_consulta();
            if (!CatalogoService::actualizarGrupo($id, $nombre, $anio, $turno)) {
                throw new ApiException('Grupo no encontrado', 404);
            }
            responder(['id_grupo' => $id] + $grupo);

        case 'DELETE':
            if (!CatalogoService::eliminarGrupo(id_de_consulta())) {
                throw new ApiException('Grupo no encontrado', 404);
            }
            responder(['mensaje' => 'Grupo eliminado']);

        default:
            metodo_no_permitido(['GET', 'POST', 'PUT', 'DELETE']);
    }
}

function manejar_motivos(): never
{
    requerir_rol(ROLES_PERSONAL);
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        metodo_no_permitido(['GET']);
    }
    responder(CatalogoService::listarMotivos());
}

function manejar_asignaciones(): never
{
    requerir_rol(ROLES_PERSONAL);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $anio = filter_var($_GET['anio'] ?? null, FILTER_VALIDATE_INT);
            responder(AsignacionService::listar($anio === false || $anio === null ? null : $anio));

        case 'POST':
        case 'PUT':
            $v = new Validador(cuerpo_json());
            $docente = $v->entero('id_usuario');
            $materia = $v->entero('id_materia');
            $grupo   = $v->entero('id_grupo');
            $v->validar();
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                $id = AsignacionService::crear($docente, $materia, $grupo);
                responder(['id_asignacion' => $id], 201);
            }
            $id = id_de_consulta();
            AsignacionService::actualizar($id, $docente, $materia, $grupo);
            responder(['id_asignacion' => $id]);

        case 'DELETE':
            if (!AsignacionService::eliminar(id_de_consulta())) {
                throw new ApiException('Asignación no encontrada', 404);
            }
            responder(['mensaje' => 'Asignación eliminada']);

        default:
            metodo_no_permitido(['GET', 'POST', 'PUT', 'DELETE']);
    }
}
