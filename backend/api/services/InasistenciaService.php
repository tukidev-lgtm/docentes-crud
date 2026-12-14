<?php
declare(strict_types=1);

final class InasistenciaService
{
    public const ESTADOS = ['pendiente', 'justificada', 'injustificada'];

    public static function listar(array $filtros): array
    {
        [$where, $params] = self::filtrosFechas($filtros, 'i');
        if (!empty($filtros['id_usuario'])) {
            $where[]  = 'i.id_usuario = ?';
            $params[] = $filtros['id_usuario'];
        }
        if (!empty($filtros['estado'])) {
            $where[]  = 'i.estado = ?';
            $params[] = $filtros['estado'];
        }
        $sql = 'SELECT i.id_inasistencia, i.id_usuario, u.nombre AS docente,
                i.id_motivo, m.nombre AS motivo, m.requiere_justificativo,
                i.fecha_inicio, i.fecha_fin, i.estado, i.observacion,
                i.registrada_por, r.nombre AS registrada_por_nombre, i.creado_en
            FROM inasistencia i
            JOIN usuario u ON u.id_usuario = i.id_usuario
            JOIN motivo_inasistencia m ON m.id_motivo = i.id_motivo
            JOIN usuario r ON r.id_usuario = i.registrada_por';
        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY i.fecha_inicio DESC, u.nombre';
        $st = db()->prepare($sql);
        $st->execute($params);
        $filas = $st->fetchAll();
        foreach ($filas as &$f) {
            $f['requiere_justificativo'] = (bool) $f['requiere_justificativo'];
        }
        return $filas;
    }

    public static function crear(array $d, int $registradaPor): int
    {
        self::exigirDocente($d['id_usuario']);
        db()->prepare('INSERT INTO inasistencia
                (id_usuario, id_motivo, fecha_inicio, fecha_fin, estado, observacion, registrada_por)
                VALUES (?, ?, ?, ?, ?, ?, ?)')
            ->execute([$d['id_usuario'], $d['id_motivo'], $d['fecha_inicio'], $d['fecha_fin'],
                $d['estado'], $d['observacion'], $registradaPor]);
        return (int) db()->lastInsertId();
    }

    public static function actualizar(int $id, array $d): void
    {
        self::exigirDocente($d['id_usuario']);
        db()->prepare('UPDATE inasistencia SET id_usuario = ?, id_motivo = ?, fecha_inicio = ?, fecha_fin = ?,
                estado = ?, observacion = ? WHERE id_inasistencia = ?')
            ->execute([$d['id_usuario'], $d['id_motivo'], $d['fecha_inicio'], $d['fecha_fin'],
                $d['estado'], $d['observacion'], $id]);
    }

    public static function eliminar(int $id): bool
    {
        $st = db()->prepare('DELETE FROM inasistencia WHERE id_inasistencia = ?');
        $st->execute([$id]);
        return $st->rowCount() > 0;
    }

    public static function existe(int $id): bool
    {
        $st = db()->prepare('SELECT 1 FROM inasistencia WHERE id_inasistencia = ?');
        $st->execute([$id]);
        return (bool) $st->fetchColumn();
    }

    public static function listarPublicas(array $filtros): array
    {
        [$where, $params] = self::filtrosFechas($filtros, 'v');
        $sql = 'SELECT v.id_inasistencia, v.docente, v.fecha_inicio, v.fecha_fin, v.grupo, v.turno, v.materia
            FROM inasistencias_publicas v';
        if ($where) {
            $sql .= ' WHERE ' . implode(' AND ', $where);
        }
        $sql .= ' ORDER BY v.fecha_inicio, v.docente, v.grupo, v.materia LIMIT 1000';
        $st = db()->prepare($sql);
        $st->execute($params);
        return $st->fetchAll();
    }

    private static function filtrosFechas(array $filtros, string $alias): array
    {
        $where = [];
        $params = [];
        if (!empty($filtros['desde'])) {
            $where[]  = "$alias.fecha_fin >= ?";
            $params[] = $filtros['desde'];
        }
        if (!empty($filtros['hasta'])) {
            $where[]  = "$alias.fecha_inicio <= ?";
            $params[] = $filtros['hasta'];
        }
        return [$where, $params];
    }

    private static function exigirDocente(int $idUsuario): void
    {
        if (!UsuarioService::tieneRol($idUsuario, ROL_DOCENTE)) {
            throw new ApiException('El usuario elegido no tiene el rol docente', 422, ['id_usuario' => 'No es docente']);
        }
    }
}
