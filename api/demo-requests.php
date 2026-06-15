<?php
/**
 * SnapServe demo request endpoint for XAMPP.
 * POST JSON or form data:
 * { name, email, phone?, restaurant, schedule_date?, schedule_time? }
 */
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$raw = file_get_contents('php://input');
$body = [];

if (stripos($contentType, 'application/json') !== false) {
    $body = json_decode($raw, true);
} elseif (!empty($_POST)) {
    $body = $_POST;
} else {
    parse_str($raw, $body);
}

if (!is_array($body)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid request body']);
    exit;
}

$name = trim($body['name'] ?? '');
$email = trim($body['email'] ?? '');
$phone = trim($body['phone'] ?? '');
$restaurant = trim($body['restaurant'] ?? '');
$scheduleDate = trim($body['schedule_date'] ?? '');
$scheduleTime = trim($body['schedule_time'] ?? '');

$errors = [];
if (strlen($name) < 2) {
    $errors['name'] = ['Name is required'];
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = ['Valid email is required'];
}
if (strlen($restaurant) < 2) {
    $errors['restaurant'] = ['Restaurant name is required'];
}
if ($scheduleDate !== '' && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $scheduleDate)) {
    $errors['schedule_date'] = ['Valid visit date is required'];
}
if ($scheduleTime !== '' && !preg_match('/^([01]?\d|2[0-3]):[0-5]\d(\s?(am|pm))?$/i', $scheduleTime)) {
    $errors['schedule_time'] = ['Valid time is required (e.g. 10:30 am or 14:30)'];
}

if ($errors) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'Please check your form and try again.',
        'errors' => $errors,
    ]);
    exit;
}

$dataDir = dirname(__DIR__) . '/data';
if (!is_dir($dataDir)) {
    mkdir($dataDir, 0755, true);
}

$record = [
    'id' => bin2hex(random_bytes(8)),
    'name' => $name,
    'email' => $email,
    'phone' => $phone ?: null,
    'restaurant' => $restaurant,
    'schedule_date' => $scheduleDate ?: null,
    'schedule_time' => $scheduleTime ?: null,
    'createdAt' => gmdate('c'),
];

file_put_contents(
    $dataDir . '/demo-requests.jsonl',
    json_encode($record) . PHP_EOL,
    FILE_APPEND | LOCK_EX
);

http_response_code(201);
echo json_encode([
    'success' => true,
    'message' => 'Demo request received. Our team will contact you within 24 hours.',
    'id' => $record['id'],
]);
