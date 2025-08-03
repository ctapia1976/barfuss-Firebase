<?php
// ==========================================
// ENDPOINTS PARA GESTIÓN DE USUARIOS
// ==========================================

require_once 'config.php';

$db = new Database();
$pdo = $db->getConnection();
$data = getPostData();
$action = $data['action'] ?? '';

try {
    switch ($action) {
        
        // Crear usuario
        case 'createUser':
            validateRequired($data, ['uid', 'email']);
            
            $stmt = $pdo->prepare("
                INSERT INTO usuarios (id, uid, email, nombreCompleto, cedula, telefono, direccion, 
                codigoVeterinario, asesorAsignado, nombreAsesorAsignado, codigoAsesor, displayName, photoURL,
                esadministrador, esveterinario, escliente, esasesor, estadoAprobacion, primerLogin) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                email = VALUES(email),
                nombreCompleto = VALUES(nombreCompleto),
                updatedAt = CURRENT_TIMESTAMP
            ");
            
            $stmt->execute([
                $data['uid'],
                $data['uid'],
                $data['email'],
                $data['nombreCompleto'] ?? null,
                $data['cedula'] ?? null,
                $data['telefono'] ?? null,
                $data['direccion'] ?? null,
                $data['codigoVeterinario'] ?? null,
                $data['asesorAsignado'] ?? null,
                $data['nombreAsesorAsignado'] ?? null,
                $data['codigoAsesor'] ?? null,
                $data['displayName'] ?? null,
                $data['photoURL'] ?? null,
                $data['esadministrador'] ?? false,
                $data['esveterinario'] ?? false,
                $data['escliente'] ?? true,
                $data['esasesor'] ?? false,
                $data['estadoAprobacion'] ?? 'pendiente',
                $data['primerLogin'] ?? false
            ]);
            
            sendResponse(true);
            
        // Obtener usuario por ID
        case 'getUserById':
            validateRequired($data, ['uid']);
            
            $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE uid = ?");
            $stmt->execute([$data['uid']]);
            $user = $stmt->fetch();
            
            if ($user) {
                // Convertir campos boolean
                $user['esadministrador'] = (bool)$user['esadministrador'];
                $user['esveterinario'] = (bool)$user['esveterinario'];
                $user['escliente'] = (bool)$user['escliente'];
                $user['esasesor'] = (bool)$user['esasesor'];
                $user['primerLogin'] = (bool)$user['primerLogin'];
                
                // Convertir fechas
                $user['createdAt'] = new DateTime($user['createdAt']);
                $user['updatedAt'] = new DateTime($user['updatedAt']);
                
                sendResponse(true, $user);
            } else {
                sendResponse(true, null);
            }
            
        // Actualizar perfil de usuario
        case 'updateUserProfile':
            validateRequired($data, ['uid']);
            
            $updateFields = [];
            $params = [];
            
            $allowedFields = ['nombreCompleto', 'cedula', 'telefono', 'direccion', 
                            'codigoVeterinario', 'asesorAsignado', 'nombreAsesorAsignado', 
                            'codigoAsesor', 'primerLogin'];
            
            foreach ($allowedFields as $field) {
                if (isset($data[$field])) {
                    $updateFields[] = "$field = ?";
                    $params[] = $data[$field];
                }
            }
            
            if (empty($updateFields)) {
                sendResponse(false, null, 'No hay campos para actualizar');
            }
            
            $params[] = $data['uid'];
            $sql = "UPDATE usuarios SET " . implode(', ', $updateFields) . ", updatedAt = CURRENT_TIMESTAMP WHERE uid = ?";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            
            sendResponse(true);
            
        // Obtener todos los usuarios
        case 'getAllUsers':
            $stmt = $pdo->prepare("SELECT * FROM usuarios ORDER BY createdAt DESC");
            $stmt->execute();
            $users = $stmt->fetchAll();
            
            // Convertir campos boolean y fechas
            foreach ($users as &$user) {
                $user['esadministrador'] = (bool)$user['esadministrador'];
                $user['esveterinario'] = (bool)$user['esveterinario'];
                $user['escliente'] = (bool)$user['escliente'];
                $user['esasesor'] = (bool)$user['esasesor'];
                $user['primerLogin'] = (bool)$user['primerLogin'];
                $user['createdAt'] = new DateTime($user['createdAt']);
                $user['updatedAt'] = new DateTime($user['updatedAt']);
            }
            
            sendResponse(true, $users);
            
        // Actualizar rol de usuario
        case 'updateUserRole':
            validateRequired($data, ['uid']);
            
            $updateFields = [];
            $params = [];
            
            $roleFields = ['esadministrador', 'esveterinario', 'escliente', 'esasesor', 'estadoAprobacion'];
            
            foreach ($roleFields as $field) {
                if (isset($data[$field])) {
                    $updateFields[] = "$field = ?";
                    $params[] = $data[$field];
                }
            }
            
            if (empty($updateFields)) {
                sendResponse(false, null, 'No hay roles para actualizar');
            }
            
            $params[] = $data['uid'];
            $sql = "UPDATE usuarios SET " . implode(', ', $updateFields) . ", updatedAt = CURRENT_TIMESTAMP WHERE uid = ?";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            
            sendResponse(true);
            
        // Aprobar veterinario
        case 'approveVeterinarian':
            validateRequired($data, ['uid']);
            
            $stmt = $pdo->prepare("UPDATE usuarios SET estadoAprobacion = 'aprobado', updatedAt = CURRENT_TIMESTAMP WHERE uid = ?");
            $stmt->execute([$data['uid']]);
            
            sendResponse(true);
            
        // Obtener veterinarios pendientes
        case 'getPendingVeterinarians':
            $stmt = $pdo->prepare("
                SELECT * FROM usuarios 
                WHERE esveterinario = 1 AND (estadoAprobacion IS NULL OR estadoAprobacion = 'pendiente')
                ORDER BY createdAt DESC
            ");
            $stmt->execute();
            $users = $stmt->fetchAll();
            
            // Convertir campos boolean y fechas
            foreach ($users as &$user) {
                $user['esadministrador'] = (bool)$user['esadministrador'];
                $user['esveterinario'] = (bool)$user['esveterinario'];
                $user['escliente'] = (bool)$user['escliente'];
                $user['esasesor'] = (bool)$user['esasesor'];
                $user['primerLogin'] = (bool)$user['primerLogin'];
                $user['createdAt'] = new DateTime($user['createdAt']);
                $user['updatedAt'] = new DateTime($user['updatedAt']);
            }
            
            sendResponse(true, $users);
            
        // Obtener usuarios por rol
        case 'getUsersByRole':
            validateRequired($data, ['role']);
            
            $validRoles = ['esadministrador', 'esveterinario', 'escliente', 'esasesor'];
            if (!in_array($data['role'], $validRoles)) {
                sendResponse(false, null, 'Rol inválido');
            }
            
            $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE {$data['role']} = 1 ORDER BY createdAt DESC");
            $stmt->execute();
            $users = $stmt->fetchAll();
            
            // Convertir campos boolean y fechas
            foreach ($users as &$user) {
                $user['esadministrador'] = (bool)$user['esadministrador'];
                $user['esveterinario'] = (bool)$user['esveterinario'];
                $user['escliente'] = (bool)$user['escliente'];
                $user['esasesor'] = (bool)$user['esasesor'];
                $user['primerLogin'] = (bool)$user['primerLogin'];
                $user['createdAt'] = new DateTime($user['createdAt']);
                $user['updatedAt'] = new DateTime($user['updatedAt']);
            }
            
            sendResponse(true, $users);
            
        default:
            sendResponse(false, null, 'Acción no válida');
    }
    
} catch (Exception $e) {
    sendResponse(false, null, 'Error del servidor: ' . $e->getMessage());
}
?>