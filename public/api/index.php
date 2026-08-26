<?php
/**
 * REST API Central Entry Point & Router for FlowDesk CRM
 */

require_once __DIR__ . '/../../config/config.php';

// CORS & HTTP Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-HTTP-Method-Override');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Request Method Handling
$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'POST' && isset($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'])) {
    $method = strtoupper($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE']);
} elseif ($method === 'POST' && isset($_POST['_method'])) {
    $method = strtoupper($_POST['_method']);
}

// Parse Route Path
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$scriptName = dirname($_SERVER['SCRIPT_NAME']);
if (strpos($uri, $scriptName) === 0) {
    $uri = substr($uri, strlen($scriptName));
}

// Normalize URI
$uri = '/' . trim($uri, '/');
if (strpos($uri, 'api') === 0 || strpos($uri, '/api') === 0) {
    $uri = preg_replace('#^/?api/?#i', '/', $uri);
}
$uri = '/' . trim($uri, '/');

// Include Controllers
require_once __DIR__ . '/../../src/controllers/AuthController.php';
require_once __DIR__ . '/../../src/controllers/ContactController.php';
require_once __DIR__ . '/../../src/controllers/NoteController.php';
require_once __DIR__ . '/../../src/controllers/TagController.php';
require_once __DIR__ . '/../../src/controllers/ActivityController.php';

// Router Dispatch Logic
try {
    // ----------------------------------------------------
    // AUTH ROUTES
    // ----------------------------------------------------
    if ($method === 'POST' && $uri === '/auth/register') {
        (new AuthController())->register();
    } elseif ($method === 'POST' && $uri === '/auth/login') {
        (new AuthController())->login();
    } elseif ($method === 'POST' && $uri === '/auth/logout') {
        (new AuthController())->logout();
    } elseif ($method === 'GET' && ($uri === '/auth/me' || $uri === '/profile')) {
        (new AuthController())->me();
    } elseif (($method === 'PATCH' || $method === 'POST') && $uri === '/profile') {
        (new AuthController())->updateProfile();

    // ----------------------------------------------------
    // STATS & ACTIVITY ROUTES
    // ----------------------------------------------------
    } elseif ($method === 'GET' && $uri === '/stats') {
        (new ContactController())->getStats();
    } elseif ($method === 'GET' && $uri === '/activity') {
        (new ActivityController())->list();

    // ----------------------------------------------------
    // TAGS ROUTES
    // ----------------------------------------------------
    } elseif ($method === 'GET' && $uri === '/tags') {
        (new TagController())->listAll();
    } elseif ($method === 'POST' && $uri === '/tags') {
        (new TagController())->createTag();

    // ----------------------------------------------------
    // CONTACTS & NOTES & TAG ATTACHMENT ROUTES
    // ----------------------------------------------------
    } elseif ($method === 'GET' && $uri === '/contacts') {
        (new ContactController())->index();
    } elseif ($method === 'POST' && $uri === '/contacts') {
        (new ContactController())->create();
    } elseif ($method === 'GET' && preg_match('#^/contacts/(\d+)$#', $uri, $matches)) {
        (new ContactController())->getDetails((int)$matches[1]);
    } elseif (($method === 'PATCH' || $method === 'POST') && preg_match('#^/contacts/(\d+)$#', $uri, $matches)) {
        (new ContactController())->update((int)$matches[1]);
    } elseif ($method === 'DELETE' && preg_match('#^/contacts/(\d+)$#', $uri, $matches)) {
        (new ContactController())->delete((int)$matches[1]);
    } elseif ($method === 'POST' && preg_match('#^/contacts/(\d+)/notes$#', $uri, $matches)) {
        (new NoteController())->addNote((int)$matches[1]);
    } elseif ($method === 'DELETE' && preg_match('#^/notes/(\d+)$#', $uri, $matches)) {
        (new NoteController())->deleteNote((int)$matches[1]);
    } elseif ($method === 'POST' && preg_match('#^/contacts/(\d+)/tags$#', $uri, $matches)) {
        (new TagController())->attachTag((int)$matches[1]);
    } elseif ($method === 'DELETE' && preg_match('#^/contacts/(\d+)/tags/(\d+)$#', $uri, $matches)) {
        (new TagController())->detachTag((int)$matches[1], (int)$matches[2]);

    // ----------------------------------------------------
    // FALLBACK 404
    // ----------------------------------------------------
    } else {
        Response::notFound("API route '{$method} {$uri}' not found.");
    }
} catch (Exception $e) {
    Response::error('Server Exception: ' . $e->getMessage(), null, 500);
}
