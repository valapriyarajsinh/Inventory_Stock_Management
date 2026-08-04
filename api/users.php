<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized access']);
    exit;
}

$db = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $db->prepare("SELECT id, name, email, role, phone, is_active, created_at FROM users WHERE id = ?");
        $stmt->execute([$id]);
        $user = $stmt->fetch();
        echo json_encode(['success' => (bool)$user, 'data' => $user]);
        exit;
    }

    $users = $db->query("SELECT id, name, email, role, phone, is_active, created_at FROM users ORDER BY id ASC")->fetchAll();
    echo json_encode(['success' => true, 'data' => $users]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $id = $input['id'] ?? null;
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $role = $input['role'] ?? 'staff';
    $phone = trim($input['phone'] ?? '');
    $password = trim($input['password'] ?? '');
    $is_active = isset($input['is_active']) ? (int)$input['is_active'] : 1;

    if (empty($name) || empty($email)) {
        echo json_encode(['success' => false, 'message' => 'Name and Email are required']);
        exit;
    }

    if ($id) {
        if (!empty($password)) {
            $hashed = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $db->prepare("UPDATE users SET name = ?, email = ?, role = ?, phone = ?, password = ?, is_active = ? WHERE id = ?");
            $stmt->execute([$name, $email, $role, $phone, $hashed, $is_active, $id]);
        } else {
            $stmt = $db->prepare("UPDATE users SET name = ?, email = ?, role = ?, phone = ?, is_active = ? WHERE id = ?");
            $stmt->execute([$name, $email, $role, $phone, $is_active, $id]);
        }
        $msg = 'User updated successfully';
    } else {
        if (empty($password)) {
            $password = 'password123';
        }
        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $db->prepare("INSERT INTO users (name, email, password, role, phone, is_active) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$name, $email, $hashed, $role, $phone, $is_active]);
        $id = $db->lastInsertId();
        $msg = 'User created successfully';
    }

    echo json_encode(['success' => true, 'message' => $msg, 'id' => $id]);
    exit;
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if ($id == 1) {
        echo json_encode(['success' => false, 'message' => 'Primary admin user cannot be deleted']);
        exit;
    }
    $stmt = $db->prepare("DELETE FROM users WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
    exit;
}
