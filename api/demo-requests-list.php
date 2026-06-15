<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if (empty($_SESSION['user'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Unauthorized']);
    exit;
}

$file = dirname(__DIR__) . '/data/demo-requests.jsonl';
$requests = [];

if (file_exists($file)) {
    $lines = file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $row = json_decode($line, true);
        if (is_array($row)) {
            $requests[] = $row;
        }
    }
    $requests = array_reverse($requests);
}

echo json_encode([
    'success' => true,
    'count' => count($requests),
    'requests' => $requests,
]);
