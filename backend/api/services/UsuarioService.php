<?php
declare(strict_types=1);

final class UsuarioService
{
    private const COLUMNAS = 'u.id_usuario, u.nombre, u.correo, u.activo, u.creado_en,
        (u.pwd_hash IS NOT NULL) AS tiene_cuenta,
        COALESCE(GROUP_CONCAT(r.nombre ORDER BY r.nombre SEPARATOR \',\'), \'\') AS roles';

    private const JOIN_ROLES = 'FROM usuario u
        LEFT JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
        LEFT JOIN rol r ON r.id_rol = ur.id_rol';

    public static function buscarPorId(int $id): ?array
    {
        $st = db()->prepare('SELECT ' . self::COLUMNAS . ' ' . self::JOIN_ROLES . '
            WHERE u.id_usuario = ? GROUP BY u.id_usuario');
        $st->execute([$id]);
        $fila = $st->fetch();
        return $fila ? self::normalizar($fila) : null;
    }

    public static function credenciales(string $correo): ?array
    {
        $st = db()->prepare('SELECT id_usuario, pwd_hash, activo FROM usuario WHERE correo = ?');
        $st->execute([$correo]);
        return $st->fetch() ?: null;
    }

    public static function actualizarHash(int $id, string $hash): void
    {
        db()->prepare('UPDATE usuario SET pwd_hash = ? WHERE id_usuario = ?')->execute([$hash, $id]);
    }

    public static function registrar(string $nombre, string $correo, string $contrasena): int
    {
        $hash = password_hash($contrasena, PASSWORD_BCRYPT);
        db()->prepare('INSERT INTO usuario (nombre, correo, pwd_hash, activo) VALUES (?, ?, ?, FALSE)')
            ->execute([$nombre, $correo, $hash]);
        return (int) db()->lastInsertId();
    }

    public static function listarCuentas(): array
    {
        $filas = db()->query('SELECT ' . self::COLUMNAS . ' ' . self::JOIN_ROLES . '
            WHERE u.pwd_hash IS NOT NULL
            GROUP BY u.id_usuario
            ORDER BY u.activo ASC, u.creado_en DESC')->fetchAll();
        return array_map(self::normalizar(...), $filas);
    }

    public static function actualizarCuenta(int $id, ?bool $activo, ?array $idsRoles): void
    {
        $pdo = db();
        $pdo->beginTransaction();
        try {
            if ($activo !== null) {
                $pdo->prepare('UPDATE usuario SET activo = ? WHERE id_usuario = ?')->execute([(int) $activo, $id]);
            }
            if ($idsRoles !== null) {
                $pdo->prepare('DELETE FROM usuario_rol WHERE id_usuario = ?')->execute([$id]);
                $ins = $pdo->prepare('INSERT INTO usuario_rol (id_usuario, id_rol) VALUES (?, ?)');
                foreach ($idsRoles as $idRol) {
                    $ins->execute([$id, $idRol]);
                }
            }
            $pdo->commit();
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    public static function contarAdminsActivos(): int
    {
        return (int) db()->query("SELECT COUNT(DISTINCT u.id_usuario)
            FROM usuario u
            JOIN usuario_rol ur ON ur.id_usuario = u.id_usuario
            JOIN rol r ON r.id_rol = ur.id_rol
            WHERE r.nombre = 'admin' AND u.activo = TRUE")->fetchColumn();
    }

    public static function listarRoles(): array
    {
        return db()->query('SELECT id_rol, nombre, descripcion FROM rol ORDER BY id_rol')->fetchAll();
    }

    public static function crearRol(string $nombre, ?string $descripcion): int
    {
        db()->prepare('INSERT INTO rol (nombre, descripcion) VALUES (?, ?)')->execute([$nombre, $descripcion]);
        return (int) db()->lastInsertId();
    }

    public static function idRol(string $nombre): int
    {
        $st = db()->prepare('SELECT id_rol FROM rol WHERE nombre = ?');
        $st->execute([$nombre]);
        $id = $st->fetchColumn();
        if ($id === false) {
            throw new ApiException("No existe el rol $nombre", 500);
        }
        return (int) $id;
    }

    public static function tieneRol(int $idUsuario, string $rol): bool
    {
        $st = db()->prepare('SELECT 1 FROM usuario_rol ur JOIN rol r ON r.id_rol = ur.id_rol
            WHERE ur.id_usuario = ? AND r.nombre = ?');
        $st->execute([$idUsuario, $rol]);
        return (bool) $st->fetchColumn();
    }

    public static function listarDocentes(bool $soloActivos): array
    {
        $sql = 'SELECT ' . self::COLUMNAS . ' ' . self::JOIN_ROLES . '
            WHERE u.id_usuario IN (
                SELECT ur2.id_usuario FROM usuario_rol ur2 JOIN rol r2 ON r2.id_rol = ur2.id_rol
                WHERE r2.nombre = \'docente\')';
        if ($soloActivos) {
            $sql .= ' AND u.activo = TRUE';
        }
        $sql .= ' GROUP BY u.id_usuario ORDER BY u.nombre';
        return array_map(self::normalizar(...), db()->query($sql)->fetchAll());
    }

    public static function crearDocente(string $nombre, ?string $correo): int
    {
        $pdo = db();
        $pdo->beginTransaction();
        try {
            $pdo->prepare('INSERT INTO usuario (nombre, correo, activo) VALUES (?, ?, TRUE)')->execute([$nombre, $correo]);
            $id = (int) $pdo->lastInsertId();
            $pdo->prepare('INSERT INTO usuario_rol (id_usuario, id_rol) VALUES (?, ?)')
                ->execute([$id, self::idRol(ROL_DOCENTE)]);
            $pdo->commit();
            return $id;
        } catch (Throwable $e) {
            $pdo->rollBack();
            throw $e;
        }
    }

    public static function actualizarDocente(int $id, string $nombre, ?string $correo, bool $activo): void
    {
        db()->prepare('UPDATE usuario SET nombre = ?, correo = ?, activo = ? WHERE id_usuario = ?')
            ->execute([$nombre, $correo, (int) $activo, $id]);
    }

    public static function eliminarODesactivarDocente(int $id): string
    {
        try {
            db()->prepare('DELETE FROM usuario WHERE id_usuario = ?')->execute([$id]);
            return 'eliminado';
        } catch (PDOException $e) {
            if ((int) ($e->errorInfo[1] ?? 0) !== 1451) {
                throw $e;
            }
            db()->prepare('UPDATE usuario SET activo = FALSE WHERE id_usuario = ?')->execute([$id]);
            return 'desactivado';
        }
    }

    private static function normalizar(array $fila): array
    {
        $fila['id_usuario']   = (int) $fila['id_usuario'];
        $fila['activo']       = (bool) $fila['activo'];
        $fila['tiene_cuenta'] = (bool) $fila['tiene_cuenta'];
        $fila['roles']        = $fila['roles'] === '' ? [] : explode(',', $fila['roles']);
        return $fila;
    }
}
