-- =============================================
-- LOGITRACK S.A.
-- Sistema de gestion y auditoria de bodegas
-- Base de datos: MySQL
-- Archivo: schema.sql
-- =============================================


-- =============================================
-- 1. TABLA AUDITORIAS
-- =============================================

CREATE TABLE IF NOT EXISTS auditorias (
                                          id BIGINT NOT NULL AUTO_INCREMENT,
                                          entidad VARCHAR(255) NOT NULL,
    entidad_id BIGINT DEFAULT NULL,
    fecha DATETIME(6) NOT NULL,
    tipo_operacion ENUM('DELETE', 'INSERT', 'UPDATE') NOT NULL,
    usuario VARCHAR(255) NOT NULL,
    valores_anteriores LONGTEXT,
    valores_nuevos LONGTEXT,

    PRIMARY KEY (id)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 2. TABLA BODEGAS
-- =============================================

CREATE TABLE IF NOT EXISTS bodegas (
                                       id BIGINT NOT NULL AUTO_INCREMENT,
                                       capacidad INT NOT NULL,
                                       encargado VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    ubicacion VARCHAR(255) NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT bodegas_chk_1
    CHECK (capacidad >= 1)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 3. TABLA PRODUCTOS
-- =============================================

CREATE TABLE IF NOT EXISTS productos (
                                         id BIGINT NOT NULL AUTO_INCREMENT,
                                         categoria VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    precio DECIMAL(12,2) NOT NULL,
    stock INT NOT NULL,

    PRIMARY KEY (id),

    CONSTRAINT productos_chk_1
    CHECK (stock >= 0)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 4. TABLA USUARIOS
-- =============================================

CREATE TABLE IF NOT EXISTS usuarios (
                                        id BIGINT NOT NULL AUTO_INCREMENT,
                                        email VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('ADMIN', 'EMPLEADO') NOT NULL,
    username VARCHAR(255) NOT NULL,

    PRIMARY KEY (id),

    UNIQUE KEY UKkfsp0s1tflm1cwlj8idhqsad0 (email),
    UNIQUE KEY UKm2dvbwfge291euvmk6vkkocao (username)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 5. TABLA INVENTARIOS
-- =============================================

CREATE TABLE IF NOT EXISTS inventarios (
                                           id BIGINT NOT NULL AUTO_INCREMENT,
                                           cantidad INT NOT NULL,
                                           bodega_id BIGINT NOT NULL,
                                           producto_id BIGINT NOT NULL,

                                           PRIMARY KEY (id),

    UNIQUE KEY UKnbmyq7mrpekxnxrursusivq2q
(bodega_id, producto_id),

    KEY FKl6umb4q9iu5a17t9bpvn62u4e (producto_id),

    CONSTRAINT FKh5n0xubeoqe7rxus5qxkmrovo
    FOREIGN KEY (bodega_id)
    REFERENCES bodegas (id),

    CONSTRAINT FKl6umb4q9iu5a17t9bpvn62u4e
    FOREIGN KEY (producto_id)
    REFERENCES productos (id),

    CONSTRAINT inventarios_chk_1
    CHECK (cantidad >= 0)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 6. TABLA MOVIMIENTOS
-- =============================================

CREATE TABLE IF NOT EXISTS movimientos (
                                           id BIGINT NOT NULL AUTO_INCREMENT,
                                           fecha DATETIME(6) NOT NULL,
    tipo ENUM('ENTRADA', 'SALIDA', 'TRANSFERENCIA') NOT NULL,
    bodega_destino_id BIGINT DEFAULT NULL,
    bodega_origen_id BIGINT DEFAULT NULL,
    usuario_id BIGINT NOT NULL,

    PRIMARY KEY (id),

    KEY FKbyttls7rpj3ifi16qrmbnsi7s (bodega_destino_id),
    KEY FKc9j6eq7gydtokgoa4k93jsnik (bodega_origen_id),
    KEY FK2ofduyqqwmyyf07vue5g6iv7m (usuario_id),

    CONSTRAINT FK2ofduyqqwmyyf07vue5g6iv7m
    FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id),

    CONSTRAINT FKbyttls7rpj3ifi16qrmbnsi7s
    FOREIGN KEY (bodega_destino_id)
    REFERENCES bodegas (id),

    CONSTRAINT FKc9j6eq7gydtokgoa4k93jsnik
    FOREIGN KEY (bodega_origen_id)
    REFERENCES bodegas (id)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;


-- =============================================
-- 7. TABLA DETALLE MOVIMIENTOS
-- =============================================

CREATE TABLE IF NOT EXISTS detalle_movimientos (
                                                   id BIGINT NOT NULL AUTO_INCREMENT,
                                                   cantidad INT NOT NULL,
                                                   movimiento_id BIGINT NOT NULL,
                                                   producto_id BIGINT NOT NULL,

                                                   PRIMARY KEY (id),

    KEY FK9f8wvbouthyryu9envcks4mm2 (movimiento_id),
    KEY FK5nodseqjuty43o12dwyklvb4g (producto_id),

    CONSTRAINT FK5nodseqjuty43o12dwyklvb4g
    FOREIGN KEY (producto_id)
    REFERENCES productos (id),

    CONSTRAINT FK9f8wvbouthyryu9envcks4mm2
    FOREIGN KEY (movimiento_id)
    REFERENCES movimientos (id),

    CONSTRAINT detalle_movimientos_chk_1
    CHECK (cantidad >= 1)

    ) ENGINE=InnoDB
    DEFAULT CHARSET=utf8mb4
    COLLATE=utf8mb4_unicode_ci;