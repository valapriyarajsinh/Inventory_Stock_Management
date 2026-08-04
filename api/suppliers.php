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
        $stmt = $db->prepare("SELECT * FROM suppliers WHERE id = ?");
        $stmt->execute([$id]);
        $supplier = $stmt->fetch();
        echo json_encode(['success' => (bool)$supplier, 'data' => $supplier]);
        exit;
    }

    $suppliers = $db->query("
        SELECT s.*, COUNT(p.id) as products_count
        FROM suppliers s
        LEFT JOIN products p ON s.id = p.supplier_id
        GROUP BY s.id
        ORDER BY s.name ASC
    ")->fetchAll();

    echo json_encode(['success' => true, 'data' => $suppliers]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $id = $input['id'] ?? null;

    $name = trim($input['name'] ?? '');
    $contact_person = trim($input['contact_person'] ?? '');
    $email = trim($input['email'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $address = trim($input['address'] ?? '');
    $city = trim($input['city'] ?? '');
    $state = trim($input['state'] ?? '');
    $country = trim($input['country'] ?? 'India');
    $postal_code = trim($input['postal_code'] ?? '');
    $is_active = isset($input['is_active']) ? (int)$input['is_active'] : 1;

    if (empty($name)) {
        echo json_encode(['success' => false, 'message' => 'Supplier name is required']);
        exit;
    }

    if ($id) {
        $stmt = $db->prepare("
            UPDATE suppliers SET
                name = ?, contact_person = ?, email = ?, phone = ?, address = ?,
                city = ?, state = ?, country = ?, postal_code = ?, is_active = ?
            WHERE id = ?
        ");
        $stmt->execute([$name, $contact_person, $email, $phone, $address, $city, $state, $country, $postal_code, $is_active, $id]);
        $msg = 'Supplier updated successfully';
    } else {
        $stmt = $db->prepare("
            INSERT INTO suppliers (name, contact_person, email, phone, address, city, state, country, postal_code, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$name, $contact_person, $email, $phone, $address, $city, $state, $country, $postal_code, $is_active]);
        $id = $db->lastInsertId();
        $msg = 'Supplier created successfully';
    }

    echo json_encode(['success' => true, 'message' => $msg, 'id' => $id]);
    exit;
}

if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
    }

    $check = $db->prepare("SELECT COUNT(*) FROM purchase_orders WHERE supplier_id = ?");
    $check->execute([$id]);
    if ($check->fetchColumn() > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete supplier with linked purchase orders.']);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM suppliers WHERE id = ?");
    $stmt->execute([$id]);
    echo json_encode(['success' => true, 'message' => 'Supplier deleted successfully']);
    exit;
}
