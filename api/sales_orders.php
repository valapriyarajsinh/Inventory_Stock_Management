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
            SELECT so.*, u.name as user_name
            FROM sales_orders so
            JOIN users u ON so.user_id = u.id
            WHERE so.id = ?
        ");
        $stmt->execute([$id]);
        $order = $stmt->fetch();

        if ($order) {
            $itemsStmt = $db->prepare("
                SELECT si.*, p.name as product_name, p.sku, p.unit, p.quantity as current_stock
                FROM sale_items si
                JOIN products p ON si.product_id = p.id
                WHERE si.sales_order_id = ?
            ");
            $itemsStmt->execute([$id]);
            $order['items'] = $itemsStmt->fetchAll();
            echo json_encode(['success' => true, 'data' => $order]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Sales order not found']);
        }
        exit;
    }

    $orders = $db->query("
        SELECT so.*, u.name as user_name, COUNT(si.id) as items_count
        FROM sales_orders so
        JOIN users u ON so.user_id = u.id
        LEFT JOIN sale_items si ON so.id = si.sales_order_id
        GROUP BY so.id
        ORDER BY so.id DESC
    ")->fetchAll();

    echo json_encode(['success' => true, 'data' => $orders]);
    exit;
}

if ($method === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
    $action = $input['action'] ?? '';

    // Action 1: Update Status (e.g. mark as completed or cancelled)
    if ($action === 'update_status') {
        $id = $input['id'] ?? null;
        $newStatus = $input['status'] ?? '';

        if (!$id || !in_array($newStatus, ['pending', 'completed', 'cancelled'])) {
            echo json_encode(['success' => false, 'message' => 'Invalid order ID or status']);
            exit;
        }

        $db->beginTransaction();
        try {
            $stmt = $db->prepare("SELECT * FROM sales_orders WHERE id = ? FOR UPDATE");
            $stmt->execute([$id]);
            $so = $stmt->fetch();

            if (!$so) {
                throw new Exception("Sales order not found");
            }

            $currentStatus = $so['status'];
            if ($currentStatus === $newStatus) {
                $db->rollBack();
                echo json_encode(['success' => true, 'message' => 'Status is already ' . $newStatus]);
                exit;
            }

            // If transitioning to COMPLETED -> Validate stock & Deduct stock
            if ($newStatus === 'completed' && $currentStatus !== 'completed') {
                $itemsStmt = $db->prepare("
                    SELECT si.product_id, si.quantity, p.name, p.quantity as current_stock
                    FROM sale_items si
                    JOIN products p ON si.product_id = p.id
                    WHERE si.sales_order_id = ?
                ");
                $itemsStmt->execute([$id]);
                $items = $itemsStmt->fetchAll();

                foreach ($items as $item) {
                    if ($item['current_stock'] < $item['quantity']) {
                        throw new Exception("Insufficient stock for product '{$item['name']}'. Available: {$item['current_stock']}, Requested: {$item['quantity']}");
                    }
                }

                foreach ($items as $item) {
                    $updateStock = $db->prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?");
                    $updateStock->execute([$item['quantity'], $item['product_id']]);
                }
            }

            // If changing FROM completed TO cancelled -> Re-add stock
            if ($currentStatus === 'completed' && $newStatus === 'cancelled') {
                $itemsStmt = $db->prepare("SELECT product_id, quantity FROM sale_items WHERE sales_order_id = ?");
                $itemsStmt->execute([$id]);
                $items = $itemsStmt->fetchAll();

                foreach ($items as $item) {
                    $updateStock = $db->prepare("UPDATE products SET quantity = quantity + ? WHERE id = ?");
                    $updateStock->execute([$item['quantity'], $item['product_id']]);
                }
            }

            $updateSo = $db->prepare("UPDATE sales_orders SET status = ? WHERE id = ?");
            $updateSo->execute([$newStatus, $id]);

            $userId = $_SESSION['user_id'] ?? 1;
            $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'update_status', 'SalesOrder', ?, ?)");
            $logStmt->execute([$userId, $id, "Updated Sales Order {$so['reference_no']} status to {$newStatus}"]);

            $db->commit();
            echo json_encode(['success' => true, 'message' => "Sales order status updated to {$newStatus}"]);
        } catch (Exception $e) {
            $db->rollBack();
            echo json_encode(['success' => false, 'message' => $e->getMessage()]);
        }
        exit;
    }

    // Action 2: Create new Sales Order
    $customer_name = trim($input['customer_name'] ?? '');
    $customer_email = trim($input['customer_email'] ?? '');
    $customer_phone = trim($input['customer_phone'] ?? '');
    $sale_date = $input['sale_date'] ?? date('Y-m-d');
    $status = $input['status'] ?? 'completed'; // default to completed for fast POS/Stock out
    $notes = trim($input['notes'] ?? '');
    $items = $input['items'] ?? [];

    if (empty($customer_name) || empty($items)) {
        echo json_encode(['success' => false, 'message' => 'Customer name and at least one product item are required']);
        exit;
    }

    $db->beginTransaction();
    try {
        // Check stock for all items
        foreach ($items as $item) {
            $pStmt = $db->prepare("SELECT name, quantity FROM products WHERE id = ?");
            $pStmt->execute([$item['product_id']]);
            $prod = $pStmt->fetch();
            if (!$prod) {
                throw new Exception("Product ID {$item['product_id']} not found");
            }
            if ($status === 'completed' && $prod['quantity'] < $item['quantity']) {
                throw new Exception("Insufficient stock for '{$prod['name']}'. Available: {$prod['quantity']}, Requested: {$item['quantity']}");
            }
        }

        $refNo = 'SO-' . date('Ymd') . '-' . rand(100, 999);
        $totalAmount = 0;

        foreach ($items as $item) {
            $totalAmount += ($item['quantity'] * $item['unit_price']);
        }

        $userId = $_SESSION['user_id'] ?? 1;
        $soStmt = $db->prepare("
            INSERT INTO sales_orders (reference_no, customer_name, customer_email, customer_phone, user_id, sale_date, total_amount, status, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $soStmt->execute([$refNo, $customer_name, $customer_email, $customer_phone, $userId, $sale_date, $totalAmount, $status, $notes]);
        $soId = $db->lastInsertId();

        $itemStmt = $db->prepare("
            INSERT INTO sale_items (sales_order_id, product_id, quantity, unit_price, total_price)
            VALUES (?, ?, ?, ?, ?)
        ");

        foreach ($items as $item) {
            $qty = (int)$item['quantity'];
            $price = (float)$item['unit_price'];
            $total = $qty * $price;
            $itemStmt->execute([$soId, $item['product_id'], $qty, $price, $total]);

            // If status completed, deduct stock
            if ($status === 'completed') {
                $deductStmt = $db->prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?");
                $deductStmt->execute([$qty, $item['product_id']]);
            }
        }

        // Audit Log
        $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'create', 'SalesOrder', ?, ?)");
        $logStmt->execute([$userId, $soId, "Created sales order {$refNo} for customer {$customer_name} total ₹{$totalAmount}"]);

        $db->commit();
        echo json_encode(['success' => true, 'message' => 'Sales Order created successfully', 'reference_no' => $refNo]);
    } catch (Exception $e) {
        $db->rollBack();
        echo json_encode(['success' => false, 'message' => $e->getMessage()]);
    }
    exit;
}
