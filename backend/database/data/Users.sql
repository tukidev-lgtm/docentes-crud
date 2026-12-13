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