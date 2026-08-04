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

// Handle GET: Fetch all products, single product, or search/filter
if ($method === 'GET') {
    $id = $_GET['id'] ?? null;
    if ($id) {
        $stmt = $db->prepare("
            SELECT p.*, c.name as category_name, s.name as supplier_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN suppliers s ON p.supplier_id = s.id
            WHERE p.id = ?
        ");
        $stmt->execute([$id]);
        $product = $stmt->fetch();
        if ($product) {
            echo json_encode(['success' => true, 'data' => $product]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Product not found']);
        }
        exit;
    }

    $search = trim($_GET['search'] ?? '');
    $category_id = $_GET['category_id'] ?? '';
    $supplier_id = $_GET['supplier_id'] ?? '';
    $status = $_GET['status'] ?? '';
    $low_stock = $_GET['low_stock'] ?? '';

    $where = ["1=1"];
    $params = [];

    if (!empty($search)) {
        $where[] = "(p.name LIKE ? OR p.sku LIKE ? OR p.description LIKE ?)";
        $searchTerm = "%{$search}%";
        $params[] = $searchTerm;
        $params[] = $searchTerm;
        $params[] = $searchTerm;
    }

    if (!empty($category_id)) {
        $where[] = "p.category_id = ?";
        $params[] = $category_id;
    }

    if (!empty($supplier_id)) {
        $where[] = "p.supplier_id = ?";
        $params[] = $supplier_id;
    }

    if ($status !== '') {
        $where[] = "p.is_active = ?";
        $params[] = $status;
    }

    if ($low_stock === '1') {
        $where[] = "p.quantity <= p.reorder_level";
    }

    $whereSql = implode(' AND ', $where);
    $query = "
        SELECT p.*, c.name as category_name, s.name as supplier_name
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE {$whereSql}
        ORDER BY p.id DESC
    ";

    $stmt = $db->prepare($query);
    $stmt->execute($params);
    $products = $stmt->fetchAll();

    echo json_encode([
        'success' => true,
        'count' => count($products),
        'data' => $products
    ]);
    exit;
}

// Handle POST: Create new product or Update via POST with _method=PUT
if ($method === 'POST') {
    $input = $_POST;
    if (empty($input)) {
        $input = json_decode(file_get_contents('php://input'), true) ?? [];
    }

    $isUpdate = isset($input['_method']) && strtoupper($input['_method']) === 'PUT';
    $id = $input['id'] ?? null;

    $name = trim($input['name'] ?? '');
    $sku = trim($input['sku'] ?? '');
    $category_id = $input['category_id'] ?? null;
    $supplier_id = !empty($input['supplier_id']) ? $input['supplier_id'] : null;
    $description = trim($input['description'] ?? '');
    $cost_price = (float)($input['cost_price'] ?? 0);
    $selling_price = (float)($input['selling_price'] ?? 0);
    $quantity = (int)($input['quantity'] ?? 0);
    $reorder_level = (int)($input['reorder_level'] ?? 10);
    $unit = trim($input['unit'] ?? 'pcs');
    $is_active = isset($input['is_active']) ? (int)$input['is_active'] : 1;

    if (empty($name) || empty($sku) || empty($category_id)) {
        echo json_encode(['success' => false, 'message' => 'Product Name, SKU, and Category are required']);
        exit;
    }

    // Check SKU unique
    if ($isUpdate) {
        $checkStmt = $db->prepare("SELECT id FROM products WHERE sku = ? AND id != ?");
        $checkStmt->execute([$sku, $id]);
    } else {
        $checkStmt = $db->prepare("SELECT id FROM products WHERE sku = ?");
        $checkStmt->execute([$sku]);
    }
    if ($checkStmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'SKU already exists. Please use a unique SKU.']);
        exit;
    }

    $imagePath = $input['existing_image'] ?? null;
    if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $uploadDir = __DIR__ . '/../public/assets/images/products/';
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0777, true);
        }
        $ext = pathinfo($_FILES['image']['name'], PATHINFO_EXTENSION);
        $filename = 'product_' . time() . '_' . rand(1000, 9999) . '.' . $ext;
        if (move_uploaded_file($_FILES['image']['tmp_name'], $uploadDir . $filename)) {
            $imagePath = $filename;
        }
    }

    if ($isUpdate && $id) {
        $stmt = $db->prepare("
            UPDATE products SET
                name = ?, sku = ?, category_id = ?, supplier_id = ?, description = ?,
                cost_price = ?, selling_price = ?, quantity = ?, reorder_level = ?,
                unit = ?, image = ?, is_active = ?
            WHERE id = ?
        ");
        $stmt->execute([
            $name, $sku, $category_id, $supplier_id, $description,
            $cost_price, $selling_price, $quantity, $reorder_level,
            $unit, $imagePath, $is_active, $id
        ]);
        $msg = 'Product updated successfully';
    } else {
        $stmt = $db->prepare("
            INSERT INTO products (name, sku, category_id, supplier_id, description, cost_price, selling_price, quantity, reorder_level, unit, image, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $name, $sku, $category_id, $supplier_id, $description,
            $cost_price, $selling_price, $quantity, $reorder_level,
            $unit, $imagePath, $is_active
        ]);
        $id = $db->lastInsertId();
        $msg = 'Product created successfully';
    }

    // Log Activity
    $userId = $_SESSION['user_id'] ?? 1;
    $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, ?, 'Product', ?, ?)");
    $logStmt->execute([$userId, $isUpdate ? 'update' : 'create', $id, "Product '{$name}' ({$sku})"]);

    echo json_encode(['success' => true, 'message' => $msg, 'id' => $id]);
    exit;
}

// Handle DELETE: Delete product
if ($method === 'DELETE') {
    $id = $_GET['id'] ?? null;
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = $input['id'] ?? null;
    }

    if (!$id) {
        echo json_encode(['success' => false, 'message' => 'Product ID is required']);
        exit;
    }

    // Check dependency in purchase or sale items
    $checkPo = $db->prepare("SELECT COUNT(*) FROM purchase_items WHERE product_id = ?");
    $checkPo->execute([$id]);
    if ($checkPo->fetchColumn() > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete product because it is linked to existing purchase orders.']);
        exit;
    }

    $checkSo = $db->prepare("SELECT COUNT(*) FROM sale_items WHERE product_id = ?");
    $checkSo->execute([$id]);
    if ($checkSo->fetchColumn() > 0) {
        echo json_encode(['success' => false, 'message' => 'Cannot delete product because it is linked to existing sales orders.']);
        exit;
    }

    $stmt = $db->prepare("DELETE FROM products WHERE id = ?");
    $stmt->execute([$id]);

    $userId = $_SESSION['user_id'] ?? 1;
    $logStmt = $db->prepare("INSERT INTO activity_logs (user_id, action, model_type, model_id, description) VALUES (?, 'delete', 'Product', ?, ?)");
    $logStmt->execute([$userId, $id, "Deleted product ID {$id}"]);

    echo json_encode(['success' => true, 'message' => 'Product deleted successfully']);
    exit;
}
