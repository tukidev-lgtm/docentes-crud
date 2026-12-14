<?php
declare(strict_types=1);

final class CatalogoService
{
    public const TURNOS = ['matutino', 'intermedio', 'vespertino', 'nocturno'];

    public static function listarMaterias(): array
    {
        return db()->query('SELECT id_materia, nombre FROM materia ORDER BY nombre')->fetchAll();
    }

    public static function crearMateria(string $nombre): int
    {
        db()->prepare('INSERT INTO materia (nombre) VALUES (?)')->execute([$nombre]);
        return (int) db()->lastInsertId();
    }

    public static function actualizarMateria(int $id, string $nombre): bool
    {
        $st = db()->prepare('UPDATE materia SET nombre = ? WHERE id_materia = ?');
        $st->execute([$nombre, $id]);
        return self::existe('materia', 'id_materia', $id);
    }

    public static function eliminarMateria(int $id): bool
    {
        $st = db()->prepare('DELETE FROM materia WHERE id_materia = ?');
        $st->execute([$id]);
        return $st->rowCount() > 0;
    }

    public static function listarGrupos(?int $anio): array
    {
        if ($anio === null) {
            return db()->query('SELECT id_grupo, nombre, anio_lectivo, turno FROM grupo
                ORDER BY anio_lectivo DESC, nombre')->fetchAll();
        }
        $st = db()->prepare('SELECT id_grupo, nombre, anio_lectivo, turno FROM grupo
            WHERE anio_lectivo = ? ORDER BY nombre');
        $st->execute([$anio]);
        return $st->fetchAll();
    }

    public static function crearGrupo(string $nombre, int $anio, string $turno): int
    {
        db()->prepare('INSERT INTO grupo (nombre, anio_lectivo, turno) VALUES (?, ?, ?)')->execute([$nombre, $anio, $turno]);
        return (int) db()->lastInsertId();
    }

    public static function actualizarGrupo(int $id, string $nombre, int $anio, string $turno): bool
    {
        db()->prepare('UPDATE grupo SET nombre = ?, anio_lectivo = ?, turno = ? WHERE id_grupo = ?')
            ->execute([$nombre, $anio, $turno, $id]);
        return self::existe('grupo', 'id_grupo', $id);
    }

    public static function eliminarGrupo(int $id): bool
    {
        $st = db()->prepare('DELETE FROM grupo WHERE id_grupo = ?');
        $st->execute([$id]);
        return $st->rowCount() > 0;
    }

    public static function listarMotivos(): array
    {
        $filas = db()->query('SELECT id_motivo, nombre, requiere_justificativo FROM motivo_inasistencia ORDER BY id_motivo')->fetchAll();
        foreach ($filas as &$f) {
            $f['requiere_justificativo'] = (bool) $f['requiere_justificativo'];
        }
        return $filas;
    }

    private static function existe(string $tabla, string $columna, int $id): bool
    {
        $st = db()->prepare("SELECT 1 FROM $tabla WHERE $columna = ?");
        $st->execute([$id]);
        return (bool) $st->fetchColumn();
    }
}
