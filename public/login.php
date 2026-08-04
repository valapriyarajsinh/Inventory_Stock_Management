<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Inventory Management System</title>
    <link rel="stylesheet" href="/assets/css/style.css">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
    <style>
        body {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent 50%),
                        radial-gradient(circle at bottom left, rgba(56, 189, 248, 0.15), transparent 50%),
                        #0f172a;
        }
        .login-card {
            width: 100%;
            max-width: 420px;
            padding: 36px;
        }
        .demo-badge {
            background: rgba(255, 255, 255, 0.05);
            border: 1px dashed rgba(255, 255, 255, 0.15);
            padding: 12px;
            border-radius: var(--radius-sm);
            margin-top: 20px;
            font-size: 0.8rem;
            color: var(--text-secondary);
        }
    </style>
</head>
<body>
    <div class="glass-card login-card">
        <div style="display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 24px;">
            <div class="brand-logo"><i class="bi bi-box-seam"></i></div>
            <h1 class="brand-title" style="font-size: 1.4rem;">Inventory Control</h1>
        </div>

        <h2 style="font-size: 1.1rem; font-weight: 700; text-align: center; margin-bottom: 20px;">Welcome Back</h2>

        <div id="error-banner" style="display: none; background: rgba(248, 113, 113, 0.15); color: var(--accent-danger); border: 1px solid rgba(248, 113, 113, 0.3); padding: 10px; border-radius: var(--radius-sm); font-size: 0.85rem; margin-bottom: 16px; text-align: center;"></div>

        <form id="login-form">
            <div class="form-group">
                <label class="form-label">Email Address</label>
                <input type="email" id="email" class="form-control" placeholder="admin@inventory.com" required>
            </div>
            <div class="form-group">
                <label class="form-label">Password</label>
                <input type="password" id="password" class="form-control" placeholder="••••••••" required>
            </div>
            <button type="submit" class="btn-primary-custom" style="width: 100%; justify-content: center; padding: 12px; margin-top: 10px;">Sign In</button>
        </form>

        <div class="demo-badge">
            <div style="font-weight: 600; color: var(--text-primary); margin-bottom: 6px;">⚡ Demo Quick Access:</div>
            <div style="display: flex; gap: 8px;">
                <button type="button" class="btn-secondary-custom" style="flex:1; padding: 6px 10px; font-size: 0.78rem;" onclick="fillDemo('admin@inventory.com', 'password123')">Login Admin</button>
                <button type="button" class="btn-secondary-custom" style="flex:1; padding: 6px 10px; font-size: 0.78rem;" onclick="fillDemo('rahul@inventory.com', 'password123')">Login Staff</button>
            </div>
        </div>
    </div>

    <script>
        function fillDemo(email, pass) {
            document.getElementById('email').value = email;
            document.getElementById('password').value = pass;
            document.getElementById('login-form').dispatchEvent(new Event('submit'));
        }

        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const banner = document.getElementById('error-banner');

            try {
                const res = await fetch('/api/auth.php?action=login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();
                if (data.success) {
                    window.location.href = '/index.php';
                } else {
                    banner.textContent = data.message;
                    banner.style.display = 'block';
                }
            } catch (err) {
                banner.textContent = 'Server connection error';
                banner.style.display = 'block';
            }
        });
    </script>
</body>
</html>
