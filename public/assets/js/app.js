/**
 * Inventory / Stock Management System - Frontend App Engine
 * Author: Chitrakar Gohil
 */

const App = {
    currentUser: null,
    activeTab: 'dashboard',
    chartInstance: null,

    init() {
        this.checkAuth();
        this.bindEvents();
    },

    async checkAuth() {
        try {
            const res = await fetch('/api/auth.php?action=me');
            const data = await res.json();
            if (data.success && data.user) {
                this.currentUser = data.user;
                this.updateUserUI();
                this.loadTab(this.activeTab);
            } else {
                window.location.href = '/login.php';
            }
        } catch (e) {
            console.error('Auth error:', e);
        }
    },

    updateUserUI() {
        if (!this.currentUser) return;
        document.querySelectorAll('.user-name-display').forEach(el => el.textContent = this.currentUser.name);
        document.querySelectorAll('.user-role-display').forEach(el => el.textContent = this.currentUser.role);
    },

    bindEvents() {
        document.querySelectorAll('.nav-link[data-tab]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const tab = btn.getAttribute('data-tab');
                this.switchTab(tab);
            });
        });

        // Global search input
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.toLowerCase();
                if (this.activeTab === 'products') {
                    this.loadProducts(query);
                }
            });
        }
    },

    switchTab(tab) {
        document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-link[data-tab="${tab}"]`);
        if (activeLink) activeLink.classList.add('active');

        this.activeTab = tab;
        const titleEl = document.getElementById('page-title');
        if (titleEl) {
            titleEl.textContent = tab.charAt(0).toUpperCase() + tab.slice(1).replace('_', ' ');
        }
        this.loadTab(tab);
    },

    loadTab(tab) {
        const container = document.getElementById('view-container');
        if (!container) return;

        // Smooth transition trigger by forcing reflow
        container.classList.remove('view-transition');
        void container.offsetWidth; // Trigger reflow
        container.classList.add('view-transition');
        
        container.innerHTML = `<div style="display:flex; justify-content:center; align-items:center; height: 100%; min-height: 400px; color: var(--accent-blue);">
            <div style="text-align: center; perspective: 1000px;">
                <i class="bi bi-box-seam" style="font-size: 4rem; animation: floatAnimation 2s infinite ease-in-out; display: block; margin-bottom: 20px; filter: drop-shadow(0 10px 15px rgba(56,189,248,0.5)); transform-style: preserve-3d;"></i>
                <h3 style="font-weight: 700; letter-spacing: 2px;">LOADING...</h3>
            </div>
        </div>`;

        switch (tab) {
            case 'dashboard':
                this.renderDashboard(container);
                break;
            case 'products':
                this.renderProductsView(container);
                break;
            case 'categories':
                this.renderCategoriesView(container);
                break;
            case 'suppliers':
                this.renderSuppliersView(container);
                break;
            case 'purchases':
                this.renderPurchasesView(container);
                break;
            case 'sales':
                this.renderSalesView(container);
                break;
            case 'adjustments':
                this.renderAdjustmentsView(container);
                break;
            case 'reports':
                this.renderReportsView(container);
                break;
            case 'users':
                this.renderUsersView(container);
                break;
            case 'settings':
                this.renderSettingsView(container);
                break;
            default:
                this.renderDashboard(container);
        }
    },

    // -------------------------------------------------------------
    // DASHBOARD VIEW
    // -------------------------------------------------------------
    async renderDashboard(container) {
        container.innerHTML = `
            <div class="stats-grid">
                <div class="glass-card stat-card" style="--stat-color: var(--accent-blue)">
                    <div>
                        <div class="stat-label">Total Products</div>
                        <div class="stat-val" id="stat-products">0</div>
                    </div>
                    <div class="stat-icon"><i class="bi bi-box-seam"></i></div>
                </div>
                <div class="glass-card stat-card" style="--stat-color: var(--accent-indigo)">
                    <div>
                        <div class="stat-label">Categories</div>
                        <div class="stat-val" id="stat-categories">0</div>
                    </div>
                    <div class="stat-icon"><i class="bi bi-tags"></i></div>
                </div>
                <div class="glass-card stat-card" style="--stat-color: var(--accent-purple)">
                    <div>
                        <div class="stat-label">Suppliers</div>
                        <div class="stat-val" id="stat-suppliers">0</div>
                    </div>
                    <div class="stat-icon"><i class="bi bi-truck"></i></div>
                </div>
                <div class="glass-card stat-card" style="--stat-color: var(--accent-warning)">
                    <div>
                        <div class="stat-label">Low Stock Alerts</div>
                        <div class="stat-val" id="stat-lowstock">0</div>
                    </div>
                    <div class="stat-icon"><i class="bi bi-exclamation-triangle"></i></div>
                </div>
            </div>

            <div class="grid-2" style="margin-bottom: 28px;">
                <div class="glass-card">
                    <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 16px;">Stock Valuation & Revenue Summary</h3>
                    <div style="display: flex; gap: 20px; flex-wrap: wrap;">
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">Total Inventory Valuation</div>
                            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-blue);" id="val-inventory">₹0</div>
                        </div>
                        <div>
                            <div style="font-size: 0.8rem; color: var(--text-secondary);">Total Sales Revenue</div>
                            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-green);" id="val-sales">₹0</div>
                        </div>
                    </div>
                </div>
                <div class="glass-card">
                    <h3 style="font-size: 1.1rem; font-weight: 700; margin-bottom: 16px;">Stock Breakdown by Category</h3>
                    <canvas id="categoryChart" style="max-height: 180px;"></canvas>
                </div>
            </div>

            <div class="glass-card">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                    <h3 style="font-size: 1.1rem; font-weight: 700;">⚠️ Low Stock Items Requiring Reorder</h3>
                    <button class="btn-primary-custom" onclick="App.switchTab('products')">View All Products</button>
                </div>
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>SKU</th>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Stock Qty</th>
                                <th>Reorder Level</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody id="low-stock-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading low stock items...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        try {
            const res = await fetch('/api/dashboard.php');
            const data = await res.json();
            if (data.success) {
                document.getElementById('stat-products').textContent = data.stats.total_products;
                document.getElementById('stat-categories').textContent = data.stats.total_categories;
                document.getElementById('stat-suppliers').textContent = data.stats.total_suppliers;
                document.getElementById('stat-lowstock').textContent = data.stats.low_stock_count;

                document.getElementById('val-inventory').textContent = '₹' + Number(data.stats.total_stock_value).toLocaleString('en-IN');
                document.getElementById('val-sales').textContent = '₹' + Number(data.stats.total_sales_revenue).toLocaleString('en-IN');

                const tbody = document.getElementById('low-stock-tbody');
                if (data.low_stock_products.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color: var(--accent-green);">All product inventory levels are healthy! 🎉</td></tr>`;
                } else {
                    tbody.innerHTML = data.low_stock_products.map(p => `
                        <tr>
                            <td><code>${p.sku}</code></td>
                            <td style="font-weight:600;">${p.name}</td>
                            <td>${p.category_name || '-'}</td>
                            <td style="color: var(--accent-danger); font-weight: 800;">${p.quantity} ${p.unit}</td>
                            <td>${p.reorder_level} ${p.unit}</td>
                            <td><span class="badge-status badge-danger">Low Stock ⚠️</span></td>
                        </tr>
                    `).join('');
                }

                // Render Chart.js
                const ctx = document.getElementById('categoryChart');
                if (ctx && data.category_chart) {
                    if (this.chartInstance) this.chartInstance.destroy();
                    this.chartInstance = new Chart(ctx, {
                        type: 'doughnut',
                        data: {
                            labels: data.category_chart.map(c => c.name),
                            datasets: [{
                                data: data.category_chart.map(c => c.total_qty),
                                backgroundColor: ['#38bdf8', '#6366f1', '#c084fc', '#34d399', '#fbbf24', '#f87171'],
                                borderWidth: 2,
                                borderColor: 'rgba(15, 23, 42, 0.8)',
                                hoverOffset: 15
                            }]
                        },
                        options: {
                            responsive: true,
                            cutout: '65%',
                            animation: {
                                animateScale: true,
                                animateRotate: true,
                                duration: 1500,
                                easing: 'easeOutQuart'
                            },
                            plugins: { 
                                legend: { 
                                    position: 'right', 
                                    labels: { color: '#94a3b8', font: { family: 'Outfit', size: 13, weight: 500 } } 
                                },
                                tooltip: {
                                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                                    titleColor: '#fff',
                                    bodyColor: '#38bdf8',
                                    borderColor: 'rgba(255,255,255,0.1)',
                                    borderWidth: 1,
                                    padding: 12,
                                    boxPadding: 6,
                                    usePointStyle: true
                                }
                            }
                        }
                    });
                }
            }
        } catch (e) {
            console.error('Dashboard load error:', e);
        }
    },

    // -------------------------------------------------------------
    // PRODUCTS VIEW
    // -------------------------------------------------------------
    async renderProductsView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <div style="display: flex; gap: 12px;">
                    <select id="filter-category" class="form-control" style="width: 180px;" onchange="App.loadProducts()">
                        <option value="">All Categories</option>
                    </select>
                    <select id="filter-status" class="form-control" style="width: 140px;" onchange="App.loadProducts()">
                        <option value="">All Status</option>
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                    </select>
                </div>
                <button class="btn-primary-custom" onclick="App.showProductModal()"><i class="bi bi-plus-lg"></i> Add New Product</button>
            </div>

            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>SKU</th>
                                <th>Product Name</th>
                                <th>Category</th>
                                <th>Supplier</th>
                                <th>Cost Price</th>
                                <th>Selling Price</th>
                                <th>Stock Qty</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="products-tbody">
                            <tr><td colspan="9" style="text-align:center;">Loading products...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;

        this.populateCategorySelect('filter-category');
        this.loadProducts();
    },

    async populateCategorySelect(selectId) {
        try {
            const res = await fetch('/api/categories.php');
            const data = await res.json();
            if (data.success) {
                const sel = document.getElementById(selectId);
                if (sel) {
                    sel.innerHTML = '<option value="">All Categories</option>' +
                        data.data.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
                }
            }
        } catch (e) {}
    },

    async loadProducts(searchQuery = '') {
        const catId = document.getElementById('filter-category')?.value || '';
        const status = document.getElementById('filter-status')?.value || '';
        const search = searchQuery || document.getElementById('global-search')?.value || '';

        try {
            const res = await fetch(`/api/products.php?search=${encodeURIComponent(search)}&category_id=${catId}&status=${status}`);
            const data = await res.json();
            const tbody = document.getElementById('products-tbody');

            if (data.success) {
                if (data.data.length === 0) {
                    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">No products found</td></tr>`;
                    return;
                }
                tbody.innerHTML = data.data.map(p => {
                    const isLow = p.quantity <= p.reorder_level;
                    return `
                        <tr>
                            <td><code>${p.sku}</code></td>
                            <td style="font-weight:600;">${p.name}</td>
                            <td>${p.category_name || '-'}</td>
                            <td>${p.supplier_name || '-'}</td>
                            <td>₹${Number(p.cost_price).toFixed(2)}</td>
                            <td style="font-weight:700;">₹${Number(p.selling_price).toFixed(2)}</td>
                            <td>
                                <span style="font-weight:800; color: ${isLow ? 'var(--accent-danger)' : 'var(--text-primary)'}">
                                    ${p.quantity} ${p.unit}
                                </span>
                                ${isLow ? ' ⚠️' : ''}
                            </td>
                            <td>
                                <span class="badge-status ${p.is_active == 1 ? 'badge-success' : 'badge-danger'}">
                                    ${p.is_active == 1 ? 'Active' : 'Inactive'}
                                </span>
                            </td>
                            <td>
                                <button class="btn-icon" title="Edit" onclick="App.editProduct(${p.id})"><i class="bi bi-pencil"></i></button>
                                <button class="btn-icon danger" title="Delete" onclick="App.deleteProduct(${p.id})"><i class="bi bi-trash"></i></button>
                            </td>
                        </tr>
                    `;
                }).join('');
            }
        } catch (e) {
            console.error('Products load error:', e);
        }
    },

    async showProductModal(productId = null) {
        let p = { id: '', name: '', sku: '', category_id: '', supplier_id: '', cost_price: '0.00', selling_price: '0.00', quantity: '0', reorder_level: '10', unit: 'pcs', description: '', is_active: 1 };
        if (productId) {
            const res = await fetch(`/api/products.php?id=${productId}`);
            const data = await res.json();
            if (data.success) p = data.data;
        }

        const categoriesRes = await fetch('/api/categories.php');
        const categoriesData = await categoriesRes.json();
        const suppliersRes = await fetch('/api/suppliers.php');
        const suppliersData = await suppliersRes.json();

        const modalHtml = `
            <div class="modal-overlay active" id="product-modal">
                <div class="modal-container">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">${productId ? 'Edit Product' : 'Add New Product'}</h3>
                        <button class="btn-icon" onclick="App.closeModal('product-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form id="product-form" onsubmit="App.saveProduct(event)">
                        <input type="hidden" name="id" value="${p.id}">
                        ${productId ? '<input type="hidden" name="_method" value="PUT">' : ''}
                        <div class="modal-body">
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Product Name *</label>
                                    <input type="text" name="name" class="form-control" required value="${p.name}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">SKU *</label>
                                    <input type="text" name="sku" class="form-control" required value="${p.sku || 'PROD-' + Date.now().toString().slice(-6)}">
                                </div>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Category *</label>
                                    <select name="category_id" class="form-control" required>
                                        <option value="">Select Category</option>
                                        ${categoriesData.data.map(c => `<option value="${c.id}" ${c.id == p.category_id ? 'selected' : ''}>${c.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Supplier</label>
                                    <select name="supplier_id" class="form-control">
                                        <option value="">Select Supplier</option>
                                        ${suppliersData.data.map(s => `<option value="${s.id}" ${s.id == p.supplier_id ? 'selected' : ''}>${s.name}</option>`).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Cost Price (₹)</label>
                                    <input type="number" step="0.01" name="cost_price" class="form-control" value="${p.cost_price}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Selling Price (₹)</label>
                                    <input type="number" step="0.01" name="selling_price" class="form-control" value="${p.selling_price}">
                                </div>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Quantity in Stock</label>
                                    <input type="number" name="quantity" class="form-control" value="${p.quantity}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Reorder Warning Level</label>
                                    <input type="number" name="reorder_level" class="form-control" value="${p.reorder_level}">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Unit of Measurement</label>
                                <input type="text" name="unit" class="form-control" value="${p.unit}" placeholder="pcs, kg, box, ream">
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('product-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Save Product</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    async saveProduct(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        try {
            const res = await fetch('/api/products.php', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.success) {
                this.toast(data.message, 'success');
                this.closeModal('product-modal');
                this.loadProducts();
            } else {
                this.toast(data.message, 'danger');
            }
        } catch (err) {
            this.toast('Failed to save product', 'danger');
        }
    },

    editProduct(id) {
        this.showProductModal(id);
    },

    async deleteProduct(id) {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            const res = await fetch(`/api/products.php?id=${id}`, { method: 'DELETE' });
            const data = await res.json();
            if (data.success) {
                this.toast(data.message, 'success');
                this.loadProducts();
            } else {
                this.toast(data.message, 'danger');
            }
        } catch (e) {
            this.toast('Error deleting product', 'danger');
        }
    },

    // -------------------------------------------------------------
    // CATEGORIES VIEW
    // -------------------------------------------------------------
    async renderCategoriesView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">Product Categories</h2>
                <button class="btn-primary-custom" onclick="App.showCategoryModal()"><i class="bi bi-plus-lg"></i> Add Category</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Category Name</th>
                                <th>Slug</th>
                                <th>Description</th>
                                <th>Linked Products</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="categories-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading categories...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadCategories();
    },

    async loadCategories() {
        try {
            const res = await fetch('/api/categories.php');
            const data = await res.json();
            const tbody = document.getElementById('categories-tbody');
            if (data.success) {
                tbody.innerHTML = data.data.map(c => `
                    <tr>
                        <td style="font-weight:700;">${c.name}</td>
                        <td><code>${c.slug}</code></td>
                        <td>${c.description || '-'}</td>
                        <td><span class="badge-status badge-info">${c.products_count} Products</span></td>
                        <td><span class="badge-status ${c.is_active == 1 ? 'badge-success' : 'badge-danger'}">${c.is_active == 1 ? 'Active' : 'Inactive'}</span></td>
                        <td>
                            <button class="btn-icon" title="Edit" onclick="App.showCategoryModal(${c.id})"><i class="bi bi-pencil"></i></button>
                            <button class="btn-icon danger" title="Delete" onclick="App.deleteCategory(${c.id})"><i class="bi bi-trash"></i></button>
                        </td>
                    </tr>
                `).join('');
            }
        } catch (e) {}
    },

    async showCategoryModal(catId = null) {
        let c = { id: '', name: '', description: '', is_active: 1 };
        if (catId) {
            const res = await fetch(`/api/categories.php?id=${catId}`);
            const data = await res.json();
            if (data.success) c = data.data;
        }

        const modalHtml = `
            <div class="modal-overlay active" id="category-modal">
                <div class="modal-container">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">${catId ? 'Edit Category' : 'Add Category'}</h3>
                        <button class="btn-icon" onclick="App.closeModal('category-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.saveCategory(event)">
                        <input type="hidden" name="id" value="${c.id}">
                        <div class="modal-body">
                            <div class="form-group">
                                <label class="form-label">Category Name *</label>
                                <input type="text" name="name" class="form-control" required value="${c.name}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Description</label>
                                <textarea name="description" class="form-control" rows="3">${c.description || ''}</textarea>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('category-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Save Category</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    async saveCategory(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const json = Object.fromEntries(formData.entries());

        try {
            const res = await fetch('/api/categories.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(json)
            });
            const data = await res.json();
            if (data.success) {
                this.toast(data.message, 'success');
                this.closeModal('category-modal');
                this.loadCategories();
            } else {
                this.toast(data.message, 'danger');
            }
        } catch (err) {}
    },

    async deleteCategory(id) {
        if (!confirm('Are you sure you want to delete this category?')) return;
        const res = await fetch(`/api/categories.php?id=${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.loadCategories();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // SUPPLIERS VIEW
    // -------------------------------------------------------------
    async renderSuppliersView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">Suppliers Directory</h2>
                <button class="btn-primary-custom" onclick="App.showSupplierModal()"><i class="bi bi-plus-lg"></i> Add Supplier</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Supplier Name</th>
                                <th>Contact Person</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>City</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="suppliers-tbody">
                            <tr><td colspan="7" style="text-align:center;">Loading suppliers...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadSuppliers();
    },

    async loadSuppliers() {
        try {
            const res = await fetch('/api/suppliers.php');
            const data = await res.json();
            const tbody = document.getElementById('suppliers-tbody');
            if (data.success) {
                tbody.innerHTML = data.data.map(s => `
                    <tr>
                        <td style="font-weight:700;">${s.name}</td>
                        <td>${s.contact_person || '-'}</td>
                        <td>${s.email || '-'}</td>
                        <td>${s.phone || '-'}</td>
                        <td>${s.city || '-'}</td>
                        <td><span class="badge-status ${s.is_active == 1 ? 'badge-success' : 'badge-danger'}">${s.is_active == 1 ? 'Active' : 'Inactive'}</span></td>
                        <td>
                            <button class="btn-icon" title="Edit" onclick="App.showSupplierModal(${s.id})"><i class="bi bi-pencil"></i></button>
                            <button class="btn-icon danger" title="Delete" onclick="App.deleteSupplier(${s.id})"><i class="bi bi-trash"></i></button>
                        </td>
                    </tr>
                `).join('');
            }
        } catch (e) {}
    },

    async showSupplierModal(supId = null) {
        let s = { id: '', name: '', contact_person: '', email: '', phone: '', city: '', address: '', state: '', postal_code: '' };
        if (supId) {
            const res = await fetch(`/api/suppliers.php?id=${supId}`);
            const data = await res.json();
            if (data.success) s = data.data;
        }

        const modalHtml = `
            <div class="modal-overlay active" id="supplier-modal">
                <div class="modal-container">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">${supId ? 'Edit Supplier' : 'Add Supplier'}</h3>
                        <button class="btn-icon" onclick="App.closeModal('supplier-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.saveSupplier(event)">
                        <input type="hidden" name="id" value="${s.id}">
                        <div class="modal-body">
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Supplier Name *</label>
                                    <input type="text" name="name" class="form-control" required value="${s.name}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Contact Person</label>
                                    <input type="text" name="contact_person" class="form-control" value="${s.contact_person || ''}">
                                </div>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Email</label>
                                    <input type="email" name="email" class="form-control" value="${s.email || ''}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Phone</label>
                                    <input type="text" name="phone" class="form-control" value="${s.phone || ''}">
                                </div>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">City</label>
                                    <input type="text" name="city" class="form-control" value="${s.city || ''}">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">State</label>
                                    <input type="text" name="state" class="form-control" value="${s.state || ''}">
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('supplier-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Save Supplier</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    async saveSupplier(e) {
        e.preventDefault();
        const json = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch('/api/suppliers.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json)
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.closeModal('supplier-modal');
            this.loadSuppliers();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    async deleteSupplier(id) {
        if (!confirm('Are you sure?')) return;
        const res = await fetch(`/api/suppliers.php?id=${id}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.loadSuppliers();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // PURCHASES VIEW (Stock In)
    // -------------------------------------------------------------
    async renderPurchasesView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">Purchase Orders (Stock In)</h2>
                <button class="btn-primary-custom" onclick="App.showPurchaseModal()"><i class="bi bi-plus-lg"></i> Create Purchase Order</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Ref #</th>
                                <th>Supplier</th>
                                <th>Order Date</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="purchases-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading purchase orders...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadPurchases();
    },

    async loadPurchases() {
        const res = await fetch('/api/purchase_orders.php');
        const data = await res.json();
        const tbody = document.getElementById('purchases-tbody');
        if (data.success) {
            tbody.innerHTML = data.data.map(po => `
                <tr>
                    <td><code>${po.reference_no}</code></td>
                    <td style="font-weight:600;">${po.supplier_name}</td>
                    <td>${po.purchase_date}</td>
                    <td style="font-weight:700;">₹${Number(po.total_amount).toLocaleString('en-IN')}</td>
                    <td>
                        <span class="badge-status ${po.status === 'received' ? 'badge-success' : (po.status === 'pending' ? 'badge-warning' : 'badge-danger')}">
                            ${po.status.toUpperCase()}
                        </span>
                    </td>
                    <td>
                        ${po.status === 'pending' ? `
                            <button class="btn-primary-custom" style="padding: 4px 10px; font-size: 0.78rem;" onclick="App.updatePoStatus(${po.id}, 'received')">Mark Received</button>
                        ` : ''}
                    </td>
                </tr>
            `).join('');
        }
    },

    async updatePoStatus(id, status) {
        const res = await fetch('/api/purchase_orders.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'update_status', id, status })
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.loadPurchases();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    async showPurchaseModal() {
        const suppliersRes = await fetch('/api/suppliers.php');
        const suppliersData = await suppliersRes.json();
        const productsRes = await fetch('/api/products.php');
        const productsData = await productsRes.json();

        const modalHtml = `
            <div class="modal-overlay active" id="po-modal">
                <div class="modal-container" style="max-width: 750px;">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">New Purchase Order (Stock In)</h3>
                        <button class="btn-icon" onclick="App.closeModal('po-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.savePurchaseOrder(event)">
                        <div class="modal-body">
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Supplier *</label>
                                    <select name="supplier_id" class="form-control" required>
                                        <option value="">Select Supplier</option>
                                        ${suppliersData.data.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Purchase Date *</label>
                                    <input type="date" name="purchase_date" class="form-control" value="${new Date().toISOString().split('T')[0]}" required>
                                </div>
                            </div>

                            <h4 style="font-size:0.95rem; font-weight:700; margin: 16px 0 10px 0;">Order Items</h4>
                            <div id="po-items-container">
                                <div class="po-item-row grid-2" style="margin-bottom:10px;">
                                    <select class="form-control po-prod" required>
                                        <option value="">Select Product</option>
                                        ${productsData.data.map(p => `<option value="${p.id}" data-cost="${p.cost_price}">${p.name} (Stock: ${p.quantity})</option>`).join('')}
                                    </select>
                                    <div style="display:flex; gap:8px;">
                                        <input type="number" class="form-control po-qty" placeholder="Qty" min="1" value="1" required style="width:100px;">
                                        <input type="number" step="0.01" class="form-control po-cost" placeholder="Unit Cost (₹)" required>
                                    </div>
                                </div>
                            </div>
                            <button type="button" class="btn-secondary-custom" style="margin-top:8px;" onclick="App.addPoRow()">+ Add Another Item</button>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('po-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Create & Receive Order</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Bind dynamic price populator
        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('po-prod')) {
                const selectedOpt = e.target.options[e.target.selectedIndex];
                const cost = selectedOpt.getAttribute('data-cost') || 0;
                const costInput = e.target.parentElement.querySelector('.po-cost');
                if (costInput) costInput.value = cost;
            }
        });
    },

    addPoRow() {
        const container = document.getElementById('po-items-container');
        if (container) {
            const firstRow = container.querySelector('.po-item-row');
            if (firstRow) {
                container.insertAdjacentHTML('beforeend', firstRow.outerHTML);
            }
        }
    },

    async savePurchaseOrder(e) {
        e.preventDefault();
        const form = e.target;
        const supplier_id = form.querySelector('[name="supplier_id"]').value;
        const purchase_date = form.querySelector('[name="purchase_date"]').value;

        const items = [];
        form.querySelectorAll('.po-item-row').forEach(row => {
            const product_id = row.querySelector('.po-prod').value;
            const quantity = row.querySelector('.po-qty').value;
            const unit_cost = row.querySelector('.po-cost').value;
            if (product_id && quantity && unit_cost) {
                items.push({ product_id, quantity, unit_cost });
            }
        });

        const res = await fetch('/api/purchase_orders.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ supplier_id, purchase_date, status: 'received', items })
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.closeModal('po-modal');
            this.loadPurchases();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // SALES VIEW (Stock Out)
    // -------------------------------------------------------------
    async renderSalesView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">Sales Orders (Stock Out)</h2>
                <button class="btn-primary-custom" onclick="App.showSalesModal()"><i class="bi bi-plus-lg"></i> Create Sales Order</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Ref #</th>
                                <th>Customer Name</th>
                                <th>Sale Date</th>
                                <th>Total Amount</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="sales-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading sales orders...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadSales();
    },

    async loadSales() {
        const res = await fetch('/api/sales_orders.php');
        const data = await res.json();
        const tbody = document.getElementById('sales-tbody');
        if (data.success) {
            tbody.innerHTML = data.data.map(so => `
                <tr>
                    <td><code>${so.reference_no}</code></td>
                    <td style="font-weight:600;">${so.customer_name}</td>
                    <td>${so.sale_date}</td>
                    <td style="font-weight:700; color:var(--accent-green);">₹${Number(so.total_amount).toLocaleString('en-IN')}</td>
                    <td><span class="badge-status badge-success">COMPLETED</span></td>
                    <td>
                        <button class="btn-icon" title="View Detail"><i class="bi bi-eye"></i></button>
                    </td>
                </tr>
            `).join('');
        }
    },

    async showSalesModal() {
        const productsRes = await fetch('/api/products.php');
        const productsData = await productsRes.json();

        const modalHtml = `
            <div class="modal-overlay active" id="so-modal">
                <div class="modal-container" style="max-width: 750px;">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">New Sales Order (Stock Out)</h3>
                        <button class="btn-icon" onclick="App.closeModal('so-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.saveSalesOrder(event)">
                        <div class="modal-body">
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Customer Name *</label>
                                    <input type="text" name="customer_name" class="form-control" required placeholder="e.g. Acme Corp">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Sale Date *</label>
                                    <input type="date" name="sale_date" class="form-control" value="${new Date().toISOString().split('T')[0]}" required>
                                </div>
                            </div>

                            <h4 style="font-size:0.95rem; font-weight:700; margin: 16px 0 10px 0;">Order Items</h4>
                            <div id="so-items-container">
                                <div class="so-item-row grid-2" style="margin-bottom:10px;">
                                    <select class="form-control so-prod" required>
                                        <option value="">Select Product</option>
                                        ${productsData.data.map(p => `<option value="${p.id}" data-price="${p.selling_price}">${p.name} (In Stock: ${p.quantity})</option>`).join('')}
                                    </select>
                                    <div style="display:flex; gap:8px;">
                                        <input type="number" class="form-control so-qty" placeholder="Qty" min="1" value="1" required style="width:100px;">
                                        <input type="number" step="0.01" class="form-control so-price" placeholder="Selling Price (₹)" required>
                                    </div>
                                </div>
                            </div>
                            <button type="button" class="btn-secondary-custom" style="margin-top:8px;" onclick="App.addSoRow()">+ Add Item</button>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('so-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Complete Sale & Deduct Stock</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('so-prod')) {
                const selectedOpt = e.target.options[e.target.selectedIndex];
                const price = selectedOpt.getAttribute('data-price') || 0;
                const priceInput = e.target.parentElement.querySelector('.so-price');
                if (priceInput) priceInput.value = price;
            }
        });
    },

    addSoRow() {
        const container = document.getElementById('so-items-container');
        if (container) {
            const firstRow = container.querySelector('.so-item-row');
            if (firstRow) {
                container.insertAdjacentHTML('beforeend', firstRow.outerHTML);
            }
        }
    },

    async saveSalesOrder(e) {
        e.preventDefault();
        const form = e.target;
        const customer_name = form.querySelector('[name="customer_name"]').value;
        const sale_date = form.querySelector('[name="sale_date"]').value;

        const items = [];
        form.querySelectorAll('.so-item-row').forEach(row => {
            const product_id = row.querySelector('.so-prod').value;
            const quantity = row.querySelector('.so-qty').value;
            const unit_price = row.querySelector('.so-price').value;
            if (product_id && quantity && unit_price) {
                items.push({ product_id, quantity, unit_price });
            }
        });

        const res = await fetch('/api/sales_orders.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_name, sale_date, status: 'completed', items })
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.closeModal('so-modal');
            this.loadSales();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // STOCK ADJUSTMENTS VIEW
    // -------------------------------------------------------------
    async renderAdjustmentsView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">Stock Adjustments Audit</h2>
                <button class="btn-primary-custom" onclick="App.showAdjustmentModal()"><i class="bi bi-plus-lg"></i> New Adjustment</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Adjustment Type</th>
                                <th>Quantity</th>
                                <th>Reason</th>
                                <th>User</th>
                            </tr>
                        </thead>
                        <tbody id="adjustments-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading audit trail...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadAdjustments();
    },

    async loadAdjustments() {
        const res = await fetch('/api/stock_adjustments.php');
        const data = await res.json();
        const tbody = document.getElementById('adjustments-tbody');
        if (data.success) {
            tbody.innerHTML = data.data.map(a => `
                <tr>
                    <td>${a.adjustment_date}</td>
                    <td style="font-weight:600;">${a.product_name}</td>
                    <td>
                        <span class="badge-status ${a.type === 'addition' ? 'badge-success' : 'badge-danger'}">
                            ${a.type.toUpperCase()}
                        </span>
                    </td>
                    <td style="font-weight:700;">${a.quantity}</td>
                    <td>${a.reason}</td>
                    <td>${a.user_name}</td>
                </tr>
            `).join('');
        }
    },

    async showAdjustmentModal() {
        const productsRes = await fetch('/api/products.php');
        const productsData = await productsRes.json();

        const modalHtml = `
            <div class="modal-overlay active" id="adj-modal">
                <div class="modal-container">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">Manual Stock Adjustment</h3>
                        <button class="btn-icon" onclick="App.closeModal('adj-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.saveAdjustment(event)">
                        <div class="modal-body">
                            <div class="form-group">
                                <label class="form-label">Product *</label>
                                <select name="product_id" class="form-control" required>
                                    <option value="">Select Product</option>
                                    ${productsData.data.map(p => `<option value="${p.id}">[${p.sku}] ${p.name} (Current Stock: ${p.quantity})</option>`).join('')}
                                </select>
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Adjustment Type *</label>
                                    <select name="type" class="form-control" required>
                                        <option value="addition">Addition (+)</option>
                                        <option value="subtraction">Subtraction (-)</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Quantity *</label>
                                    <input type="number" name="quantity" min="1" value="1" class="form-control" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Reason *</label>
                                <input type="text" name="reason" class="form-control" placeholder="e.g. Damaged goods, return, stock correction" required>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('adj-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Apply Adjustment</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    async saveAdjustment(e) {
        e.preventDefault();
        const json = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch('/api/stock_adjustments.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json)
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.closeModal('adj-modal');
            this.loadAdjustments();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // REPORTS VIEW
    // -------------------------------------------------------------
    async renderReportsView(container) {
        container.innerHTML = `
            <div style="display: flex; gap: 12px; margin-bottom: 24px;">
                <button class="btn-secondary-custom" onclick="App.loadReport('low_stock')">Low Stock Report</button>
                <button class="btn-secondary-custom" onclick="App.loadReport('stock_summary')">Inventory Valuation</button>
                <button class="btn-secondary-custom" onclick="App.loadReport('sales')">Sales Report</button>
                <button class="btn-secondary-custom" onclick="App.loadReport('purchases')">Purchase Report</button>
                <button class="btn-secondary-custom" onclick="App.loadReport('profit_loss')">Profit / Loss Summary</button>
            </div>
            <div class="glass-card" id="report-output">
                <div style="text-align:center; padding: 40px; color: var(--text-secondary);">Select a report from the menu above.</div>
            </div>
        `;
        this.loadReport('low_stock');
    },

    async loadReport(type) {
        const output = document.getElementById('report-output');
        const res = await fetch(`/api/reports.php?type=${type}`);
        const data = await res.json();

        if (data.success) {
            if (type === 'profit_loss') {
                output.innerHTML = `
                    <h3 style="font-weight:700; margin-bottom:20px;">${data.title}</h3>
                    <div class="stats-grid">
                        <div class="glass-card">
                            <div class="stat-label">Total Revenue (Sales)</div>
                            <div class="stat-val" style="color:var(--accent-green);">₹${Number(data.data.total_sales).toLocaleString('en-IN')}</div>
                        </div>
                        <div class="glass-card">
                            <div class="stat-label">Total Cost (Purchases)</div>
                            <div class="stat-val" style="color:var(--accent-danger);">₹${Number(data.data.total_purchases).toLocaleString('en-IN')}</div>
                        </div>
                        <div class="glass-card">
                            <div class="stat-label">Gross Margin</div>
                            <div class="stat-val" style="color:var(--accent-blue);">₹${Number(data.data.gross_profit).toLocaleString('en-IN')}</div>
                        </div>
                    </div>
                `;
                return;
            }

            output.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                    <h3 style="font-weight:700;">${data.title}</h3>
                    <button class="btn-secondary-custom" onclick="window.print()"><i class="bi bi-printer"></i> Print / Export</button>
                </div>
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                ${type === 'low_stock' ? '<th>SKU</th><th>Product</th><th>Category</th><th>Current Stock</th><th>Reorder Level</th>' : ''}
                                ${type === 'stock_summary' ? '<th>SKU</th><th>Product</th><th>Category</th><th>Qty</th><th>Cost Price</th><th>Valuation</th>' : ''}
                                ${type === 'sales' ? '<th>Ref #</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th>' : ''}
                                ${type === 'purchases' ? '<th>Ref #</th><th>Supplier</th><th>Date</th><th>Total</th><th>Status</th>' : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${data.data.map(row => `
                                <tr>
                                    ${type === 'low_stock' ? `<td><code>${row.sku}</code></td><td style="font-weight:600;">${row.name}</td><td>${row.category_name}</td><td style="color:var(--accent-danger); font-weight:800;">${row.quantity}</td><td>${row.reorder_level}</td>` : ''}
                                    ${type === 'stock_summary' ? `<td><code>${row.sku}</code></td><td style="font-weight:600;">${row.name}</td><td>${row.category_name}</td><td>${row.quantity}</td><td>₹${row.cost_price}</td><td style="font-weight:700;">₹${Number(row.total_cost_value).toLocaleString('en-IN')}</td>` : ''}
                                    ${type === 'sales' ? `<td><code>${row.reference_no}</code></td><td>${row.customer_name}</td><td>${row.sale_date}</td><td style="font-weight:700;">₹${Number(row.total_amount).toLocaleString('en-IN')}</td><td>${row.status}</td>` : ''}
                                    ${type === 'purchases' ? `<td><code>${row.reference_no}</code></td><td>${row.supplier_name}</td><td>${row.purchase_date}</td><td style="font-weight:700;">₹${Number(row.total_amount).toLocaleString('en-IN')}</td><td>${row.status}</td>` : ''}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `;
        }
    },

    // -------------------------------------------------------------
    // USERS VIEW
    // -------------------------------------------------------------
    async renderUsersView(container) {
        container.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">
                <h2 style="font-size: 1.1rem; font-weight:700;">System Users</h2>
                <button class="btn-primary-custom" onclick="App.showUserModal()"><i class="bi bi-plus-lg"></i> Add User</button>
            </div>
            <div class="glass-card">
                <div class="custom-table-container">
                    <table class="custom-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Phone</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody id="users-tbody">
                            <tr><td colspan="6" style="text-align:center;">Loading users...</td></tr>
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        this.loadUsers();
    },

    async loadUsers() {
        const res = await fetch('/api/users.php');
        const data = await res.json();
        const tbody = document.getElementById('users-tbody');
        if (data.success) {
            tbody.innerHTML = data.data.map(u => `
                <tr>
                    <td style="font-weight:700;">${u.name}</td>
                    <td>${u.email}</td>
                    <td><span class="badge-status badge-info">${u.role.toUpperCase()}</span></td>
                    <td>${u.phone || '-'}</td>
                    <td><span class="badge-status ${u.is_active == 1 ? 'badge-success' : 'badge-danger'}">${u.is_active == 1 ? 'Active' : 'Inactive'}</span></td>
                    <td>
                        <button class="btn-icon" title="Edit" onclick="App.showUserModal(${u.id})"><i class="bi bi-pencil"></i></button>
                    </td>
                </tr>
            `).join('');
        }
    },

    async showUserModal(userId = null) {
        let u = { id: '', name: '', email: '', role: 'staff', phone: '' };
        if (userId) {
            const res = await fetch(`/api/users.php?id=${userId}`);
            const data = await res.json();
            if (data.success) u = data.data;
        }

        const modalHtml = `
            <div class="modal-overlay active" id="user-modal">
                <div class="modal-container">
                    <div class="modal-header">
                        <h3 style="font-size:1.1rem; font-weight:700;">${userId ? 'Edit User' : 'Add User'}</h3>
                        <button class="btn-icon" onclick="App.closeModal('user-modal')"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <form onsubmit="App.saveUser(event)">
                        <input type="hidden" name="id" value="${u.id}">
                        <div class="modal-body">
                            <div class="form-group">
                                <label class="form-label">Full Name *</label>
                                <input type="text" name="name" class="form-control" required value="${u.name}">
                            </div>
                            <div class="form-group">
                                <label class="form-label">Email Address *</label>
                                <input type="email" name="email" class="form-control" required value="${u.email}">
                            </div>
                            <div class="grid-2">
                                <div class="form-group">
                                    <label class="form-label">Role</label>
                                    <select name="role" class="form-control">
                                        <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                                        <option value="staff" ${u.role === 'staff' ? 'selected' : ''}>Staff</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Password ${userId ? '(Leave blank to keep)' : ''}</label>
                                    <input type="password" name="password" class="form-control" ${userId ? '' : 'required'}>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn-secondary-custom" onclick="App.closeModal('user-modal')">Cancel</button>
                            <button type="submit" class="btn-primary-custom">Save User</button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
    },

    async saveUser(e) {
        e.preventDefault();
        const json = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch('/api/users.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json)
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
            this.closeModal('user-modal');
            this.loadUsers();
        } else {
            this.toast(data.message, 'danger');
        }
    },

    // -------------------------------------------------------------
    // SETTINGS VIEW
    // -------------------------------------------------------------
    async renderSettingsView(container) {
        const res = await fetch('/api/settings.php');
        const data = await res.json();
        const s = data.data || {};

        container.innerHTML = `
            <div class="glass-card" style="max-width: 650px;">
                <h3 style="font-size: 1.1rem; font-weight:700; margin-bottom: 20px;">System Preferences & Company Details</h3>
                <form onsubmit="App.saveSettings(event)">
                    <div class="form-group">
                        <label class="form-label">Company Name</label>
                        <input type="text" name="company_name" class="form-control" value="${s.company_name || 'Gohil Inventory Solutions'}">
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">Email</label>
                            <input type="email" name="company_email" class="form-control" value="${s.company_email || 'info@gohilinventory.com'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Phone</label>
                            <input type="text" name="company_phone" class="form-control" value="${s.company_phone || '9876543210'}">
                        </div>
                    </div>
                    <div class="grid-2">
                        <div class="form-group">
                            <label class="form-label">Currency Symbol</label>
                            <input type="text" name="currency_symbol" class="form-control" value="${s.currency_symbol || '₹'}">
                        </div>
                        <div class="form-group">
                            <label class="form-label">Default Low Stock Warning threshold</label>
                            <input type="number" name="low_stock_threshold" class="form-control" value="${s.low_stock_threshold || '10'}">
                        </div>
                    </div>
                    <button type="submit" class="btn-primary-custom" style="margin-top: 10px;">Save Settings</button>
                </form>
            </div>
        `;
    },

    async saveSettings(e) {
        e.preventDefault();
        const json = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch('/api/settings.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json)
        });
        const data = await res.json();
        if (data.success) {
            this.toast(data.message, 'success');
        }
    },

    // -------------------------------------------------------------
    // UTILITY METHODS
    // -------------------------------------------------------------
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.remove();
    },

    toast(message, type = 'success') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        const toast = document.createElement('div');
        toast.className = `toast-msg`;
        toast.style.borderLeft = `4px solid var(--accent-${type})`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'} ${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    },

    async logout() {
        await fetch('/api/auth.php?action=logout');
        window.location.href = '/login.php';
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
