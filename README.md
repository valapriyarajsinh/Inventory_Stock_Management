# 📦 Inventory / Stock Management System

A full-featured inventory management web application built with **Laravel (PHP)** and **MySQL**.

**Developer**: Chitrakar Gohil | **Duration**: 15-Day Internship

---

## Features

- ✅ User Authentication (Admin / Staff roles)
- ✅ Dashboard with charts and analytics
- ✅ Product Management (CRUD with image upload)
- ✅ Category & Supplier Management
- ✅ Purchase Orders (Stock In)
- ✅ Sales Orders (Stock Out)
- ✅ Stock Adjustments with audit trail
- ✅ Reports (Low Stock, Sales, Purchase, Profit/Loss)
- ✅ PDF & CSV Export
- ✅ Responsive Bootstrap 5 UI

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | PHP 8.x, Laravel 10.x/11.x |
| Frontend | Blade, Bootstrap 5, Chart.js |
| Database | MySQL 8.x |
| Tools | Composer, Node.js, Git, VS Code, XAMPP |

## Quick Start

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
# Configure .env with your DB credentials
php artisan migrate --seed
php artisan storage:link
npm run build
php artisan serve
# Visit http://localhost:8000
```

## Default Login

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@inventory.com | password123 |
| Staff | rahul@inventory.com | password123 |

## Documentation

All documentation is in the `docs/` folder:

- [Project Description](docs/PROJECT_DESCRIPTION.md)
- [14 Days Workplan](docs/14_DAYS_WORKPLAN.md)
- [Complete Run Guide](docs/COMPLETE_RUN_GUIDE.md)
- [Project Structure & Setup Guide](docs/PROJECT_STRUCTURE_SETUP_GUIDE.md)
- [Tools Setup Guide](docs/TOOLS_SETUP_GUIDE.md)

## Database

Raw SQL files are in the `database/` folder:

- `schema.sql` — Complete database schema (13 tables)
- `seed.sql` — Dummy data for all modules
