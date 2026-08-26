<?php
/**
 * Application Configuration & Initialization
 */

// Error reporting settings
error_reporting(E_ALL);
ini_set('display_errors', '0'); // Set to 0 in REST API to return JSON errors cleanly

// Load .env if present
$envPath = __DIR__ . '/../.env';
if (file_exists($envPath)) {
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($name, $value) = explode('=', $line, 2) + [NULL, NULL];
        if ($name !== NULL) {
            $name = trim($name);
            $value = trim($value, " \t\n\r\0\x0B\"'");
            putenv("{$name}={$value}");
            $_ENV[$name] = $value;
        }
    }
}

// Global Application Constants
define('APP_NAME', getenv('APP_NAME') ?: 'FlowDesk');
define('APP_URL', getenv('APP_URL') ?: 'http://localhost:8000');
define('MAX_UPLOAD_SIZE', (int)(getenv('MAX_UPLOAD_SIZE') ?: 26214400)); // 25 MB
define('UPLOAD_DIR', realpath(__DIR__ . '/../uploads') ?: __DIR__ . '/../uploads');
define('ALLOWED_MIME_TYPES', ['application/pdf']);

// Secure Session Configuration
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_samesite', 'Lax');
    // If running under HTTPS
    if (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') {
        ini_set('session.cookie_secure', '1');
    }
    session_start();
}
