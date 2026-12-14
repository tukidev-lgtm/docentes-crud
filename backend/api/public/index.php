<?php
declare(strict_types=1);

require __DIR__ . '/../bootstrap.php';

responder([
    'nombre'   => 'docentes-crud API',
    'recursos' => ['registro', 'sesion', 'usuarios', 'roles', 'docentes', 'materias', 'grupos',
                   'motivos', 'asignaciones', 'inasistencias', 'publico'],
]);
