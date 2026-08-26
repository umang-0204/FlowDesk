<?php
/**
 * Tag Model (PDO)
 */

require_once __DIR__ . '/../../config/database.php';

class Tag {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function listAll(): array {
        $stmt = $this->db->query("
            SELECT t.*, COUNT(ct.contact_id) AS contacts_count
            FROM tags t
            LEFT JOIN contact_tags ct ON t.id = ct.tag_id
            GROUP BY t.id
            ORDER BY t.name ASC
        ");
        return $stmt->fetchAll();
    }

    public function findByName(string $name): ?array {
        $stmt = $this->db->prepare("SELECT * FROM tags WHERE LOWER(name) = LOWER(:name)");
        $stmt->execute(['name' => trim($name)]);
        $tag = $stmt->fetch();
        return $tag ?: null;
    }

    public function findById(int $id): ?array {
        $stmt = $this->db->prepare("SELECT * FROM tags WHERE id = :id");
        $stmt->execute(['id' => $id]);
        $tag = $stmt->fetch();
        return $tag ?: null;
    }

    public function create(string $name, string $color = '#3b82f6'): int {
        $name = strtolower(trim($name));
        $existing = $this->findByName($name);
        if ($existing) {
            return (int)$existing['id'];
        }

        $stmt = $this->db->prepare("INSERT INTO tags (name, color) VALUES (:name, :color)");
        $stmt->execute(['name' => $name, 'color' => $color]);
        return (int)$this->db->lastInsertId();
    }

    public function getTagsForContact(int $contactId): array {
        $stmt = $this->db->prepare("
            SELECT t.* 
            FROM tags t
            JOIN contact_tags ct ON t.id = ct.tag_id
            WHERE ct.contact_id = :contact_id
            ORDER BY t.name ASC
        ");
        $stmt->execute(['contact_id' => $contactId]);
        return $stmt->fetchAll();
    }

    public function attachToContact(int $contactId, int $tagId): bool {
        $stmt = $this->db->prepare("
            INSERT IGNORE INTO contact_tags (contact_id, tag_id)
            VALUES (:contact_id, :tag_id)
        ");
        return $stmt->execute([
            'contact_id' => $contactId,
            'tag_id'     => $tagId
        ]);
    }

    public function detachFromContact(int $contactId, int $tagId): bool {
        $stmt = $this->db->prepare("
            DELETE FROM contact_tags 
            WHERE contact_id = :contact_id AND tag_id = :tag_id
        ");
        return $stmt->execute([
            'contact_id' => $contactId,
            'tag_id'     => $tagId
        ]);
    }
}
