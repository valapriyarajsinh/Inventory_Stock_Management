-- ============================================================
-- Inventory Management System - Seed Data
-- Run AFTER schema.sql
-- ============================================================

USE `inventory_management`;

-- 1. USERS (password = bcrypt of 'password123')
INSERT INTO `users` (`name`, `email`, `password`, `role`, `phone`, `is_active`) VALUES
('Admin User', 'admin@inventory.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', '9876543210', 1),
('Rahul Sharma', 'rahul@inventory.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', '9876543211', 1),
('Priya Patel', 'priya@inventory.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', '9876543212', 1),
('Amit Kumar', 'amit@inventory.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'staff', '9876543213', 0);

-- 2. CATEGORIES
INSERT INTO `categories` (`name`, `slug`, `description`, `is_active`) VALUES
('Electronics', 'electronics', 'Electronic devices and components', 1),
('Furniture', 'furniture', 'Office and home furniture', 1),
('Stationery', 'stationery', 'Office stationery and supplies', 1),
('Clothing', 'clothing', 'Apparel and garments', 1),
('Food & Beverages', 'food-beverages', 'Packaged food items and drinks', 1),
('Hardware Tools', 'hardware-tools', 'Tools and hardware equipment', 1),
('Cleaning Supplies', 'cleaning-supplies', 'Cleaning products and materials', 1),
('Packaging', 'packaging', 'Boxes, tapes, and packaging materials', 1),
('Safety Equipment', 'safety-equipment', 'PPE and safety gear', 1),
('Electrical Parts', 'electrical-parts', 'Wires, switches, and electrical items', 1),
('Automobile Parts', 'automobile-parts', 'Vehicle spare parts and accessories', 1),
('Medical Supplies', 'medical-supplies', 'First aid and medical items', 1);

-- 3. SUPPLIERS
INSERT INTO `suppliers` (`name`, `contact_person`, `email`, `phone`, `address`, `city`, `state`, `country`, `postal_code`, `is_active`) VALUES
('TechVision India Pvt Ltd', 'Vikram Singh', 'vikram@techvision.in', '9111222333', '45 MG Road', 'Mumbai', 'Maharashtra', 'India', '400001', 1),
('FurniCraft Solutions', 'Neha Gupta', 'neha@furnicraft.in', '9222333444', '12 Industrial Area', 'Ahmedabad', 'Gujarat', 'India', '380015', 1),
('OfficeMart Supplies', 'Sanjay Mehta', 'sanjay@officemart.in', '9333444555', '78 Station Road', 'Pune', 'Maharashtra', 'India', '411001', 1),
('GreenPack Industries', 'Anita Joshi', 'anita@greenpack.in', '9444555666', '33 GIDC Estate', 'Vadodara', 'Gujarat', 'India', '390010', 1),
('SafeGuard Equipments', 'Rajesh Verma', 'rajesh@safeguard.in', '9555666777', '22 Sector 5', 'Delhi', 'Delhi', 'India', '110085', 1),
('PowerLine Electricals', 'Kiran Rao', 'kiran@powerline.in', '9666777888', '56 Anna Nagar', 'Chennai', 'Tamil Nadu', 'India', '600040', 1),
('MediCare Distributors', 'Pooja Sharma', 'pooja@medicare.in', '9777888999', '89 Civil Lines', 'Jaipur', 'Rajasthan', 'India', '302001', 1),
('AutoSpare Hub', 'Deepak Nair', 'deepak@autospare.in', '9888999000', '14 Jubilee Hills', 'Hyderabad', 'Telangana', 'India', '500033', 1);

-- 4. PRODUCTS (dummy stock across all categories)
INSERT INTO `products` (`name`, `sku`, `category_id`, `supplier_id`, `description`, `cost_price`, `selling_price`, `quantity`, `reorder_level`, `unit`, `is_active`) VALUES
-- Electronics (cat 1, supplier 1)
('Laptop Dell Inspiron 15', 'ELEC-001', 1, 1, '15.6 inch, 8GB RAM, 512GB SSD', 45000.00, 55000.00, 25, 5, 'pcs', 1),
('Wireless Mouse Logitech', 'ELEC-002', 1, 1, 'Bluetooth wireless mouse', 800.00, 1200.00, 150, 20, 'pcs', 1),
('USB-C Hub 7-in-1', 'ELEC-003', 1, 1, 'Multi-port USB-C adapter', 1500.00, 2200.00, 80, 15, 'pcs', 1),
('Monitor Samsung 24 inch', 'ELEC-004', 1, 1, 'Full HD IPS display', 12000.00, 15500.00, 18, 5, 'pcs', 1),
('Keyboard Mechanical RGB', 'ELEC-005', 1, 1, 'Cherry MX switches', 3500.00, 4800.00, 45, 10, 'pcs', 1),
-- Furniture (cat 2, supplier 2)
('Office Chair Ergonomic', 'FURN-001', 2, 2, 'Adjustable height, lumbar support', 8500.00, 12000.00, 30, 5, 'pcs', 1),
('Computer Desk 4ft', 'FURN-002', 2, 2, 'Wooden desk with cable management', 6000.00, 8500.00, 20, 5, 'pcs', 1),
('Filing Cabinet 3-Drawer', 'FURN-003', 2, 2, 'Steel filing cabinet with lock', 4500.00, 6200.00, 15, 3, 'pcs', 1),
('Bookshelf 5-Tier', 'FURN-004', 2, 2, 'Wooden bookshelf', 3500.00, 5000.00, 12, 3, 'pcs', 1),
-- Stationery (cat 3, supplier 3)
('A4 Paper Ream 500 Sheets', 'STAT-001', 3, 3, '75 GSM white paper', 250.00, 350.00, 500, 50, 'ream', 1),
('Ball Pen Pack (10 pcs)', 'STAT-002', 3, 3, 'Blue ink ball pens', 80.00, 120.00, 300, 30, 'pack', 1),
('Stapler Heavy Duty', 'STAT-003', 3, 3, 'Staples up to 50 sheets', 350.00, 500.00, 60, 10, 'pcs', 1),
('Whiteboard Marker Set', 'STAT-004', 3, 3, '4-color marker set', 180.00, 280.00, 100, 15, 'set', 1),
('Sticky Notes 3x3 (Pack)', 'STAT-005', 3, 3, 'Neon colors, 400 sheets', 120.00, 180.00, 200, 25, 'pack', 1),
-- Clothing (cat 4, supplier 3)
('Safety Vest Reflective', 'CLTH-001', 4, 5, 'High visibility vest', 250.00, 400.00, 100, 20, 'pcs', 1),
('Work Gloves Leather', 'CLTH-002', 4, 5, 'Heavy duty leather gloves', 300.00, 450.00, 80, 15, 'pair', 1),
('Rain Coat PVC', 'CLTH-003', 4, 5, 'Full length waterproof', 500.00, 750.00, 40, 10, 'pcs', 1),
-- Food & Beverages (cat 5, supplier 4)
('Tea Bags Box (100 pcs)', 'FOOD-001', 5, 4, 'Premium Assam tea bags', 200.00, 320.00, 60, 10, 'box', 1),
('Coffee Powder 500g', 'FOOD-002', 5, 4, 'Instant coffee', 350.00, 500.00, 45, 10, 'pack', 1),
('Biscuit Pack Assorted', 'FOOD-003', 5, 4, 'Mixed cream biscuits', 150.00, 220.00, 120, 20, 'pack', 1),
-- Hardware Tools (cat 6, supplier 4)
('Hammer Claw 16oz', 'TOOL-001', 6, 4, 'Steel head, rubber grip', 400.00, 600.00, 35, 5, 'pcs', 1),
('Screwdriver Set 8-in-1', 'TOOL-002', 6, 4, 'Multi-bit screwdriver', 350.00, 550.00, 50, 10, 'set', 1),
('Measuring Tape 5m', 'TOOL-003', 6, 4, 'Steel blade, auto-lock', 200.00, 320.00, 70, 10, 'pcs', 1),
('Drill Machine Cordless', 'TOOL-004', 6, 4, '12V with battery', 3500.00, 5000.00, 8, 3, 'pcs', 1),
-- Cleaning Supplies (cat 7, supplier 4)
('Floor Cleaner 1L', 'CLEN-001', 7, 4, 'Disinfectant floor cleaner', 120.00, 180.00, 90, 15, 'bottle', 1),
('Hand Sanitizer 500ml', 'CLEN-002', 7, 4, '70% alcohol sanitizer', 150.00, 250.00, 200, 30, 'bottle', 1),
('Mop Set Heavy Duty', 'CLEN-003', 7, 4, 'Spin mop with bucket', 800.00, 1200.00, 3, 5, 'set', 1),
-- Packaging (cat 8, supplier 4)
('Corrugated Box Large', 'PACK-001', 8, 4, '18x14x12 inches', 45.00, 75.00, 500, 50, 'pcs', 1),
('Bubble Wrap Roll 50m', 'PACK-002', 8, 4, '12 inch wide roll', 350.00, 550.00, 30, 5, 'roll', 1),
('Packing Tape 2 inch', 'PACK-003', 8, 4, 'Brown BOPP tape 65m', 60.00, 95.00, 250, 30, 'pcs', 1),
-- Safety Equipment (cat 9, supplier 5)
('Hard Hat Yellow', 'SAFE-001', 9, 5, 'ISI certified safety helmet', 350.00, 550.00, 40, 10, 'pcs', 1),
('Safety Goggles Clear', 'SAFE-002', 9, 5, 'Anti-fog safety glasses', 200.00, 320.00, 60, 10, 'pcs', 1),
('Fire Extinguisher 4kg', 'SAFE-003', 9, 5, 'ABC type dry powder', 1800.00, 2500.00, 10, 2, 'pcs', 1),
('First Aid Kit Basic', 'SAFE-004', 9, 5, '50-piece first aid kit', 600.00, 900.00, 20, 5, 'kit', 1),
-- Electrical Parts (cat 10, supplier 6)
('LED Bulb 9W (Pack of 5)', 'ELPT-001', 10, 6, 'Cool daylight, B22 base', 250.00, 400.00, 100, 15, 'pack', 1),
('Extension Board 4-Socket', 'ELPT-002', 10, 6, 'With surge protector', 450.00, 700.00, 55, 10, 'pcs', 1),
('Copper Wire 1.5mm 90m', 'ELPT-003', 10, 6, 'PVC insulated copper wire', 2800.00, 3600.00, 20, 5, 'coil', 1),
('MCB Switch 32A', 'ELPT-004', 10, 6, 'Single pole miniature breaker', 280.00, 420.00, 70, 10, 'pcs', 1),
-- Automobile Parts (cat 11, supplier 8)
('Engine Oil 5W-30 1L', 'AUTO-001', 11, 8, 'Fully synthetic engine oil', 550.00, 800.00, 60, 10, 'bottle', 1),
('Air Filter Universal', 'AUTO-002', 11, 8, 'High flow air filter', 400.00, 650.00, 35, 5, 'pcs', 1),
('Brake Pad Set Front', 'AUTO-003', 11, 8, 'Semi-metallic brake pads', 1200.00, 1800.00, 20, 5, 'set', 1),
('Spark Plug Iridium', 'AUTO-004', 11, 8, 'Long life iridium plug', 350.00, 550.00, 90, 15, 'pcs', 1),
-- Medical Supplies (cat 12, supplier 7)
('Face Mask N95 (Box 20)', 'MEDI-001', 12, 7, 'N95 respiratory mask', 400.00, 650.00, 75, 10, 'box', 1),
('Disposable Gloves (100)', 'MEDI-002', 12, 7, 'Nitrile powder-free gloves', 350.00, 550.00, 50, 10, 'box', 1),
('Digital Thermometer', 'MEDI-003', 12, 7, 'Infrared non-contact', 1200.00, 1800.00, 15, 5, 'pcs', 1),
('Bandage Roll 4 inch', 'MEDI-004', 12, 7, 'Cotton elastic bandage', 60.00, 100.00, 4, 20, 'pcs', 1);

-- 5. PURCHASE ORDERS
INSERT INTO `purchase_orders` (`reference_no`, `supplier_id`, `user_id`, `purchase_date`, `total_amount`, `status`, `notes`) VALUES
('PO-2026-001', 1, 1, '2026-07-01', 285000.00, 'received', 'Monthly electronics restock'),
('PO-2026-002', 2, 1, '2026-07-03', 180000.00, 'received', 'Office furniture order'),
('PO-2026-003', 3, 2, '2026-07-05', 45000.00, 'received', 'Stationery supplies Q3'),
('PO-2026-004', 4, 1, '2026-07-08', 32000.00, 'received', 'Packaging materials restock'),
('PO-2026-005', 5, 2, '2026-07-10', 28000.00, 'received', 'Safety equipment order'),
('PO-2026-006', 6, 1, '2026-07-12', 65000.00, 'pending', 'Electrical parts bulk order'),
('PO-2026-007', 7, 2, '2026-07-15', 18500.00, 'pending', 'Medical supplies restock'),
('PO-2026-008', 8, 1, '2026-07-18', 42000.00, 'cancelled', 'Auto parts - cancelled by supplier');

-- 6. PURCHASE ITEMS
INSERT INTO `purchase_items` (`purchase_order_id`, `product_id`, `quantity`, `unit_cost`, `total_cost`) VALUES
(1, 1, 5, 45000.00, 225000.00), (1, 2, 50, 800.00, 40000.00), (1, 3, 10, 1500.00, 15000.00), (1, 5, 10, 3500.00, 5000.00),
(2, 6, 10, 8500.00, 85000.00), (2, 7, 8, 6000.00, 48000.00), (2, 8, 5, 4500.00, 22500.00), (2, 9, 5, 3500.00, 17500.00),
(3, 10, 100, 250.00, 25000.00), (3, 11, 50, 80.00, 4000.00), (3, 12, 20, 350.00, 7000.00), (3, 14, 50, 120.00, 6000.00),
(4, 28, 200, 45.00, 9000.00), (4, 29, 10, 350.00, 3500.00), (4, 30, 100, 60.00, 6000.00),
(5, 31, 20, 350.00, 7000.00), (5, 32, 30, 200.00, 6000.00), (5, 33, 5, 1800.00, 9000.00), (5, 34, 10, 600.00, 6000.00),
(6, 35, 50, 250.00, 12500.00), (6, 36, 30, 450.00, 13500.00), (6, 37, 10, 2800.00, 28000.00),
(7, 43, 20, 400.00, 8000.00), (7, 44, 15, 350.00, 5250.00), (7, 45, 5, 1200.00, 6000.00);

-- 7. SALES ORDERS
INSERT INTO `sales_orders` (`reference_no`, `customer_name`, `customer_email`, `customer_phone`, `user_id`, `sale_date`, `total_amount`, `status`, `notes`) VALUES
('SO-2026-001', 'Reliance Office Supplies', 'purchase@reliance.com', '9100200300', 1, '2026-07-02', 165000.00, 'completed', 'Bulk laptop order'),
('SO-2026-002', 'ABC School Trust', 'admin@abcschool.edu', '9200300400', 2, '2026-07-04', 42000.00, 'completed', 'Furniture for new wing'),
('SO-2026-003', 'City Hospital', 'procurement@cityhospital.in', '9300400500', 1, '2026-07-06', 18500.00, 'completed', 'Medical supplies order'),
('SO-2026-004', 'BuildCon Pvt Ltd', 'stores@buildcon.in', '9400500600', 2, '2026-07-09', 22000.00, 'completed', 'Safety gear for site'),
('SO-2026-005', 'QuickServe Restaurant', 'manager@quickserve.in', '9500600700', 1, '2026-07-11', 8500.00, 'completed', 'Cleaning and food supplies'),
('SO-2026-006', 'TechStart Inc', 'ops@techstart.in', '9600700800', 2, '2026-07-14', 95000.00, 'pending', 'Electronics for new office'),
('SO-2026-007', 'Green Motors Garage', 'parts@greenmotors.in', '9700800900', 1, '2026-07-17', 35000.00, 'pending', 'Automobile spare parts'),
('SO-2026-008', 'HomeDecor Studio', 'buy@homedecor.in', '9800900100', 2, '2026-07-20', 12000.00, 'cancelled', 'Order cancelled by customer');

-- 8. SALE ITEMS
INSERT INTO `sale_items` (`sales_order_id`, `product_id`, `quantity`, `unit_price`, `total_price`) VALUES
(1, 1, 3, 55000.00, 165000.00),
(2, 6, 3, 12000.00, 36000.00), (2, 7, 1, 8500.00, 6000.00),
(3, 43, 10, 650.00, 6500.00), (3, 44, 10, 550.00, 5500.00), (3, 45, 3, 1800.00, 5400.00),
(4, 31, 10, 550.00, 5500.00), (4, 32, 15, 320.00, 4800.00), (4, 15, 20, 400.00, 8000.00), (4, 16, 10, 450.00, 3700.00),
(5, 25, 10, 180.00, 1800.00), (5, 26, 20, 250.00, 5000.00), (5, 18, 5, 320.00, 1600.00),
(6, 1, 1, 55000.00, 55000.00), (6, 4, 2, 15500.00, 31000.00), (6, 5, 2, 4800.00, 9600.00),
(7, 39, 20, 800.00, 16000.00), (7, 40, 10, 650.00, 6500.00), (7, 41, 5, 1800.00, 9000.00), (7, 42, 10, 550.00, 3500.00);

-- 9. STOCK ADJUSTMENTS
INSERT INTO `stock_adjustments` (`product_id`, `user_id`, `type`, `quantity`, `reason`, `adjustment_date`, `notes`) VALUES
(27, 1, 'subtraction', 2, 'Damaged in storage', '2026-07-05', 'Mop handles broken during storage'),
(46, 1, 'subtraction', 6, 'Expired stock removed', '2026-07-06', 'Bandages past expiry date'),
(2, 1, 'addition', 5, 'Customer return', '2026-07-08', 'Returned unused mice from SO-2026-001'),
(10, 1, 'subtraction', 10, 'Water damage', '2026-07-10', 'Paper damaged due to leak in warehouse'),
(33, 1, 'subtraction', 1, 'Quality check failure', '2026-07-12', 'Fire extinguisher pressure low'),
(24, 1, 'addition', 3, 'Found in audit', '2026-07-14', 'Drill machines found during stock audit'),
(19, 1, 'subtraction', 5, 'Expired stock', '2026-07-16', 'Coffee past best-before date');

-- 10. ACTIVITY LOGS
INSERT INTO `activity_logs` (`user_id`, `action`, `model_type`, `model_id`, `description`, `ip_address`) VALUES
(1, 'login', 'User', 1, 'Admin logged in', '127.0.0.1'),
(1, 'create', 'Product', 1, 'Created product: Laptop Dell Inspiron 15', '127.0.0.1'),
(1, 'create', 'PurchaseOrder', 1, 'Created purchase order PO-2026-001', '127.0.0.1'),
(2, 'create', 'SalesOrder', 2, 'Created sales order SO-2026-002', '127.0.0.1'),
(1, 'update', 'PurchaseOrder', 1, 'Updated PO-2026-001 status to received', '127.0.0.1'),
(1, 'create', 'StockAdjustment', 1, 'Stock adjustment: Mop Set -2 (Damaged)', '127.0.0.1'),
(2, 'login', 'User', 2, 'Staff Rahul logged in', '192.168.1.10'),
(1, 'update', 'Product', 24, 'Updated product: Drill Machine price', '127.0.0.1'),
(2, 'create', 'SalesOrder', 6, 'Created sales order SO-2026-006', '192.168.1.10'),
(1, 'delete', 'Category', NULL, 'Attempted to delete category (blocked)', '127.0.0.1');

-- 11. SETTINGS
INSERT INTO `settings` (`key`, `value`, `group`) VALUES
('company_name', 'Gohil Inventory Solutions', 'company'),
('company_email', 'info@gohilinventory.com', 'company'),
('company_phone', '9876543210', 'company'),
('company_address', '123 Business Park, Ahmedabad, Gujarat, India', 'company'),
('company_logo', 'logo.png', 'company'),
('currency', 'INR', 'system'),
('currency_symbol', '₹', 'system'),
('date_format', 'd-m-Y', 'system'),
('pagination_size', '15', 'system'),
('low_stock_threshold', '10', 'system'),
('timezone', 'Asia/Kolkata', 'system');

-- ============================================================
-- END OF SEED DATA
-- ============================================================
