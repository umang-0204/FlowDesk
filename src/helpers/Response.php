<?php
/**
 * REST API JSON Response Helper
 */

class Response {
    public static function json($data = [], int $statusCode = 200): void {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        exit;
    }

    public static function success($data = null, string $message = 'Success', int $statusCode = 200): void {
        self::json([
            'success' => true,
            'message' => $message,
            'data'    => $data
        ], $statusCode);
    }

    public static function error(string $message = 'An error occurred', $errors = null, int $statusCode = 400): void {
        self::json([
            'success' => false,
            'message' => $message,
            'errors'  => $errors
        ], $statusCode);
    }

    public static function unauthorized(string $message = 'Authentication required'): void {
        self::error($message, null, 401);
    }

    public static function forbidden(string $message = 'Access denied'): void {
        self::error($message, null, 403);
    }

    public static function notFound(string $message = 'Resource not found'): void {
        self::error($message, null, 404);
    }
}
