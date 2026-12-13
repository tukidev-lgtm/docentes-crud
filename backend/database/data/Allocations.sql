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