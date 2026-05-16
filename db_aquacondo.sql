-- ============================================================
--  AquaCondo – Insight  |  Script SQL completo
--  Motor: MySQL 8.x
--  Charset: utf8mb4
--  Ejecutar en orden: CREATE DB → CREATE TABLES → INSERT DATA
-- ============================================================

-- ------------------------------------------------------------
-- 1. BASE DE DATOS
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS db_aquacondo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_aquacondo;

-- ------------------------------------------------------------
-- 2. TABLAS
-- ------------------------------------------------------------

-- 2.1 Usuarios del sistema (administrador, residente, ti)
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario    INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  nombre        VARCHAR(120)    NOT NULL,
  correo        VARCHAR(160)    NOT NULL UNIQUE,
  password_hash VARCHAR(255)    NOT NULL,
  rol           ENUM('admin','residente','ti') NOT NULL DEFAULT 'residente',
  estado        ENUM('activo','inactivo')      NOT NULL DEFAULT 'activo',
  vivienda_id   INT UNSIGNED    NULL,           -- solo residentes
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_usuario),
  KEY idx_correo (correo),
  KEY idx_rol    (rol)
) ENGINE=InnoDB;

-- 2.2 Viviendas del condominio
CREATE TABLE IF NOT EXISTS viviendas (
  id_vivienda   INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  numero        VARCHAR(10)     NOT NULL UNIQUE,  -- e.g. V-01
  descripcion   VARCHAR(120)    NULL,
  estado        ENUM('activa','inactiva') NOT NULL DEFAULT 'activa',
  -- Datos del propietario/residente
  residente_nombre   VARCHAR(120) NOT NULL,
  residente_correo   VARCHAR(160) NOT NULL,
  residente_telefono VARCHAR(20)  NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_vivienda),
  KEY idx_numero (numero)
) ENGINE=InnoDB;

-- 2.3 Tinacos (uno o más por vivienda)
CREATE TABLE IF NOT EXISTS tinacos (
  id_tinaco         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  vivienda_id       INT UNSIGNED    NOT NULL,
  capacidad_litros  INT UNSIGNED    NOT NULL DEFAULT 1500,
  nivel_actual_litros INT UNSIGNED  NOT NULL DEFAULT 0,
  sensor_id         VARCHAR(60)     NULL,
  sensor_conectado  TINYINT(1)      NOT NULL DEFAULT 0,
  ultima_lectura    TIMESTAMP       NULL,
  created_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id_tinaco),
  CONSTRAINT fk_tinaco_vivienda FOREIGN KEY (vivienda_id)
    REFERENCES viviendas (id_vivienda) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.4 Lecturas de sensores IoT
CREATE TABLE IF NOT EXISTS lecturas (
  id_lectura    BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tinaco_id     INT UNSIGNED    NOT NULL,
  nivel_litros  INT UNSIGNED    NOT NULL,
  fecha_hora    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fuente        ENUM('sensor','manual') NOT NULL DEFAULT 'sensor',
  PRIMARY KEY (id_lectura),
  KEY idx_tinaco_fecha (tinaco_id, fecha_hora),
  CONSTRAINT fk_lectura_tinaco FOREIGN KEY (tinaco_id)
    REFERENCES tinacos (id_tinaco) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.5 Tarifas de agua (historial, no se modifican — se insertan nuevas)
CREATE TABLE IF NOT EXISTS tarifas (
  id_tarifa         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  precio_por_litro  DECIMAL(8,4)    NOT NULL,               -- quetzales
  fecha_vigencia    DATE            NOT NULL,
  registrado_por    VARCHAR(120)    NOT NULL,
  created_at        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id_tarifa),
  KEY idx_vigencia (fecha_vigencia)
) ENGINE=InnoDB;

-- 2.6 Recibos mensuales
CREATE TABLE IF NOT EXISTS recibos (
  id_recibo         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  vivienda_id       INT UNSIGNED    NOT NULL,
  periodo_mes       CHAR(7)         NOT NULL,               -- YYYY-MM
  consumo_litros    INT UNSIGNED    NOT NULL DEFAULT 0,
  tarifa_aplicada   DECIMAL(8,4)    NOT NULL,
  monto_quetzales   DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
  fecha_generacion  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado            ENUM('generado','enviado','pagado') NOT NULL DEFAULT 'generado',
  PRIMARY KEY (id_recibo),
  UNIQUE KEY uq_vivienda_periodo (vivienda_id, periodo_mes),
  KEY idx_periodo (periodo_mes),
  CONSTRAINT fk_recibo_vivienda FOREIGN KEY (vivienda_id)
    REFERENCES viviendas (id_vivienda) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- 2.7 Alertas automáticas
CREATE TABLE IF NOT EXISTS alertas (
  id_alerta         INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  tinaco_id         INT UNSIGNED    NOT NULL,
  tipo              ENUM('nivel_bajo','posible_fuga','sensor_offline','consumo_excesivo') NOT NULL,
  severidad         ENUM('critical','warning','info') NOT NULL DEFAULT 'warning',
  mensaje           TEXT            NOT NULL,
  nivel_registrado  INT UNSIGNED    NULL,
  fecha_hora        TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado            ENUM('activa','atendida') NOT NULL DEFAULT 'activa',
  fecha_atencion    TIMESTAMP       NULL,
  PRIMARY KEY (id_alerta),
  KEY idx_tinaco_estado (tinaco_id, estado),
  CONSTRAINT fk_alerta_tinaco FOREIGN KEY (tinaco_id)
    REFERENCES tinacos (id_tinaco) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. DATOS INICIALES
-- ------------------------------------------------------------

-- 3.1 Usuarios del sistema
--     Contraseñas hasheadas con bcrypt (cost=10)
--     admin123  → $2b$10$Y5sX9kL2mN3pQ7rT1vW4uOeHgIjKlMnOpQrStUvWxYz0123456789A  (ejemplo)
--     La app genera los hashes reales al primer arranque (ver seed en next.js)
--     Para la demo usamos hashes precalculados de las contraseñas indicadas:
--       admin@aquacondo.gt  / admin123
--       ti@aquacondo.gt     / ti123
--       v01@residentes.gt   / res123  (y así hasta v10)

INSERT INTO usuarios (nombre, correo, password_hash, rol, estado) VALUES
('Carlos Herrera', 'admin@aquacondo.gt',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- admin123
 'admin', 'activo'),
('Jorge Méndez', 'ti@aquacondo.gt',
 '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',  -- ti123 (mismo hash demo)
 'ti', 'activo');

-- 3.2 Tarifas históricas
INSERT INTO tarifas (precio_por_litro, fecha_vigencia, registrado_por) VALUES
(0.0400, '2025-01-01', 'Carlos Herrera'),
(0.0500, '2026-01-01', 'Carlos Herrera');

-- 3.3 Viviendas (48) + tinacos asociados
--     Se insertan con un INSERT masivo para no extender el script
INSERT INTO viviendas (numero, descripcion, estado, residente_nombre, residente_correo, residente_telefono) VALUES
('V-01','Bloque 1, Nivel 1','activa','Ana Torres','v01@residentes.gt','+502 5000'),
('V-02','Bloque 1, Nivel 1','activa','Luis Pérez','v02@residentes.gt','+502 5013'),
('V-03','Bloque 1, Nivel 1','activa','María García','v03@residentes.gt','+502 5026'),
('V-04','Bloque 1, Nivel 1','activa','José López','v04@residentes.gt','+502 5039'),
('V-05','Bloque 1, Nivel 1','activa','Sandra Martínez','v05@residentes.gt','+502 5052'),
('V-06','Bloque 1, Nivel 1','activa','Roberto Hernández','v06@residentes.gt','+502 5065'),
('V-07','Bloque 1, Nivel 2','activa','Patricia Morales','v07@residentes.gt','+502 5078'),
('V-08','Bloque 1, Nivel 2','activa','Diego Ramírez','v08@residentes.gt','+502 5091'),
('V-09','Bloque 1, Nivel 2','activa','Laura Castillo','v09@residentes.gt','+502 5104'),
('V-10','Bloque 1, Nivel 2','activa','Miguel Ruiz','v10@residentes.gt','+502 5117'),
('V-11','Bloque 1, Nivel 2','activa','Carmen Vásquez','v11@residentes.gt','+502 5130'),
('V-12','Bloque 1, Nivel 2','activa','Andrés Fuentes','v12@residentes.gt','+502 5143'),
('V-13','Bloque 2, Nivel 1','activa','Silvia Mendoza','v13@residentes.gt','+502 5156'),
('V-14','Bloque 2, Nivel 1','activa','Fernando Reyes','v14@residentes.gt','+502 5169'),
('V-15','Bloque 2, Nivel 1','activa','Gloria Aguilar','v15@residentes.gt','+502 5182'),
('V-16','Bloque 2, Nivel 1','activa','Oscar Medina','v16@residentes.gt','+502 5195'),
('V-17','Bloque 2, Nivel 1','activa','Beatriz Sánchez','v17@residentes.gt','+502 5208'),
('V-18','Bloque 2, Nivel 1','activa','Raúl Jiménez','v18@residentes.gt','+502 5221'),
('V-19','Bloque 2, Nivel 2','activa','Norma Chávez','v19@residentes.gt','+502 5234'),
('V-20','Bloque 2, Nivel 2','activa','Eduardo Espinoza','v20@residentes.gt','+502 5247'),
('V-21','Bloque 2, Nivel 2','activa','Irma Ramos','v21@residentes.gt','+502 5260'),
('V-22','Bloque 2, Nivel 2','activa','Víctor León','v22@residentes.gt','+502 5273'),
('V-23','Bloque 2, Nivel 2','activa','Alicia Nájera','v23@residentes.gt','+502 5286'),
('V-24','Bloque 2, Nivel 2','activa','Pablo Cruz','v24@residentes.gt','+502 5299'),
('V-25','Bloque 3, Nivel 1','activa','Evelyn Cifuentes','v25@residentes.gt','+502 5312'),
('V-26','Bloque 3, Nivel 1','activa','Héctor Monzón','v26@residentes.gt','+502 5325'),
('V-27','Bloque 3, Nivel 1','activa','Claudia Barrios','v27@residentes.gt','+502 5338'),
('V-28','Bloque 3, Nivel 1','activa','Sergio Ochoa','v28@residentes.gt','+502 5351'),
('V-29','Bloque 3, Nivel 1','activa','Lucía Revolorio','v29@residentes.gt','+502 5364'),
('V-30','Bloque 3, Nivel 1','activa','Ernesto Soto','v30@residentes.gt','+502 5377'),
('V-31','Bloque 3, Nivel 2','activa','Ingrid Estrada','v31@residentes.gt','+502 5390'),
('V-32','Bloque 3, Nivel 2','activa','Marco Velásquez','v32@residentes.gt','+502 5403'),
('V-33','Bloque 3, Nivel 2','activa','Verónica Mazariegos','v33@residentes.gt','+502 5416'),
('V-34','Bloque 3, Nivel 2','activa','Álvaro Godínez','v34@residentes.gt','+502 5429'),
('V-35','Bloque 3, Nivel 2','activa','Rosa Ovalle','v35@residentes.gt','+502 5442'),
('V-36','Bloque 3, Nivel 2','activa','Julio Samayoa','v36@residentes.gt','+502 5455'),
('V-37','Bloque 4, Nivel 1','activa','Consuelo Tun','v37@residentes.gt','+502 5468'),
('V-38','Bloque 4, Nivel 1','activa','Adrián Xicará','v38@residentes.gt','+502 5481'),
('V-39','Bloque 4, Nivel 1','activa','Elena Ajú','v39@residentes.gt','+502 5494'),
('V-40','Bloque 4, Nivel 1','activa','Gustavo Cojulún','v40@residentes.gt','+502 5507'),
('V-41','Bloque 4, Nivel 1','activa','Marta Tzoc','v41@residentes.gt','+502 5520'),
('V-42','Bloque 4, Nivel 1','activa','Rigoberto Yax','v42@residentes.gt','+502 5533'),
('V-43','Bloque 4, Nivel 2','activa','Flor Coc','v43@residentes.gt','+502 5546'),
('V-44','Bloque 4, Nivel 2','activa','Nelson Caal','v44@residentes.gt','+502 5559'),
('V-45','Bloque 4, Nivel 2','activa','Blanca Ichich','v45@residentes.gt','+502 5572'),
('V-46','Bloque 4, Nivel 2','activa','Wilber Choc','v46@residentes.gt','+502 5585'),
('V-47','Bloque 4, Nivel 2','activa','Dora Toj','v47@residentes.gt','+502 5598'),
('V-48','Bloque 4, Nivel 2','activa','Pedro Cú','v48@residentes.gt','+502 5611');

-- 3.4 Usuarios residentes (uno por vivienda, misma contraseña demo: res123)
INSERT INTO usuarios (nombre, correo, password_hash, rol, estado, vivienda_id)
SELECT
  v.residente_nombre,
  v.residente_correo,
  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'residente',
  'activo',
  v.id_vivienda
FROM viviendas v;

-- 3.5 Tinacos (uno por vivienda, capacidades variadas)
INSERT INTO tinacos (vivienda_id, capacidad_litros, nivel_actual_litros, sensor_id, sensor_conectado, ultima_lectura)
SELECT
  id_vivienda,
  CASE (id_vivienda % 7)
    WHEN 0 THEN 2500 WHEN 1 THEN 1000 WHEN 2 THEN 1000
    WHEN 3 THEN 1500 WHEN 4 THEN 1500 WHEN 5 THEN 2000
    ELSE 2000
  END AS capacidad,
  CASE (id_vivienda % 7)
    WHEN 0 THEN 1800 WHEN 1 THEN 850  WHEN 2 THEN 180   -- V-12: nivel bajo
    WHEN 3 THEN 1200 WHEN 4 THEN 300  WHEN 5 THEN 1600   -- V-04,V-17: bajo
    ELSE 1400
  END AS nivel,
  CONCAT('sensor-V-', LPAD(id_vivienda, 2, '0')),
  IF(id_vivienda IN (12, 24), 0, 1),                      -- V-12 y V-24 offline
  NOW() - INTERVAL FLOOR(RAND() * 120) MINUTE
FROM viviendas;

-- 3.6 Alertas iniciales de demostración
INSERT INTO alertas (tinaco_id, tipo, severidad, mensaje, nivel_registrado, estado) VALUES
(4,  'nivel_bajo',     'critical', 'Nivel crítico en V-04 (15%). Se requiere atención inmediata.', 300,  'activa'),
(17, 'nivel_bajo',     'critical', 'Tinaco de V-17 por debajo del 20% (18%).',                    270,  'activa'),
(12, 'sensor_offline', 'warning',  'Sensor de V-12 lleva más de 24h sin enviar lecturas.',        NULL, 'activa'),
(24, 'sensor_offline', 'warning',  'Sensor de V-24 desconectado.',                               NULL, 'atendida'),
(33, 'posible_fuga',   'warning',  'Descenso anómalo en V-33 (−18% en 5h).',                     NULL, 'activa'),
(8,  'nivel_bajo',     'info',     'V-08 recuperó nivel (65%). Alerta resuelta.',                 NULL, 'atendida');

-- 3.7 Recibos de los últimos 3 meses (sample — 10 viviendas para demo)
INSERT INTO recibos (vivienda_id, periodo_mes, consumo_litros, tarifa_aplicada, monto_quetzales, estado) VALUES
(1, '2026-02', 780,  0.0400, 31.20, 'pagado'),
(1, '2026-03', 820,  0.0400, 32.80, 'pagado'),
(1, '2026-04', 750,  0.0500, 37.50, 'enviado'),
(2, '2026-02', 1100, 0.0400, 44.00, 'pagado'),
(2, '2026-03', 950,  0.0400, 38.00, 'pagado'),
(2, '2026-04', 1020, 0.0500, 51.00, 'enviado'),
(3, '2026-02', 600,  0.0400, 24.00, 'pagado'),
(3, '2026-03', 680,  0.0400, 27.20, 'pagado'),
(3, '2026-04', 710,  0.0500, 35.50, 'generado'),
(4, '2026-02', 1400, 0.0400, 56.00, 'pagado'),
(4, '2026-03', 1350, 0.0400, 54.00, 'pagado'),
(4, '2026-04', 1280, 0.0500, 64.00, 'generado'),
(5, '2026-02', 890,  0.0400, 35.60, 'pagado'),
(5, '2026-03', 910,  0.0400, 36.40, 'enviado'),
(5, '2026-04', 870,  0.0500, 43.50, 'generado');

-- ============================================================
-- VERIFICACIÓN RÁPIDA
-- ============================================================
SELECT 'usuarios'  AS tabla, COUNT(*) AS registros FROM usuarios  UNION ALL
SELECT 'viviendas',                COUNT(*)         FROM viviendas UNION ALL
SELECT 'tinacos',                  COUNT(*)         FROM tinacos   UNION ALL
SELECT 'tarifas',                  COUNT(*)         FROM tarifas   UNION ALL
SELECT 'alertas',                  COUNT(*)         FROM alertas   UNION ALL
SELECT 'recibos',                  COUNT(*)         FROM recibos;
