<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

$db = Database::getConnection();
$type = $_GET['type'] ?? 'low_stock';

if ($type === 'low_stock') {
    $data = $db->query("
        SELECT p.*, c.name as category_name, s.name as supplier_name, (p.reorder_level - p.quantity) as deficit
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.quantity <= p.reorder_level AND p.is_active = 1
        ORDER BY deficit DESC
    ")->fetchAll();
    echo json_encode(['success' => true, 'title' => 'Low Stock Alert Report', 'data' => $data]);
    exit;
}

if ($type === 'stock_summary') {
    $data = $db->query("
        SELECT p.id, p.name, p.sku, c.name as category_name, s.name as supplier_name,
               p.cost_price, p.selling_price, p.quantity, p.unit,
               (p.quantity * p.cost_price) as total_cost_value,
               (p.quantity * p.selling_price) as total_selling_value
        FROM products p
        LEFT JOIN categories c ON p.category_id = c.id
        LEFT JOIN suppliers s ON p.supplier_id = s.id
        WHERE p.is_active = 1
        ORDER BY p.name ASC
    ")->fetchAll();
    echo json_encode(['success' => true, 'title' => 'Inventory Valuation Summary', 'data' => $data]);
    exit;
}

if ($type === 'sales') {
    $startDate = $_GET['start_date'] ?? date('Y-m-01');
    $endDate = $_GET['end_date'] ?? date('Y-m-d');

    $stmt = $db->prepare("
        SELECT so.*, u.name as user_name
        FROM sales_orders so
        JOIN users u ON so.user_id = u.id
        WHERE so.sale_date BETWEEN ? AND ?
        ORDER BY so.sale_date DESC
    ");
    $stmt->execute([$startDate, $endDate]);
    $data = $stmt->fetchAll();

    echo json_encode(['success' => true, 'title' => "Sales History ({$startDate} to {$endDate})", 'data' => $data]);
    exit;
}

if ($type === 'purchases') {
    $startDate = $_GET['start_date'] ?? date('Y-m-01');
    $endDate = $_GET['end_date'] ?? date('Y-m-d');

    $stmt = $db->prepare("
        SELECT po.*, s.name as supplier_name, u.name as user_name
        FROM purchase_orders po
        JOIN suppliers s ON po.supplier_id = s.id
        JOIN users u ON po.user_id = u.id
        WHERE po.purchase_date BETWEEN ? AND ?
        ORDER BY po.purchase_date DESC
    ");
    $stmt->execute([$startDate, $endDate]);
    $data = $stmt->fetchAll();

    echo json_encode(['success' => true, 'title' => "Purchase Orders History ({$startDate} to {$endDate})", 'data' => $data]);
    exit;
}

if ($type === 'profit_loss') {
    $totalSales = $db->query("SELECT SUM(total_amount) FROM sales_orders WHERE status = 'completed'")->fetchColumn() ?: 0;
    $totalPurchases = $db->query("SELECT SUM(total_amount) FROM purchase_orders WHERE status = 'received'")->fetchColumn() ?: 0;
    $inventoryValue = $db->query("SELECT SUM(quantity * cost_price) FROM products WHERE is_active = 1")->fetchColumn() ?: 0;

    $grossProfit = $totalSales - $totalPurchases;

    echo json_encode([
        'success' => true,
        'title' => 'Financial Summary',
        'data' => [
            'total_sales' => (float)$totalSales,
            'total_purchases' => (float)$totalPurchases,
            'current_inventory_value' => (float)$inventoryValue,
            'gross_profit' => (float)$grossProfit
        ]
    ]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unknown report type']);
