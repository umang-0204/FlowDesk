<?php
/**
 * Contact Model (PDO)
 */

require_once __DIR__ . '/../../config/database.php';

class Contact {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function create(int $userId, string $name, string $email, ?string $phone, string $company, string $status = 'lead'): int {
        $stmt = $this->db->prepare("
            INSERT INTO contacts (user_id, name, email, phone, company, status, created_at, updated_at)
            VALUES (:user_id, :name, :email, :phone, :company, :status, NOW(), NOW())
        ");
        $stmt->execute([
            'user_id' => $userId,
            'name'    => $name,
            'email'   => $email,
            'phone'   => $phone,
            'company' => $company,
            'status'  => $status
        ]);

        return (int)$this->db->lastInsertId();
    }

    public function findById(int $id, int $userId): ?array {
        $stmt = $this->db->prepare("
            SELECT * FROM contacts 
            WHERE id = :id AND user_id = :user_id
        ");
        $stmt->execute([
            'id'      => $id,
            'user_id' => $userId
        ]);

        $contact = $stmt->fetch();
        return $contact ?: null;
    }

    public function listAll(int $userId, ?string $search = null, ?string $status = null): array {
        $sql = "SELECT c.*, 
                COUNT(DISTINCT n.id) AS notes_count
                FROM contacts c
                LEFT JOIN notes n ON c.id = n.contact_id
                WHERE c.user_id = :user_id";
        
        $params = ['user_id' => $userId];

        if (!empty($search)) {
            $sql .= " AND (c.name LIKE :search OR c.email LIKE :search OR c.company LIKE :search)";
            $params['search'] = '%' . $search . '%';
        }

        if (!empty($status) && in_array($status, ['lead', 'active', 'churned'])) {
            $sql .= " AND c.status = :status";
            $params['status'] = $status;
        }

        $sql .= " GROUP BY c.id ORDER BY c.created_at DESC";

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function update(int $id, int $userId, array $data): bool {
        $fields = [];
        $params = ['id' => $id, 'user_id' => $userId];

        if (isset($data['name'])) {
            $fields[] = "name = :name";
            $params['name'] = $data['name'];
        }
        if (isset($data['email'])) {
            $fields[] = "email = :email";
            $params['email'] = $data['email'];
        }
        if (array_key_exists('phone', $data)) {
            $fields[] = "phone = :phone";
            $params['phone'] = $data['phone'];
        }
        if (isset($data['company'])) {
            $fields[] = "company = :company";
            $params['company'] = $data['company'];
        }
        if (isset($data['status']) && in_array($data['status'], ['lead', 'active', 'churned'])) {
            $fields[] = "status = :status";
            $params['status'] = $data['status'];
        }

        if (empty($fields)) {
            return false;
        }

        $fields[] = "updated_at = NOW()";
        $sql = "UPDATE contacts SET " . implode(', ', $fields) . " WHERE id = :id AND user_id = :user_id";

        $stmt = $this->db->prepare($sql);
        return $stmt->execute($params);
    }

    public function delete(int $id, int $userId): bool {
        $stmt = $this->db->prepare("
            DELETE FROM contacts WHERE id = :id AND user_id = :user_id
        ");
        return $stmt->execute([
            'id'      => $id,
            'user_id' => $userId
        ]);
    }

    public function getStats(int $userId): array {
        $stmt = $this->db->prepare("
            SELECT 
                COUNT(*) AS total_contacts,
                SUM(CASE WHEN status = 'lead' THEN 1 ELSE 0 END) AS lead_count,
                SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active_count,
                SUM(CASE WHEN status = 'churned' THEN 1 ELSE 0 END) AS churned_count
            FROM contacts
            WHERE user_id = :user_id
        ");
        $stmt->execute(['user_id' => $userId]);
        $counts = $stmt->fetch();

        // Also get total notes count
        $stmt2 = $this->db->prepare("SELECT COUNT(*) FROM notes WHERE user_id = :user_id");
        $stmt2->execute(['user_id' => $userId]);
        $totalNotes = (int)$stmt2->fetchColumn();

        return [
            'total_contacts' => (int)($counts['total_contacts'] ?? 0),
            'lead_count'     => (int)($counts['lead_count'] ?? 0),
            'active_count'   => (int)($counts['active_count'] ?? 0),
            'churned_count'  => (int)($counts['churned_count'] ?? 0),
            'total_notes'    => $totalNotes
        ];
    }
}
