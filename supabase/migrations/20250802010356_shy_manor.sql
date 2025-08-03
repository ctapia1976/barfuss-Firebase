-- ==========================================
-- SCRIPT DE CREACIÓN DE BASE DE DATOS BARFUSS
-- ==========================================
-- Este script crea toda la estructura necesaria para migrar desde Firestore a MySQL

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS barfuss_web CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE barfuss_web;

-- ==========================================
-- TABLA: usuarios
-- ==========================================
CREATE TABLE usuarios (
    id VARCHAR(255) PRIMARY KEY,
    uid VARCHAR(255) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    nombreCompleto VARCHAR(255) DEFAULT NULL,
    cedula VARCHAR(20) DEFAULT NULL,
    telefono VARCHAR(20) DEFAULT NULL,
    direccion TEXT DEFAULT NULL,
    codigoVeterinario VARCHAR(10) DEFAULT NULL,
    asesorAsignado VARCHAR(255) DEFAULT NULL,
    nombreAsesorAsignado VARCHAR(255) DEFAULT NULL,
    codigoAsesor VARCHAR(10) DEFAULT NULL,
    displayName VARCHAR(255) DEFAULT NULL,
    photoURL TEXT DEFAULT NULL,
    
    -- Roles (solo uno puede ser true a la vez)
    esadministrador BOOLEAN DEFAULT FALSE,
    esveterinario BOOLEAN DEFAULT FALSE,
    escliente BOOLEAN DEFAULT TRUE,
    esasesor BOOLEAN DEFAULT FALSE,
    
    -- Estados y configuraciones
    estadoAprobacion ENUM('pendiente', 'aprobado', 'rechazado') DEFAULT 'pendiente',
    primerLogin BOOLEAN DEFAULT FALSE,
    
    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_email (email),
    INDEX idx_uid (uid),
    INDEX idx_codigo_veterinario (codigoVeterinario),
    INDEX idx_codigo_asesor (codigoAsesor),
    INDEX idx_cedula (cedula),
    INDEX idx_roles (esadministrador, esveterinario, escliente, esasesor),
    INDEX idx_estado_aprobacion (estadoAprobacion)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: productos
-- ==========================================
CREATE TABLE productos (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    categoria VARCHAR(100) DEFAULT 'general',
    precionormal DECIMAL(10,2) NOT NULL,
    preciopromocional DECIMAL(10,2) NOT NULL,
    comision DECIMAL(10,2) DEFAULT 0.00,
    imagen TEXT NOT NULL,
    
    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_categoria (categoria),
    INDEX idx_precio_normal (precionormal),
    INDEX idx_precio_promocional (preciopromocional),
    INDEX idx_created_at (createdAt)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: producto_tamanios (para almacenar los tamaños de productos)
-- ==========================================
CREATE TABLE producto_tamanios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    producto_id VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    dosis VARCHAR(255) NOT NULL,
    orden INT DEFAULT 0,
    
    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Claves foráneas
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    
    -- Índices
    INDEX idx_producto_id (producto_id),
    INDEX idx_orden (orden)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: pedidos
-- ==========================================
CREATE TABLE pedidos (
    id VARCHAR(255) PRIMARY KEY,
    userId VARCHAR(255) NOT NULL,
    userEmail VARCHAR(255) NOT NULL,
    userName VARCHAR(255) DEFAULT NULL,
    userPhone VARCHAR(20) DEFAULT NULL,
    userAddress TEXT DEFAULT NULL,
    codigoVeterinario VARCHAR(10) DEFAULT NULL,
    
    -- Totales
    totalAmount DECIMAL(10,2) NOT NULL,
    totalItems INT NOT NULL DEFAULT 0,
    
    -- Estado y mensajes
    status ENUM('pendiente', 'en_proceso', 'completado', 'cancelado') DEFAULT 'pendiente',
    whatsappMessage TEXT DEFAULT NULL,
    
    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Claves foráneas
    FOREIGN KEY (userId) REFERENCES usuarios(uid) ON DELETE CASCADE,
    
    -- Índices
    INDEX idx_user_id (userId),
    INDEX idx_user_email (userEmail),
    INDEX idx_codigo_veterinario (codigoVeterinario),
    INDEX idx_status (status),
    INDEX idx_created_at (createdAt),
    INDEX idx_total_amount (totalAmount)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: pedido_items (items de cada pedido)
-- ==========================================
CREATE TABLE pedido_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pedido_id VARCHAR(255) NOT NULL,
    productId VARCHAR(255) NOT NULL,
    nombre VARCHAR(255) NOT NULL,
    precioUnitario DECIMAL(10,2) NOT NULL,
    cantidad INT NOT NULL,
    subtotal DECIMAL(10,2) GENERATED ALWAYS AS (precioUnitario * cantidad) STORED,
    
    -- Timestamps
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    -- Claves foráneas
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
    FOREIGN KEY (productId) REFERENCES productos(id) ON DELETE RESTRICT,
    
    -- Índices
    INDEX idx_pedido_id (pedido_id),
    INDEX idx_product_id (productId),
    INDEX idx_subtotal (subtotal)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- INSERTAR DATOS INICIALES
-- ==========================================

-- Usuario administrador por defecto
INSERT INTO usuarios (
    id, uid, email, nombreCompleto, esadministrador, escliente, estadoAprobacion
) VALUES (
    'admin-001', 
    'admin-001', 
    'admin@barfuss.com', 
    'Administrador Barfuss', 
    TRUE, 
    FALSE, 
    'aprobado'
);

-- Producto inicial de ejemplo
INSERT INTO productos (
    id, name, description, categoria, precionormal, preciopromocional, comision, imagen
) VALUES (
    'prod-001',
    'Alimento Natural para Perros',
    'Alimento Super Premium BARF, certificado por Agrocalidad y Buenas Prácticas de Manufactura. Mejora la digestión, fortalece el sistema inmunológico y cuida la salud dental.',
    'barf',
    3.08,
    2.50,
    0.25,
    '/Barfuss.jpg'
);

-- Tamaños para el producto inicial
INSERT INTO producto_tamanios (producto_id, nombre, dosis, orden) VALUES
('prod-001', 'Pequeño', '½ funda diaria', 1),
('prod-001', 'Mediano', '1 funda diaria', 2),
('prod-001', 'Grande', '2 fundas diarias', 3);

-- ==========================================
-- VISTAS ÚTILES PARA CONSULTAS
-- ==========================================

-- Vista de productos con sus tamaños
CREATE VIEW vista_productos_completos AS
SELECT 
    p.id,
    p.name,
    p.description,
    p.categoria,
    p.precionormal,
    p.preciopromocional,
    p.comision,
    p.imagen,
    p.createdAt,
    p.updatedAt,
    GROUP_CONCAT(
        JSON_OBJECT('nombre', pt.nombre, 'dosis', pt.dosis)
        ORDER BY pt.orden
    ) as tamanios
FROM productos p
LEFT JOIN producto_tamanios pt ON p.id = pt.producto_id
GROUP BY p.id;

-- Vista de pedidos con totales calculados
CREATE VIEW vista_pedidos_completos AS
SELECT 
    p.*,
    COUNT(pi.id) as total_items_real,
    SUM(pi.subtotal) as total_amount_real,
    u.nombreCompleto as cliente_nombre,
    u.telefono as cliente_telefono_perfil
FROM pedidos p
LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
LEFT JOIN usuarios u ON p.userId = u.uid
GROUP BY p.id;

-- Vista de estadísticas de veterinarios
CREATE VIEW vista_estadisticas_veterinarios AS
SELECT 
    u.uid,
    u.email,
    u.nombreCompleto,
    u.codigoVeterinario,
    COUNT(DISTINCT p.userId) as total_clientes,
    COUNT(DISTINCT CASE WHEN p.status = 'completado' THEN p.id END) as pedidos_completados,
    SUM(CASE WHEN p.status = 'completado' THEN p.totalItems ELSE 0 END) as productos_vendidos,
    SUM(CASE WHEN p.status = 'completado' THEN 
        (SELECT SUM(pi.cantidad * pr.comision) 
         FROM pedido_items pi 
         JOIN productos pr ON pi.productId = pr.id 
         WHERE pi.pedido_id = p.id)
    ELSE 0 END) as comision_total
FROM usuarios u
LEFT JOIN pedidos p ON u.codigoVeterinario = p.codigoVeterinario
WHERE u.esveterinario = TRUE
GROUP BY u.uid;

-- ==========================================
-- PROCEDIMIENTOS ALMACENADOS ÚTILES
-- ==========================================

DELIMITER //

-- Procedimiento para obtener estadísticas mensuales
CREATE PROCEDURE GetMonthlyStatistics(IN año INT, IN mes INT)
BEGIN
    SELECT 
        -- Productos vendidos
        (SELECT COALESCE(SUM(pi.cantidad), 0)
         FROM pedidos p
         JOIN pedido_items pi ON p.id = pi.pedido_id
         WHERE p.status = 'completado'
         AND YEAR(p.createdAt) = año
         AND MONTH(p.createdAt) = mes) as productos_vendidos,
        
        -- Veterinarios registrados
        (SELECT COUNT(*)
         FROM usuarios
         WHERE esveterinario = TRUE
         AND YEAR(createdAt) = año
         AND MONTH(createdAt) = mes) as veterinarios_registrados,
        
        -- Clientes registrados
        (SELECT COUNT(*)
         FROM usuarios
         WHERE escliente = TRUE
         AND YEAR(createdAt) = año
         AND MONTH(createdAt) = mes) as clientes_registrados;
END //

-- Procedimiento para limpiar datos antiguos (opcional)
CREATE PROCEDURE CleanOldData(IN dias_antiguedad INT)
BEGIN
    -- Eliminar pedidos cancelados antiguos
    DELETE FROM pedidos 
    WHERE status = 'cancelado' 
    AND createdAt < DATE_SUB(NOW(), INTERVAL dias_antiguedad DAY);
    
    -- Eliminar usuarios no verificados antiguos
    DELETE FROM usuarios 
    WHERE estadoAprobacion = 'pendiente' 
    AND esveterinario = TRUE
    AND createdAt < DATE_SUB(NOW(), INTERVAL dias_antiguedad DAY);
END //

DELIMITER ;

-- ==========================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ==========================================

-- Índice compuesto para consultas de pedidos por usuario y fecha
CREATE INDEX idx_pedidos_usuario_fecha ON pedidos(userId, createdAt DESC);

-- Índice compuesto para consultas de estadísticas
CREATE INDEX idx_pedidos_status_fecha ON pedidos(status, createdAt);

-- Índice para búsquedas de productos por nombre
CREATE FULLTEXT INDEX idx_productos_busqueda ON productos(name, description);

-- ==========================================
-- CONFIGURACIONES FINALES
-- ==========================================

-- Configurar zona horaria
SET time_zone = '-05:00'; -- Ecuador (GMT-5)

-- Mostrar estructura creada
SHOW TABLES;

-- Mostrar información de la base de datos
SELECT 'Base de datos Barfuss creada correctamente' as status,
       COUNT(*) as total_tablas
FROM information_schema.tables 
WHERE table_schema = 'barfuss_web';