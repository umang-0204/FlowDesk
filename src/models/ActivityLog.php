<?php
/**
 * ActivityLog Model (PDO)
 */

require_once __DIR__ . '/../../config/database.php';

class ActivityLog {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function getRecent(int $userId, int $limit = 20): array {
        $stmt = $this->db->prepare("
            SELECT a.*, c.name AS contact_name, u.name AS user_name
            FROM activity_logs a
            LEFT JOIN contacts c ON a.contact_id = c.id
            JOIN users u ON a.user_id = u.id
            WHERE a.user_id = :user_id
            ORDER BY a.created_at DESC
            LIMIT :limit
        ");
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();

        return $stmt->fetchAll();
    }
}
