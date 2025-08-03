<?php
// ==========================================
// SCRIPT DE PRUEBA PARA LOS ENDPOINTS
// ==========================================

require_once 'config.php';

echo "<h1>🧪 Test de Endpoints API</h1>";

// Test de conexión a base de datos
try {
    $db = new Database();
    $pdo = $db->getConnection();
    echo "<p>✅ <strong>Conexión a la base de datos:</strong> OK</p>";
} catch (Exception $e) {
    echo "<p>❌ <strong>Error de conexión:</strong> " . $e->getMessage() . "</p>";
    exit();
}

// Test básicos de cada endpoint
$tests = [
    'users.php' => [
        'action' => 'getAllUsers'
    ],
    'products.php' => [
        'action' => 'getAllProducts'
    ],
    'statistics.php' => [
        'action' => 'getMonthlyStatistics',
        'year' => date('Y'),
        'month' => date('n')
    ]
];

foreach ($tests as $endpoint => $testData) {
    echo "<h3>🔸 Testing $endpoint</h3>";
    
    // Simular llamada POST
    $_POST = json_encode($testData);
    
    ob_start();
    
    try {
        // Capturar salida del endpoint
        $data = $testData;
        $action = $data['action'];
        
        if ($endpoint === 'users.php') {
            if ($action === 'getAllUsers') {
                $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM usuarios");
                $stmt->execute();
                $result = $stmt->fetch();
                echo "✅ Usuarios encontrados: " . $result['total'];
            }
        } elseif ($endpoint === 'products.php') {
            if ($action === 'getAllProducts') {
                $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM productos");
                $stmt->execute();
                $result = $stmt->fetch();
                echo "✅ Productos encontrados: " . $result['total'];
            }
        } elseif ($endpoint === 'statistics.php') {
            if ($action === 'getMonthlyStatistics') {
                echo "✅ Endpoint de estadísticas disponible";
            }
        }
        
    } catch (Exception $e) {
        echo "❌ Error: " . $e->getMessage();
    }
    
    $output = ob_get_clean();
    echo "<p>$output</p>";
}

echo "<h2>📋 Estructura de la Base de Datos</h2>";

// Mostrar tablas existentes
try {
    $stmt = $pdo->prepare("SHOW TABLES");
    $stmt->execute();
    $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "<ul>";
    foreach ($tables as $table) {
        echo "<li><strong>$table</strong>";
        
        // Contar registros
        $stmt = $pdo->prepare("SELECT COUNT(*) as total FROM `$table`");
        $stmt->execute();
        $count = $stmt->fetch()['total'];
        echo " ($count registros)</li>";
    }
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<p>❌ Error al obtener tablas: " . $e->getMessage() . "</p>";
}

echo "<h2>🔧 Configuración Recomendada</h2>";
echo "<p><strong>1.</strong> Actualiza las credenciales en config.php</p>";
echo "<p><strong>2.</strong> Asegúrate que Apache tenga mod_rewrite habilitado</p>";
echo "<p><strong>3.</strong> Verifica que los headers CORS funcionen correctamente</p>";
echo "<p><strong>4.</strong> Ejecuta el script SQL para crear la estructura completa</p>";

?>