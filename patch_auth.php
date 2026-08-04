<?php
$files = glob(__DIR__ . '/api/*.php');
foreach ($files as $file) {
    if (basename($file) === 'auth.php') continue;
    $content = file_get_contents($file);
    if (strpos($content, 'if (!isset($_SESSION[\'user_id\']))') === false) {
        $patch = "\nif (!isset(\$_SESSION['user_id'])) {\n    http_response_code(401);\n    echo json_encode(['success' => false, 'message' => 'Unauthorized access']);\n    exit;\n}\n";
        $content = str_replace("session_start();", "session_start();" . $patch, $content);
        file_put_contents($file, $content);
        echo "Patched: " . basename($file) . "\n";
    }
}
echo "Done.";
