<?php
// Secure session cookie settings
$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? 0) == 443;
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'domain' => $_SERVER['HTTP_HOST'] ?? '',
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Server not configured. Copy config.example.php to config.php']);
    exit;
}

$config = require $configPath;
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (!empty($_SESSION['user'])) {
        echo json_encode(['success' => true, 'authenticated' => true, 'user' => $_SESSION['user']]);
    } else {
        echo json_encode(['success' => true, 'authenticated' => false]);
    }
    exit;
}

if ($method === 'DELETE') {
    $_SESSION = [];
    session_destroy();
    echo json_encode(['success' => true, 'message' => 'Signed out']);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$raw = file_get_contents('php://input');
$body = json_decode($raw, true);

if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON body']);
    exit;
}

// Provided credentials
$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

// Determine stored hash: prefer explicit hash entry, fall back to legacy plain password
$storedHash = $config['admin_password_hash'] ?? null;
$legacyPlain = $config['admin_password'] ?? null;

$authenticated = false;
if ($email === ($config['admin_email'] ?? '')) {
    if ($storedHash) {
        if (password_verify($password, $storedHash)) {
            $authenticated = true;
        }
    } elseif ($legacyPlain !== null) {
        // Legacy comparison: plain text (migrate after success)
        if (hash_equals($legacyPlain, $password)) {
            $authenticated = true;
            // Attempt to migrate to a password hash on disk for improved security.
            $newHash = password_hash($legacyPlain, PASSWORD_DEFAULT);
            if ($newHash) {
                $config['admin_password_hash'] = $newHash;
                // Try to write back to config.php safely
                $export = var_export($config, true);
                $php = "<?php\nreturn " . $export . ";\n";
                @file_put_contents($configPath, $php, LOCK_EX);
            }
        }
    }
}

if ($authenticated) {
    // Regenerate session id to prevent fixation and store user info
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'email' => $config['admin_email'],
        'name' => $config['admin_name'],
    ];
    echo json_encode([
        'success' => true,
        'message' => 'Signed in successfully',
        'user' => $_SESSION['user'],
    ]);
    exit;
}

http_response_code(401);
echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
