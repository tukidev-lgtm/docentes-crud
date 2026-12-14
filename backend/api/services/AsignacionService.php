<?php
declare(strict_types=1);

final class AsignacionService
{
    public static function listar(?int $anio): array
    {
        $sql = 'SELECT a.id_asignacion, a.id_usuario, u.nombre AS docente, u.activo AS docente_activo,
                a.id_materia, m.nombre AS materia,
                a.id_grupo, g.nombre AS grupo, g.anio_lectivo, g.turno
            FROM asignacion a
            JOIN usuario u ON u.id_usuario = a.id_usuario
            JOIN materia m ON m.id_materia = a.id_materia
            JOIN grupo   g ON g.id_grupo   = a.id_grupo';
        $params = [];
        if ($anio !== null) {
            $sql .= ' WHERE g.anio_lectivo = ?';
            $params[] = $anio;
        }
        $sql .= ' ORDER BY g.anio_lectivo DESC, g.nombre, m.nombre';
        $st = db()->prepare($sql);
        $st->execute($params);
        $filas = $st->fetchAll();
        foreach ($filas as &$f) {
            $f['docente_activo'] = (bool) $f['docente_activo'];
        }
        return $filas;
    }

    public static function crear(int $idDocente, int $idMateria, int $idGrupo): int
    {
        self::exigirDocente($idDocente);
        db()->prepare('INSERT INTO asignacion (id_usuario, id_materia, id_grupo) VALUES (?, ?, ?)')
            ->execute([$idDocente, $idMateria, $idGrupo]);
        return (int) db()->lastInsertId();
    }

    public static function actualizar(int $id, int $idDocente, int $idMateria, int $idGrupo): void
    {
        self::exigirDocente($idDocente);
        db()->prepare('UPDATE asignacion SET id_usuario = ?, id_materia = ?, id_grupo = ? WHERE id_asignacion = ?')
            ->execute([$idDocente, $idMateria, $idGrupo, $id]);
    }

    public static function eliminar(int $id): bool
    {
        $st = db()->prepare('DELETE FROM asignacion WHERE id_asignacion = ?');
        $st->execute([$id]);
        return $st->rowCount() > 0;
    }

    private static function exigirDocente(int $idUsuario): void
    {
        if (!UsuarioService::tieneRol($idUsuario, ROL_DOCENTE)) {
            throw new ApiException('El usuario elegido no tiene el rol docente', 422, ['id_usuario' => 'No es docente']);
        }
    }
}
