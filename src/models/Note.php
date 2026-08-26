<?php
/**
 * Note Model (PDO)
 */

require_once __DIR__ . '/../../config/database.php';

class Note {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function create(int $contactId, int $userId, string $content): int {
        $stmt = $this->db->prepare("
            INSERT INTO notes (contact_id, user_id, content, created_at)
            VALUES (:contact_id, :user_id, :content, NOW())
        ");
        $stmt->execute([
            'contact_id' => $contactId,
            'user_id'    => $userId,
            'content'    => $content
        ]);

        return (int)$this->db->lastInsertId();
    }

    public function findById(int $id, int $userId): ?array {
        $stmt = $this->db->prepare("
            SELECT * FROM notes 
            WHERE id = :id AND user_id = :user_id
        ");
        $stmt->execute([
            'id'      => $id,
            'user_id' => $userId
        ]);

        $note = $stmt->fetch();
        return $note ?: null;
    }

    public function getNotesForContact(int $contactId, int $userId): array {
        // Spec requirement: Notes timeline (oldest to newest)
        $stmt = $this->db->prepare("
            SELECT n.*, u.name AS author_name
            FROM notes n
            JOIN users u ON n.user_id = u.id
            WHERE n.contact_id = :contact_id AND n.user_id = :user_id
            ORDER BY n.created_at ASC
        ");
        $stmt->execute([
            'contact_id' => $contactId,
            'user_id'    => $userId
        ]);

        return $stmt->fetchAll();
    }

    public function delete(int $id, int $userId): bool {
        $stmt = $this->db->prepare("
            DELETE FROM notes WHERE id = :id AND user_id = :user_id
        ");
        return $stmt->execute([
            'id'      => $id,
            'user_id' => $userId
        ]);
    }
}
