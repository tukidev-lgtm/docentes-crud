CREATE TABLE motivo_inasistencia (
    id_motivo               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    nombre                  VARCHAR(100)  NOT NULL,
    requiere_justificativo  BOOLEAN       NOT NULL DEFAULT FALSE,
    CONSTRAINT pk_motivo_inasistencia PRIMARY KEY (id_motivo),
    CONSTRAINT uk_motivo_inasistencia_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE inasistencia (
    id_inasistencia  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    id_usuario       INT UNSIGNED  NOT NULL,
    id_motivo        INT UNSIGNED  NOT NULL,
    fecha_inicio     DATE          NOT NULL,
    fecha_fin        DATE          NOT NULL,
    estado           ENUM('pendiente', 'justificada', 'injustificada') NOT NULL DEFAULT 'pendiente',
    observacion      VARCHAR(500)  NULL,
    registrada_por   INT UNSIGNED  NOT NULL,
    creado_en        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_inasistencia PRIMARY KEY (id_inasistencia),
    CONSTRAINT ck_inasistencia_fechas CHECK (fecha_fin >= fecha_inicio),
    CONSTRAINT fk_inasistencia_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT fk_inasistencia_motivo FOREIGN KEY (id_motivo)
        REFERENCES motivo_inasistencia (id_motivo) ON DELETE RESTRICT,
    CONSTRAINT fk_inasistencia_registrada_por FOREIGN KEY (registrada_por)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
    INDEX ix_inasistencia_fechas (fecha_inicio, fecha_fin)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$

CREATE TRIGGER trg_inasistencia_sin_superposicion_ins
BEFORE INSERT ON inasistencia
FOR EACH ROW
BEGIN
    IF EXISTS (
        SELECT 1 FROM inasistencia
        WHERE id_usuario = NEW.id_usuario
          AND fecha_inicio <= NEW.fecha_fin
          AND fecha_fin   >= NEW.fecha_inicio
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El docente ya tiene una inasistencia en esas fechas';
    END IF;
END$$

CREATE TRIGGER trg_inasistencia_sin_superposicion_upd
BEFORE UPDATE ON inasistencia
FOR EACH ROW
BEGIN
    IF EXISTS (
        SELECT 1 FROM inasistencia
        WHERE id_usuario = NEW.id_usuario
          AND id_inasistencia <> NEW.id_inasistencia
          AND fecha_inicio <= NEW.fecha_fin
          AND fecha_fin   >= NEW.fecha_inicio
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El docente ya tiene una inasistencia en esas fechas';
    END IF;
END$$

DELIMITER ;

CREATE VIEW inasistencias_publicas AS
SELECT
    i.id_inasistencia,
    u.nombre        AS docente,
    i.fecha_inicio,
    i.fecha_fin,
    g.nombre        AS grupo,
    g.turno,
    m.nombre        AS materia
FROM inasistencia i
JOIN usuario u ON u.id_usuario = i.id_usuario
LEFT JOIN (
    asignacion a
    JOIN grupo   g ON g.id_grupo   = a.id_grupo
    JOIN materia m ON m.id_materia = a.id_materia
) ON a.id_usuario = i.id_usuario
 AND g.anio_lectivo = YEAR(i.fecha_inicio);

INSERT INTO motivo_inasistencia (nombre, requiere_justificativo) VALUES
    ('Enfermedad',       TRUE),
    ('Licencia',         TRUE),
    ('Trámite personal', FALSE),
    ('Capacitación',     TRUE),
    ('Otro',             FALSE);