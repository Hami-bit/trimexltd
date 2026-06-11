<?php
function get_db(): mysqli {
    $sample = include __DIR__ . '/config.sample.php';
    $config = @include __DIR__ . '/../config.php';
    if (!is_array($config)) $config = $sample;

    $mysqli = new mysqli($config['db_host'], $config['db_user'], $config['db_pass'], $config['db_name']);
    if ($mysqli->connect_error) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'Database connection failed']);
        exit;
    }
    $mysqli->set_charset('utf8mb4');
    return $mysqli;
}
