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
    $adjustments = $db->query("
        SELECT sa.*, p.name as product_name, p.sku, u.name as user_name
        FROM stock_adjustments sa
        JOIN products p ON sa.product_id = p.id
        JOIN users u ON sa.user_id = u.id
        ORDER BY sa.id DESC
    ")->fetchAll();

    echo json_encode(['success' => true, 'data' => $adjustments]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $product_id = $input['product_id'] ?? null;
    $type = $input['type'] ?? ''; // addition or subtraction
    $quantity = (int)($input['quantity'] ?? 0);
    $reason = trim($input['reason'] ?? '');
    $notes = trim($input['notes'] ?? '');
    $adjustment_date = $input['adjustment_date'] ?? date('Y-m-d');

    if (empty($product_id) || empty($type) || $quantity <= 0 || empty($reason)) {
        echo json_encode(['success' => false, 'message' => 'Product, Adjustment Type, valid Quantity, and Reason are required']);
        exit;
    }

    $db->beginTransaction();
    try {
        $pStmt = $db->prepare("SELECT name, quantity FROM products WHERE id = ? FOR UPDATE");
        $pStmt->execute([$product_id]);
        $prod = $pStmt->fetch();

        if (!$prod) {
            throw new Exception("Product not found");
        }

        if ($type === 'subtraction' && $prod['quantity'] < $quantity) {
            throw new Exception("Cannot subtract {$quantity} units. Current stock is only {$prod['quantity']}.");
        }

        $newQty = ($type === 'addition') ? ($prod['quantity'] + $quantity) : ($prod['quantity'] - $quantity);

        $updateStmt = $db->prepare("UPDATE products SET quantity = ? WHERE id = ?");
        $updateStmt->execute([$newQty, $product_id]);

        $userId = $_SESSION['user_id'] ?? 1;
        $adjStmt = $db->prepare("
            INSERT INTO stock_adjustments (product_id, user_id, type, quantity, reason, adjustment_date, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $adjStmt->execute([$product_id, $userId, $type, $quantity, $reason, $adjustment_date, $notes]);
        $adjId = $db->lastInsertId();

        // Audit Log
        $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'stock_adjustment', 'Product', ?, ?)");
        $logStmt->execute([$userId, $product_id, "Stock adjustment for '{$prod['name']}': {$type} {$quantity} units ({$reason})"]);

        $db->commit();
        echo json_encode(['success' => true, 'message' => "Stock adjusted successfully. New stock: {$newQty}", 'new_stock' => $newQty]);
    } catch (Exception $e) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit;
}
