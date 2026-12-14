<?php
declare(strict_types=1);

function manejar_inasistencias(): never
{
    $usuario = requerir_rol(ROLES_PERSONAL);

    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            $v = new Validador($_GET);
            $filtros = [
                'desde'      => $v->fecha('desde', false),
                'hasta'      => $v->fecha('hasta', false),
                'id_usuario' => $v->entero('id_usuario', false),
                'estado'     => $v->opcion('estado', InasistenciaService::ESTADOS, false),
            ];
            $v->validar();
            responder(InasistenciaService::listar($filtros));

        case 'POST':
        case 'PUT':
            $datos = leer_inasistencia(cuerpo_json());
            if ($_SERVER['REQUEST_METHOD'] === 'POST') {
                $id = InasistenciaService::crear($datos, $usuario['id_usuario']);
                responder(['id_inasistencia' => $id], 201);
            }
            $id = id_de_consulta();
            if (!InasistenciaService::existe($id)) {
                throw new ApiException('Inasistencia no encontrada', 404);
            }
            InasistenciaService::actualizar($id, $datos);
            responder(['id_inasistencia' => $id]);

        case 'DELETE':
            if (!InasistenciaService::eliminar(id_de_consulta())) {
                throw new ApiException('Inasistencia no encontrada', 404);
            }
            responder(['mensaje' => 'Inasistencia eliminada']);

        default:
            metodo_no_permitido(['GET', 'POST', 'PUT', 'DELETE']);
    }
}

function leer_inasistencia(array $cuerpo): array
{
    $v = new Validador($cuerpo);
    $d = [
        'id_usuario'   => $v->entero('id_usuario'),
        'id_motivo'    => $v->entero('id_motivo'),
        'fecha_inicio' => $v->fecha('fecha_inicio'),
        'fecha_fin'    => $v->fecha('fecha_fin'),
        'estado'       => $v->opcion('estado', InasistenciaService::ESTADOS, false) ?? 'pendiente',
        'observacion'  => $v->texto('observacion', 500, false),
    ];
    if ($d['fecha_inicio'] && $d['fecha_fin'] && $d['fecha_fin'] < $d['fecha_inicio']) {
        $v->error('fecha_fin', 'No puede ser anterior a la fecha de inicio');
    }
    $v->validar();
    return $d;
}

function manejar_publico(): never
{
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        metodo_no_permitido(['GET']);
    }
    $v = new Validador($_GET);
    $desde = $v->fecha('desde', false) ?? date('Y-m-d');
    $hasta = $v->fecha('hasta', false);
    $v->validar();
    responder(InasistenciaService::listarPublicas(['desde' => $desde, 'hasta' => $hasta]));
}
