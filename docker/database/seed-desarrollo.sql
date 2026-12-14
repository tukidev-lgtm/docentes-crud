INSERT INTO materia (nombre) VALUES
    ('Matemática'), ('Idioma Español'), ('Historia'), ('Biología'), ('Inglés'), ('Física');

INSERT INTO grupo (nombre, anio_lectivo, turno) VALUES
    ('1A', 2026, 'matutino'), ('1B', 2026, 'matutino'),
    ('2A', 2026, 'vespertino'), ('3B', 2026, 'vespertino'),
    ('4A', 2026, 'nocturno');

INSERT INTO usuario (nombre, activo) VALUES
    ('Laura Méndez', TRUE), ('Martín Rodríguez', TRUE), ('Sofía Pereira', TRUE), ('Diego Fernández', TRUE);

INSERT INTO usuario_rol (id_usuario, id_rol)
SELECT u.id_usuario, r.id_rol FROM usuario u CROSS JOIN rol r
WHERE r.nombre = 'docente' AND u.pwd_hash IS NULL;

INSERT INTO asignacion (id_usuario, id_materia, id_grupo)
SELECT u.id_usuario, m.id_materia, g.id_grupo
FROM (SELECT 'Laura Méndez' d, 'Matemática' m, '1A' g UNION ALL
      SELECT 'Laura Méndez', 'Matemática', '2A' UNION ALL
      SELECT 'Martín Rodríguez', 'Historia', '1A' UNION ALL
      SELECT 'Martín Rodríguez', 'Historia', '3B' UNION ALL
      SELECT 'Sofía Pereira', 'Inglés', '1B' UNION ALL
      SELECT 'Sofía Pereira', 'Inglés', '4A' UNION ALL
      SELECT 'Diego Fernández', 'Física', '3B') x
JOIN usuario u ON u.nombre = x.d
JOIN materia m ON m.nombre = x.m
JOIN grupo   g ON g.nombre = x.g AND g.anio_lectivo = 2026;
