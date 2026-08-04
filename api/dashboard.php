<?php
header('Content-Type: application/json');
require_once __DIR__ . '/../config/database.php';

$db = Database::getConnection();

// Summary statistics
$totalProducts = $db->query("SELECT COUNT(*) FROM products WHERE is_active = 1")->fetchColumn();
$totalCategories = $db->query("SELECT COUNT(*) FROM categories WHERE is_active = 1")->fetchColumn();
$totalSuppliers = $db->query("SELECT COUNT(*) FROM suppliers WHERE is_active = 1")->fetchColumn();
$lowStockCount = $db->query("SELECT COUNT(*) FROM products WHERE quantity <= reorder_level AND is_active = 1")->fetchColumn();

// Stock Valuation
$totalStockValue = $db->query("SELECT SUM(quantity * cost_price) FROM products WHERE is_active = 1")->fetchColumn() ?: 0;
$totalSalesRevenue = $db->query("SELECT SUM(total_amount) FROM sales_orders WHERE status = 'completed'")->fetchColumn() ?: 0;
$totalPurchaseCost = $db->query("SELECT SUM(total_amount) FROM purchase_orders WHERE status = 'received'")->fetchColumn() ?: 0;

// Low Stock Alert Products
$lowStockProducts = $db->query("
    SELECT p.id, p.name, p.sku, p.quantity, p.reorder_level, p.unit, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.quantity <= p.reorder_level AND p.is_active = 1
    ORDER BY p.quantity ASC
    LIMIT 10
")->fetchAll();

// Recent Purchase Orders
$recentPurchases = $db->query("
    SELECT po.id, po.reference_no, po.purchase_date, po.total_amount, po.status, s.name as supplier_name
    FROM purchase_orders po
    JOIN suppliers s ON po.supplier_id = s.id
    ORDER BY po.created_at DESC
    LIMIT 5
")->fetchAll();

// Recent Sales Orders
$recentSales = $db->query("
    SELECT id, reference_no, customer_name, sale_date, total_amount, status
    FROM sales_orders
    ORDER BY created_at DESC
    LIMIT 5
")->fetchAll();

// Chart 1: Stock Quantity by Category
$categoryChartData = $db->query("
    SELECT c.name, SUM(p.quantity) as total_qty
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id AND p.is_active = 1
    WHERE c.is_active = 1
    GROUP BY c.id, c.name
    HAVING total_qty > 0
    ORDER BY total_qty DESC
")->fetchAll();

// Chart 2: Recent Activity Audit Trail
$activities = $db->query("
    SELECT a.*, u.name as user_name
    FROM activity_logs a
    LEFT JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
    LIMIT 8
")->fetchAll();

echo json_encode([
    'success' => true,
    'stats' => [
        'total_products' => (int)$totalProducts,
        'total_categories' => (int)$totalCategories,
        'total_suppliers' => (int)$totalSuppliers,
        'low_stock_count' => (int)$lowStockCount,
        'total_stock_value' => (float)$totalStockValue,
        'total_sales_revenue' => (float)$totalSalesRevenue,
        'total_purchase_cost' => (float)$totalPurchaseCost
    ],
    'low_stock_products' => $lowStockProducts,
    'recent_purchases' => $recentPurchases,
    'recent_sales' => $recentSales,
    'category_chart' => $categoryChartData,
    'activities' => $activities
]);
