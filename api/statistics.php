<?php
// ==========================================
// ENDPOINTS PARA ESTADÍSTICAS
// ==========================================

require_once 'config.php';

$db = new Database();
$pdo = $db->getConnection();
$data = getPostData();
$action = $data['action'] ?? '';

try {
    switch ($action) {
        
        // Productos vendidos por mes
        case 'getProductsSoldByMonth':
            validateRequired($data, ['year', 'month']);
            
            $stmt = $pdo->prepare("
                SELECT COALESCE(SUM(pi.cantidad), 0) as total
                FROM pedidos p
                JOIN pedido_items pi ON p.id = pi.pedido_id
                WHERE p.status = 'completado'
                AND YEAR(p.createdAt) = ?
                AND MONTH(p.createdAt) = ?
            ");
            $stmt->execute([$data['year'], $data['month']]);
            $result = $stmt->fetch();
            
            sendResponse(true, (int)$result['total']);
            
        // Veterinarios registrados por mes
        case 'getVeterinariansRegisteredByMonth':
            validateRequired($data, ['year', 'month']);
            
            $stmt = $pdo->prepare("
                SELECT COUNT(*) as total
                FROM usuarios
                WHERE esveterinario = 1
                AND YEAR(createdAt) = ?
                AND MONTH(createdAt) = ?
            ");
            $stmt->execute([$data['year'], $data['month']]);
            $result = $stmt->fetch();
            
            sendResponse(true, (int)$result['total']);
            
        // Clientes registrados por mes
        case 'getClientsRegisteredByMonth':
            validateRequired($data, ['year', 'month']);
            
            $stmt = $pdo->prepare("
                SELECT COUNT(*) as total
                FROM usuarios
                WHERE escliente = 1
                AND YEAR(createdAt) = ?
                AND MONTH(createdAt) = ?
            ");
            $stmt->execute([$data['year'], $data['month']]);
            $result = $stmt->fetch();
            
            sendResponse(true, (int)$result['total']);
            
        // Estadísticas mensuales completas
        case 'getMonthlyStatistics':
            validateRequired($data, ['year', 'month']);
            
            // Usar procedimiento almacenado si existe, sino consultas individuales
            try {
                $stmt = $pdo->prepare("CALL GetMonthlyStatistics(?, ?)");
                $stmt->execute([$data['year'], $data['month']]);
                $result = $stmt->fetch();
                
                sendResponse(true, [
                    'productsSold' => (int)$result['productos_vendidos'],
                    'veterinariansRegistered' => (int)$result['veterinarios_registrados'],
                    'clientsRegistered' => (int)$result['clientes_registrados']
                ]);
                
            } catch (Exception $e) {
                // Fallback con consultas individuales
                $year = $data['year'];
                $month = $data['month'];
                
                // Productos vendidos
                $stmt = $pdo->prepare("
                    SELECT COALESCE(SUM(pi.cantidad), 0) as total
                    FROM pedidos p
                    JOIN pedido_items pi ON p.id = pi.pedido_id
                    WHERE p.status = 'completado'
                    AND YEAR(p.createdAt) = ? AND MONTH(p.createdAt) = ?
                ");
                $stmt->execute([$year, $month]);
                $productsSold = (int)$stmt->fetch()['total'];
                
                // Veterinarios registrados
                $stmt = $pdo->prepare("
                    SELECT COUNT(*) as total FROM usuarios
                    WHERE esveterinario = 1 
                    AND YEAR(createdAt) = ? AND MONTH(createdAt) = ?
                ");
                $stmt->execute([$year, $month]);
                $veterinariansRegistered = (int)$stmt->fetch()['total'];
                
                // Clientes registrados
                $stmt = $pdo->prepare("
                    SELECT COUNT(*) as total FROM usuarios
                    WHERE escliente = 1 
                    AND YEAR(createdAt) = ? AND MONTH(createdAt) = ?
                ");
                $stmt->execute([$year, $month]);
                $clientsRegistered = (int)$stmt->fetch()['total'];
                
                sendResponse(true, [
                    'productsSold' => $productsSold,
                    'veterinariansRegistered' => $veterinariansRegistered,
                    'clientsRegistered' => $clientsRegistered
                ]);
            }
            
        // Estadísticas de veterinario específico
        case 'getVeterinarianStatistics':
            validateRequired($data, ['veterinarianCode']);
            
            // Obtener pedidos completados con el código del veterinario
            $stmt = $pdo->prepare("
                SELECT p.userId, pi.cantidad, pi.productId
                FROM pedidos p
                JOIN pedido_items pi ON p.id = pi.pedido_id
                WHERE p.codigoVeterinario = ? AND p.status = 'completado'
            ");
            $stmt->execute([$data['veterinarianCode']]);
            $orderItems = $stmt->fetchAll();
            
            // Obtener comisiones de productos
            $stmt = $pdo->prepare("SELECT id, comision FROM productos");
            $stmt->execute();
            $productCommissions = [];
            while ($row = $stmt->fetch()) {
                $productCommissions[$row['id']] = (float)$row['comision'];
            }
            
            // Calcular estadísticas
            $uniqueClients = [];
            $totalProductsSold = 0;
            $totalCommission = 0;
            
            foreach ($orderItems as $item) {
                // Contar cliente único
                $uniqueClients[$item['userId']] = true;
                
                // Sumar productos vendidos
                $cantidad = (int)$item['cantidad'];
                $totalProductsSold += $cantidad;
                
                // Calcular comisión
                $productCommission = $productCommissions[$item['productId']] ?? 0;
                $totalCommission += $productCommission * $cantidad;
            }
            
            sendResponse(true, [
                'totalClients' => count($uniqueClients),
                'totalProductsSold' => $totalProductsSold,
                'totalCommission' => round($totalCommission, 2)
            ]);
            
        default:
            sendResponse(false, null, 'Acción no válida');
    }
    
} catch (Exception $e) {
    sendResponse(false, null, 'Error del servidor: ' . $e->getMessage());
}
?>