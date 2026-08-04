<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Inventory / Stock Management System</title>
    <!-- Modern Font & Styling -->
    <link rel="stylesheet" href="/assets/css/style.css">
    <!-- Bootstrap Icons CDN -->
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <!-- Chart.js CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
</head>
<body>

    <div class="app-container">
        <!-- Sidebar Navigation -->
        <aside class="sidebar">
            <div class="brand-header">
                <div class="brand-logo"><i class="bi bi-box-seam"></i></div>
                <div class="brand-title">Inventory Pro</div>
            </div>

            <nav class="nav-menu">
                <div class="nav-section-title">Main Menu</div>
                <a class="nav-link active" data-tab="dashboard">
                    <i class="bi bi-grid-1x2"></i> Dashboard
                </a>
                <a class="nav-link" data-tab="products">
                    <i class="bi bi-box-seam"></i> Products
                </a>
                <a class="nav-link" data-tab="categories">
                    <i class="bi bi-tags"></i> Categories
                </a>
                <a class="nav-link" data-tab="suppliers">
                    <i class="bi bi-truck"></i> Suppliers
                </a>

                <div class="nav-section-title">Stock Movements</div>
                <a class="nav-link" data-tab="purchases">
                    <i class="bi bi-arrow-down-left-circle"></i> Stock In (Purchases)
                </a>
                <a class="nav-link" data-tab="sales">
                    <i class="bi bi-arrow-up-right-circle"></i> Stock Out (Sales)
                </a>
                <a class="nav-link" data-tab="adjustments">
                    <i class="bi bi-sliders"></i> Stock Adjustments
                </a>

                <div class="nav-section-title">Analytics & Admin</div>
                <a class="nav-link" data-tab="reports">
                    <i class="bi bi-bar-chart-line"></i> Reports & Analytics
                </a>
                <a class="nav-link" data-tab="users">
                    <i class="bi bi-people"></i> Manage Users
                </a>
                <a class="nav-link" data-tab="settings">
                    <i class="bi bi-gear"></i> Settings
                </a>
            </nav>

            <div class="user-footer">
                <div class="user-avatar">A</div>
                <div class="user-info">
                    <div class="user-name user-name-display">Admin User</div>
                    <div class="user-role user-role-display">Administrator</div>
                </div>
                <button class="btn-icon" title="Logout" onclick="App.logout()"><i class="bi bi-box-arrow-right"></i></button>
            </div>
        </aside>

        <!-- Main Body -->
        <main class="main-content">
            <!-- Top Navbar -->
            <header class="top-navbar">
                <div class="page-header-title">
                    <span id="page-title">Dashboard</span>
                </div>

                <div class="top-actions">
                    <div class="search-bar">
                        <i class="bi bi-search"></i>
                        <input type="text" id="global-search" placeholder="Search products, SKU...">
                    </div>
                    <button class="btn-primary-custom" onclick="App.showProductModal()"><i class="bi bi-plus-lg"></i> Quick Add Product</button>
                </div>
            </header>

            <!-- Dynamic Content Body Container -->
            <div class="content-body" id="view-container">
                <div style="display:flex; justify-content:center; align-items:center; height: 300px; color: var(--text-secondary);">
                    Loading system components...
                </div>
            </div>
        </main>
    </div>

    <!-- Application Controller -->
    <script src="/assets/js/app.js"></script>
</body>
</html>
