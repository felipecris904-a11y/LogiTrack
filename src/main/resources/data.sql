-- =============================================
-- LOGITRACK S.A.
-- Datos iniciales de prueba
-- Archivo: data.sql
-- =============================================

-- 1. Bodega principal

INSERT INTO bodegas
(nombre, ubicacion, capacidad, encargado)
SELECT
    'Bodega Principal',
    'Bucaramanga',
    100,
    'Encargado Principal'
    WHERE NOT EXISTS (
    SELECT 1 FROM bodegas
    WHERE nombre = 'Bodega Principal'
);


-- 2. Bodega secundaria

INSERT INTO bodegas
(nombre, ubicacion, capacidad, encargado)
SELECT
    'Bodega Secundaria',
    'Bogota',
    50,
    'Encargado Secundario'
    WHERE NOT EXISTS (
    SELECT 1 FROM bodegas
    WHERE nombre = 'Bodega Secundaria'
);


-- 3. Producto inicial

INSERT INTO productos
(nombre, categoria, precio, stock)
SELECT
    'Computador Lenovo',
    'Tecnologia',
    2500000.00,
    0
    WHERE NOT EXISTS (
    SELECT 1 FROM productos
    WHERE nombre = 'Computador Lenovo'
);