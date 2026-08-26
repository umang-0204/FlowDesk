<?php
/**
 * Activity Log Model
 */

require_once __DIR__ . '/../../config/database.php';

class Activity {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function getLatest(int $userId, int $limit = 20): array {
        $stmt = $this->db->prepare("
            SELECT 
                al.*, 
                p.title as pdf_title, 
                p.original_filename
            FROM activity_logs al
            LEFT JOIN pdfs p ON al.pdf_id = p.id
            WHERE al.user_id = :user_id
            ORDER BY al.created_at DESC
            LIMIT :limit
        ");
        $stmt->bindValue(':user_id', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll();
    }
}
