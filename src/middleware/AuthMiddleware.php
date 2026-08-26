<?php
/**
 * Authentication Middleware
 */

require_once __DIR__ . '/../helpers/Response.php';

class AuthMiddleware {
    /**
     * Ensures user is logged in. Returns user session array or stops request with 401.
     */
    public static function check(): array {
        if (!isset($_SESSION['user_id']) || empty($_SESSION['user_id'])) {
            Response::unauthorized('Session expired or unauthenticated. Please log in.');
        }

        return [
            'id'    => $_SESSION['user_id'],
            'name'  => $_SESSION['user_name'] ?? '',
            'email' => $_SESSION['user_email'] ?? ''
        ];
    }
}
