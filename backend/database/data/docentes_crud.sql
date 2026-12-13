CREATE DATABASE IF NOT EXISTS docentes_crud
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'docentes_app'@'%' IDENTIFIED BY 'CAMBIAR_ESTA_CONTRASENA';
GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE, SHOW VIEW
    ON docentes_crud.* TO 'docentes_app'@'%';
FLUSH PRIVILEGES;

USE docentes_crud;

CREATE TABLE rol (
    id_rol       INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    nombre       VARCHAR(50)   NOT NULL,
    descripcion  VARCHAR(255)  NULL,
    CONSTRAINT pk_rol PRIMARY KEY (id_rol),
    CONSTRAINT uk_rol_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario (
    id_usuario  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    nombre      VARCHAR(120)  NOT NULL,
    correo      VARCHAR(254)  NULL,
    pwd_hash    VARCHAR(255)  NULL,
    activo      BOOLEAN       NOT NULL DEFAULT FALSE,
    creado_en   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
    CONSTRAINT uk_usuario_correo UNIQUE (correo),
    CONSTRAINT ck_usuario_login CHECK (pwd_hash IS NULL OR correo IS NOT NULL)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usuario_rol (
    id_usuario        INT UNSIGNED  NOT NULL,
    id_rol            INT UNSIGNED  NOT NULL,
    fecha_asignacion  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_usuario_rol PRIMARY KEY (id_usuario, id_rol),
    CONSTRAINT fk_usuario_rol_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE CASCADE,
    CONSTRAINT fk_usuario_rol_rol FOREIGN KEY (id_rol)
        REFERENCES rol (id_rol) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO rol (nombre, descripcion) VALUES
    ('admin',      'Aprueba usuarios, gestiona roles y todo el sistema'),
    ('secretaria', 'Registra inasistencias y gestiona docentes, materias y grupos'),
    ('docente',    'Persona que dicta clases; no inicia sesión');

CREATE TABLE materia (
    id_materia  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    nombre      VARCHAR(100)  NOT NULL,
    CONSTRAINT pk_materia PRIMARY KEY (id_materia),
    CONSTRAINT uk_materia_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE grupo (
    id_grupo      INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    nombre        VARCHAR(20)   NOT NULL,
    anio_lectivo  YEAR          NOT NULL,
    turno         ENUM('matutino', 'intermedio', 'vespertino', 'nocturno') NOT NULL,
    CONSTRAINT pk_grupo PRIMARY KEY (id_grupo),
    CONSTRAINT uk_grupo_nombre_anio UNIQUE (nombre, anio_lectivo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE asignacion (
    id_asignacion  INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    id_usuario     INT UNSIGNED  NOT NULL,
    id_materia     INT UNSIGNED  NOT NULL,
    id_grupo       INT UNSIGNED  NOT NULL,
    CONSTRAINT pk_asignacion PRIMARY KEY (id_asignacion),
    CONSTRAINT uk_asignacion_materia_grupo UNIQUE (id_materia, id_grupo),
    CONSTRAINT fk_asignacion_usuario FOREIGN KEY (id_usuario)
        REFERENCES usuario (id_usuario) ON DELETE RESTRICT,
    CONSTRAINT fk_asignacion_materia FOREIGN KEY (id_materia)
        REFERENCES materia (id_materia) ON DELETE RESTRICT,
    CONSTRAINT fk_asignacion_grupo FOREIGN KEY (id_grupo)
        REFERENCES grupo (id_grupo) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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