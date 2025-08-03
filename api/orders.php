<?php
// ==========================================
// ENDPOINTS PARA GESTIÓN DE PEDIDOS
// ==========================================

require_once 'config.php';

$db = new Database();
$pdo = $db->getConnection();
$data = getPostData();
$action = $data['action'] ?? '';

try {
    switch ($action) {
        
        // Crear pedido
        case 'createOrder':
            validateRequired($data, ['userId', 'userEmail', 'items', 'totalAmount', 'totalItems']);
            
            $pdo->beginTransaction();
            
            try {
                // Generar ID único
                $orderId = 'order_' . uniqid();
                
                // Insertar pedido
                $stmt = $pdo->prepare("
                    INSERT INTO pedidos (id, userId, userEmail, userName, userPhone, userAddress, 
                    codigoVeterinario, totalAmount, totalItems, whatsappMessage) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ");
                
                $stmt->execute([
                    $orderId,
                    $data['userId'],
                    $data['userEmail'],
                    $data['userName'] ?? null,
                    $data['userPhone'] ?? null,
                    $data['userAddress'] ?? null,
                    $data['codigoVeterinario'] ?? null,
                    $data['totalAmount'],
                    $data['totalItems'],
                    $data['whatsappMessage'] ?? null
                ]);
                
                // Insertar items
                $stmt = $pdo->prepare("
                    INSERT INTO pedido_items (pedido_id, productId, nombre, precioUnitario, cantidad) 
                    VALUES (?, ?, ?, ?, ?)
                ");
                
                foreach ($data['items'] as $item) {
                    $stmt->execute([
                        $orderId,
                        $item['productId'],
                        $item['nombre'],
                        $item['precioUnitario'],
                        $item['cantidad']
                    ]);
                }
                
                $pdo->commit();
                sendResponse(true, $orderId);
                
            } catch (Exception $e) {
                $pdo->rollBack();
                throw $e;
            }
            
        // Obtener pedidos de usuario
        case 'getUserOrders':
            validateRequired($data, ['userId']);
            
            $limitToLastMonth = $data['limitToLastMonth'] ?? true;
            
            $sql = "
                SELECT p.*, 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'productId', pi.productId,
                        'nombre', pi.nombre,
                        'precioUnitario', pi.precioUnitario,
                        'cantidad', pi.cantidad
                    )
                ) as items
                FROM pedidos p
                LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
                WHERE p.userId = ?
            ";
            
            $params = [$data['userId']];
            
            if ($limitToLastMonth) {
                $sql .= " AND p.createdAt >= DATE_SUB(NOW(), INTERVAL 1 MONTH)";
            }
            
            $sql .= " GROUP BY p.id ORDER BY p.createdAt DESC";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $orders = $stmt->fetchAll();
            
            // Procesar datos
            foreach ($orders as &$order) {
                $order['totalAmount'] = (float)$order['totalAmount'];
                $order['totalItems'] = (int)$order['totalItems'];
                $order['createdAt'] = new DateTime($order['createdAt']);
                $order['updatedAt'] = new DateTime($order['updatedAt']);
                
                // Procesar items
                $order['items'] = json_decode($order['items'], true);
                foreach ($order['items'] as &$item) {
                    $item['precioUnitario'] = (float)$item['precioUnitario'];
                    $item['cantidad'] = (int)$item['cantidad'];
                }
            }
            
            sendResponse(true, $orders);
            
        // Obtener pedidos por rango de fechas
        case 'getUserOrdersByDateRange':
            validateRequired($data, ['userId', 'startDate', 'endDate']);
            
            $stmt = $pdo->prepare("
                SELECT p.*, 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'productId', pi.productId,
                        'nombre', pi.nombre,
                        'precioUnitario', pi.precioUnitario,
                        'cantidad', pi.cantidad
                    )
                ) as items
                FROM pedidos p
                LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
                WHERE p.userId = ? AND p.createdAt BETWEEN ? AND ?
                GROUP BY p.id ORDER BY p.createdAt DESC
            ");
            
            $stmt->execute([
                $data['userId'],
                $data['startDate'],
                $data['endDate']
            ]);
            $orders = $stmt->fetchAll();
            
            // Procesar datos
            foreach ($orders as &$order) {
                $order['totalAmount'] = (float)$order['totalAmount'];
                $order['totalItems'] = (int)$order['totalItems'];
                $order['createdAt'] = new DateTime($order['createdAt']);
                $order['updatedAt'] = new DateTime($order['updatedAt']);
                
                // Procesar items
                $order['items'] = json_decode($order['items'], true);
                foreach ($order['items'] as &$item) {
                    $item['precioUnitario'] = (float)$item['precioUnitario'];
                    $item['cantidad'] = (int)$item['cantidad'];
                }
            }
            
            sendResponse(true, $orders);
            
        // Eliminar pedido
        case 'deleteOrder':
            validateRequired($data, ['orderId']);
            
            $stmt = $pdo->prepare("DELETE FROM pedidos WHERE id = ?");
            $stmt->execute([$data['orderId']]);
            
            sendResponse(true);
            
        // Actualizar estado de pedido
        case 'updateOrderStatus':
            validateRequired($data, ['orderId', 'status']);
            
            $validStatuses = ['pendiente', 'en_proceso', 'completado', 'cancelado'];
            if (!in_array($data['status'], $validStatuses)) {
                sendResponse(false, null, 'Estado inválido');
            }
            
            $stmt = $pdo->prepare("UPDATE pedidos SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?");
            $stmt->execute([$data['status'], $data['orderId']]);
            
            sendResponse(true);
            
        // Obtener todos los pedidos
        case 'getAllOrders':
            $stmt = $pdo->prepare("
                SELECT p.*, u.telefono as userPhone_from_profile,
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'productId', pi.productId,
                        'nombre', pi.nombre,
                        'precioUnitario', pi.precioUnitario,
                        'cantidad', pi.cantidad
                    )
                ) as items
                FROM pedidos p
                LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
                LEFT JOIN usuarios u ON p.userId = u.uid
                GROUP BY p.id ORDER BY p.createdAt DESC
            ");
            $stmt->execute();
            $orders = $stmt->fetchAll();
            
            // Procesar datos
            foreach ($orders as &$order) {
                $order['totalAmount'] = (float)$order['totalAmount'];
                $order['totalItems'] = (int)$order['totalItems'];
                $order['createdAt'] = new DateTime($order['createdAt']);
                $order['updatedAt'] = new DateTime($order['updatedAt']);
                
                // Si no tiene userPhone, usar el del perfil
                if (empty($order['userPhone']) && !empty($order['userPhone_from_profile'])) {
                    $order['userPhone'] = $order['userPhone_from_profile'];
                }
                unset($order['userPhone_from_profile']);
                
                // Procesar items
                $order['items'] = json_decode($order['items'], true);
                foreach ($order['items'] as &$item) {
                    $item['precioUnitario'] = (float)$item['precioUnitario'];
                    $item['cantidad'] = (int)$item['cantidad'];
                }
            }
            
            sendResponse(true, $orders);
            
        // Obtener pedidos por estado
        case 'getOrdersByStatus':
            validateRequired($data, ['status']);
            
            $validStatuses = ['pendiente', 'en_proceso', 'completado', 'cancelado'];
            if (!in_array($data['status'], $validStatuses)) {
                sendResponse(false, null, 'Estado inválido');
            }
            
            $stmt = $pdo->prepare("
                SELECT p.*, 
                JSON_ARRAYAGG(
                    JSON_OBJECT(
                        'productId', pi.productId,
                        'nombre', pi.nombre,
                        'precioUnitario', pi.precioUnitario,
                        'cantidad', pi.cantidad
                    )
                ) as items
                FROM pedidos p
                LEFT JOIN pedido_items pi ON p.id = pi.pedido_id
                WHERE p.status = ?
                GROUP BY p.id ORDER BY p.createdAt DESC
            ");
            $stmt->execute([$data['status']]);
            $orders = $stmt->fetchAll();
            
            // Procesar datos
            foreach ($orders as &$order) {
                $order['totalAmount'] = (float)$order['totalAmount'];
                $order['totalItems'] = (int)$order['totalItems'];
                $order['createdAt'] = new DateTime($order['createdAt']);
                $order['updatedAt'] = new DateTime($order['updatedAt']);
                
                // Procesar items
                $order['items'] = json_decode($order['items'], true);
                foreach ($order['items'] as &$item) {
                    $item['precioUnitario'] = (float)$item['precioUnitario'];
                    $item['cantidad'] = (int)$item['cantidad'];
                }
            }
            
            sendResponse(true, $orders);
            
        default:
            sendResponse(false, null, 'Acción no válida');
    }
    
} catch (Exception $e) {
    sendResponse(false, null, 'Error del servidor: ' . $e->getMessage());
}
?>