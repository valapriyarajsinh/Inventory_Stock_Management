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
        $stmt = $db->prepare("
            SELECT po.*, s.name as supplier_name, s.email as supplier_email, u.name as user_name
            FROM purchase_orders po
            JOIN suppliers s ON po.supplier_id = s.id
            JOIN users u ON po.user_id = u.id
            WHERE po.id = ?
        ");
        $stmt->execute([$id]);
        $order = $stmt->fetch();

        if ($order) {
            $itemsStmt = $db->prepare("
                SELECT pi.*, p.name as product_name, p.sku, p.unit
                FROM purchase_items pi
                JOIN products p ON pi.product_id = p.id
                WHERE pi.purchase_order_id = ?
            ");
            $itemsStmt->execute([$id]);
            $order['items'] = $itemsStmt->fetchAll();
            echo json_encode(['success' => true, 'data' => $order]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Purchase order not found']);
        }
        exit;
    }

    $orders = $db->query("
        SELECT po.*, s.name as supplier_name, u.name as user_name, COUNT(pi.id) as items_count
        FROM purchase_orders po
        JOIN suppliers s ON po.supplier_id = s.id
        JOIN users u ON po.user_id = u.id
        LEFT JOIN purchase_items pi ON po.id = pi.purchase_order_id
        GROUP BY po.id
        ORDER BY po.id DESC
    ")->fetchAll();

    echo json_encode(['success' => true, 'data' => $orders]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $action = $input['action'] ?? '';

    // Action 1: Update Status (e.g. mark as received or cancelled)
    if ($action === 'update_status') {
        $id = $input['id'] ?? null;
        $newStatus = $input['status'] ?? '';

        if (!$id || !in_array($newStatus, ['pending', 'received', 'cancelled'])) {
            echo json_encode(['success' => false, 'message' => 'Invalid order ID or status']);
            exit;
        }

        $db->beginTransaction();
        try {
            $stmt = $db->prepare("SELECT * FROM purchase_orders WHERE id = ? FOR UPDATE");
            $stmt->execute([$id]);
            $po = $stmt->fetch();

            if (!$po) {
                throw new Exception("Purchase order not found");
            }

            $currentStatus = $po['status'];
            if ($currentStatus === $newStatus) {
                $db->rollBack();
                echo json_encode(['success' => true, 'message' => 'Status is already ' . $newStatus]);
                exit;
            }

            // If transitioning to RECEIVED -> Increment stock
            if ($newStatus === 'received' && $currentStatus !== 'received') {
                $itemsStmt = $db->prepare("SELECT product_id, quantity FROM purchase_items WHERE purchase_order_id = ?");
                $itemsStmt->execute([$id]);
                $items = $itemsStmt->fetchAll();

                foreach ($items as $item) {
                    $updateStock = $db->prepare("UPDATE products SET quantity = quantity + ? WHERE id = ?");
                    $updateStock->execute([$item['quantity'], $item['product_id']]);
                }
            }

            // If changing FROM received TO cancelled -> Rollback stock
            if ($currentStatus === 'received' && $newStatus === 'cancelled') {
                $itemsStmt = $db->prepare("SELECT product_id, quantity FROM purchase_items WHERE purchase_order_id = ?");
                $itemsStmt->execute([$id]);
                $items = $itemsStmt->fetchAll();

                foreach ($items as $item) {
                    $updateStock = $db->prepare("UPDATE products SET quantity = GREATEST(0, quantity - ?) WHERE id = ?");
                    $updateStock->execute([$item['quantity'], $item['product_id']]);
                }
            }

            $updatePo = $db->prepare("UPDATE purchase_orders SET status = ? WHERE id = ?");
            $updatePo->execute([$newStatus, $id]);

            // Audit log
            $userId = $_SESSION['user_id'] ?? 1;
            $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'update_status', 'PurchaseOrder', ?, ?)");
            $logStmt->execute([$userId, $id, "Updated PO {$po['reference_no']} status to {$newStatus}"]);

            $db->commit();
            echo json_encode(['success' => true, 'message' => "Purchase order status updated to {$newStatus}"]);
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        exit;
    }

    // Action 2: Create new Purchase Order
    $supplier_id = $input['supplier_id'] ?? null;
    $purchase_date = $input['purchase_date'] ?? date('Y-m-d');
    $status = $input['status'] ?? 'pending';
    $notes = trim($input['notes'] ?? '');
    $items = $input['items'] ?? [];

    if (empty($supplier_id) || empty($items)) {
        echo json_encode(['success' => false, 'message' => 'Supplier and at least one item are required']);
        exit;
    }

    $db->beginTransaction();
    try {
        $refNo = 'PO-' . date('Ymd') . '-' . rand(100, 999);
        $totalAmount = 0;

        foreach ($items as $item) {
            $totalAmount += ($item['quantity'] * $item['unit_cost']);
        }

        $userId = $_SESSION['user_id'] ?? 1;
        $poStmt = $db->prepare("
            INSERT INTO purchase_orders (reference_no, supplier_id, user_id, purchase_date, total_amount, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ");
        $poStmt->execute([$refNo, $supplier_id, $userId, $purchase_date, $totalAmount, $status, $notes]);
        $poId = $db->lastInsertId();

        $itemStmt = $db->prepare("
            INSERT INTO purchase_items (purchase_order_id, product_id, quantity, unit_cost, total_cost)
            VALUES (?, ?, ?, ?, ?)
        ");

        foreach ($items as $item) {
            $qty = (int)$item['quantity'];
            $cost = (float)$item['unit_cost'];
            $total = $qty * $cost;
            $itemStmt->execute([$poId, $item['product_id'], $qty, $cost, $total]);

            // If order status is RECEIVED immediately upon creation, update stock
            if ($status === 'received') {
                $stockStmt = $db->prepare("UPDATE products SET quantity = quantity + ? WHERE id = ?");
                $stockStmt->execute([$qty, $item['product_id']]);
            }
        }

        // Audit Log
        $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'create', 'PurchaseOrder', ?, ?)");
        $logStmt->execute([$userId, $poId, "Created purchase order {$refNo} for ₹{$totalAmount}"]);

        $db->commit();
        echo json_encode(['success' => true, 'message' => 'Purchase Order created successfully', 'reference_no' => $refNo]);
    } catch (Exception $e) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit;
}
