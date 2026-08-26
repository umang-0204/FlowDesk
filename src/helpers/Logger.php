<?php
/**
 * System Activity Logging Helper for FlowDesk CRM
 */

require_once __DIR__ . '/../../config/database.php';

class Logger {
    public static function log(int $userId, string $eventType, string $description, ?int $contactId = null): bool {
        try {
            $db = Database::getConnection();
            $stmt = $db->prepare("
                INSERT INTO activity_logs (user_id, contact_id, event_type, description, created_at)
                VALUES (:user_id, :contact_id, :event_type, :description, NOW())
            ");
            return $stmt->execute([
                'user_id'     => $userId,
                'contact_id'  => $contactId,
                'event_type'  => $eventType,
                'description' => $description
            ]);
        } catch (Exception $e) {
            error_log("Failed to insert activity log: " . $e->getMessage());
            return false;
        }
    }
}
