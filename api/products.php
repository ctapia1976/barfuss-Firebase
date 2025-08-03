<?php
// ==========================================
// ENDPOINTS PARA GESTIÓN DE PRODUCTOS
// ==========================================

require_once 'config.php';

$db = new Database();
$pdo = $db->getConnection();
$data = getPostData();
$action = $data['action'] ?? '';

try {
    switch ($action) {
        
        // Obtener todos los productos
        case 'getAllProducts':
            $stmt = $pdo->prepare("
                SELECT p.*, 
                GROUP_CONCAT(
                    JSON_OBJECT('nombre', pt.nombre, 'dosis', pt.dosis)
                    ORDER BY pt.orden
                ) as tamanio
                FROM productos p
                LEFT JOIN producto_tamanios pt ON p.id = pt.producto_id
                GROUP BY p.id
                ORDER BY p.createdAt DESC
            ");
            $stmt->execute();
            $products = $stmt->fetchAll();
            
            // Procesar datos
            foreach ($products as &$product) {
                $product['precionormal'] = (float)$product['precionormal'];
                $product['preciopromocional'] = (float)$product['preciopromocional'];
                $product['comision'] = (float)$product['comision'];
                $product['createdAt'] = new DateTime($product['createdAt']);
                $product['updatedAt'] = new DateTime($product['updatedAt']);
                
                // Procesar tamaños
                if ($product['tamanio']) {
                    $tamanios = explode(',', $product['tamanio']);
                    $product['tamanio'] = array_map(function($t) {
                        return json_decode($t, true);
                    }, $tamanios);
                } else {
                    $product['tamanio'] = [];
                }
            }
            
            sendResponse(true, $products);
            
        // Crear producto
        case 'createProduct':
            validateRequired($data, ['name', 'description', 'precionormal', 'preciopromocional', 'imagen']);
            
            $pdo->beginTransaction();
            
            try {
                // Generar ID único
                $productId = 'prod_' . uniqid();
                
                // Insertar producto
                $stmt = $pdo->prepare("
                    INSERT INTO productos (id, name, description, categoria, precionormal, preciopromocional, comision, imagen) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ");
                
                $stmt->execute([
                    $productId,
                    $data['name'],
                    $data['description'],
                    $data['categoria'] ?? 'barf',
                    $data['precionormal'],
                    $data['preciopromocional'],
                    $data['comision'] ?? 0,
                    $data['imagen']
                ]);
                
                // Insertar tamaños si existen
                if (isset($data['tamanio']) && is_array($data['tamanio'])) {
                    $stmt = $pdo->prepare("
                        INSERT INTO producto_tamanios (producto_id, nombre, dosis, orden) 
                        VALUES (?, ?, ?, ?)
                    ");
                    
                    foreach ($data['tamanio'] as $index => $size) {
                        if (!empty($size['nombre']) && !empty($size['dosis'])) {
                            $stmt->execute([
                                $productId,
                                $size['nombre'],
                                $size['dosis'],
                                $index
                            ]);
                        }
                    }
                }
                
                $pdo->commit();
                sendResponse(true, $productId);
                
            } catch (Exception $e) {
                $pdo->rollBack();
                throw $e;
            }
            
        // Actualizar producto
        case 'updateProduct':
            validateRequired($data, ['productId']);
            
            $pdo->beginTransaction();
            
            try {
                // Actualizar producto
                $updateFields = [];
                $params = [];
                
                $allowedFields = ['name', 'description', 'categoria', 'precionormal', 'preciopromocional', 'comision', 'imagen'];
                
                foreach ($allowedFields as $field) {
                    if (isset($data[$field])) {
                        $updateFields[] = "$field = ?";
                        $params[] = $data[$field];
                    }
                }
                
                if (!empty($updateFields)) {
                    $params[] = $data['productId'];
                    $sql = "UPDATE productos SET " . implode(', ', $updateFields) . ", updatedAt = CURRENT_TIMESTAMP WHERE id = ?";
                    
                    $stmt = $pdo->prepare($sql);
                    $stmt->execute($params);
                }
                
                // Actualizar tamaños si se proporcionan
                if (isset($data['tamanio']) && is_array($data['tamanio'])) {
                    // Eliminar tamaños existentes
                    $stmt = $pdo->prepare("DELETE FROM producto_tamanios WHERE producto_id = ?");
                    $stmt->execute([$data['productId']]);
                    
                    // Insertar nuevos tamaños
                    $stmt = $pdo->prepare("
                        INSERT INTO producto_tamanios (producto_id, nombre, dosis, orden) 
                        VALUES (?, ?, ?, ?)
                    ");
                    
                    foreach ($data['tamanio'] as $index => $size) {
                        if (!empty($size['nombre']) && !empty($size['dosis'])) {
                            $stmt->execute([
                                $data['productId'],
                                $size['nombre'],
                                $size['dosis'],
                                $index
                            ]);
                        }
                    }
                }
                
                $pdo->commit();
                sendResponse(true);
                
            } catch (Exception $e) {
                $pdo->rollBack();
                throw $e;
            }
            
        // Eliminar producto
        case 'deleteProduct':
            validateRequired($data, ['productId']);
            
            $stmt = $pdo->prepare("DELETE FROM productos WHERE id = ?");
            $stmt->execute([$data['productId']]);
            
            sendResponse(true);
            
        // Obtener producto por ID
        case 'getProductById':
            validateRequired($data, ['productId']);
            
            $stmt = $pdo->prepare("
                SELECT p.*, 
                GROUP_CONCAT(
                    JSON_OBJECT('nombre', pt.nombre, 'dosis', pt.dosis)
                    ORDER BY pt.orden
                ) as tamanio
                FROM productos p
                LEFT JOIN producto_tamanios pt ON p.id = pt.producto_id
                WHERE p.id = ?
                GROUP BY p.id
            ");
            $stmt->execute([$data['productId']]);
            $product = $stmt->fetch();
            
            if ($product) {
                $product['precionormal'] = (float)$product['precionormal'];
                $product['preciopromocional'] = (float)$product['preciopromocional'];
                $product['comision'] = (float)$product['comision'];
                $product['createdAt'] = new DateTime($product['createdAt']);
                $product['updatedAt'] = new DateTime($product['updatedAt']);
                
                // Procesar tamaños
                if ($product['tamanio']) {
                    $tamanios = explode(',', $product['tamanio']);
                    $product['tamanio'] = array_map(function($t) {
                        return json_decode($t, true);
                    }, $tamanios);
                } else {
                    $product['tamanio'] = [];
                }
                
                sendResponse(true, $product);
            } else {
                sendResponse(true, null);
            }
            
        default:
            sendResponse(false, null, 'Acción no válida');
    }
    
} catch (Exception $e) {
    sendResponse(false, null, 'Error del servidor: ' . $e->getMessage());
}
?>