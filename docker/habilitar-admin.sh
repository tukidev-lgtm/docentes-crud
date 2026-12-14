#!/usr/bin/env sh
set -eu
correo="${1:?Uso: $0 correo@ejemplo.com}"
case "$correo" in *\'*) echo "Correo no válido" >&2; exit 1;; esac

docker compose exec -T db sh -c 'mariadb -uroot -p"$MARIADB_ROOT_PASSWORD" docentes_crud' <<SQL
UPDATE usuario SET activo = TRUE WHERE correo = '$correo';
INSERT IGNORE INTO usuario_rol (id_usuario, id_rol)
SELECT id_usuario, (SELECT id_rol FROM rol WHERE nombre = 'admin')
FROM usuario WHERE correo = '$correo';
SELECT id_usuario, nombre, correo, activo FROM usuario WHERE correo = '$correo';
SQL
