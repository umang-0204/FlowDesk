<?php
/**
 * User Data Model
 */

require_once __DIR__ . '/../../config/database.php';

class User {
    private PDO $db;

    public function __construct() {
        $this->db = Database::getConnection();
    }

    public function create(string $name, string $email, string $password): int {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $this->db->prepare("
            INSERT INTO users (name, email, password_hash, created_at, updated_at)
            VALUES (:name, :email, :password_hash, NOW(), NOW())
        ");
        $stmt->execute([
            'name'          => $name,
            'email'         => strtolower(trim($email)),
            'password_hash' => $hash
        ]);
        return (int)$this->db->lastInsertId();
    }

    public function findByEmail(string $email): ?array {
        $stmt = $this->db->prepare("SELECT * FROM users WHERE email = :email LIMIT 1");
        $stmt->execute(['email' => strtolower(trim($email))]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function findById(int $id): ?array {
        $stmt = $this->db->prepare("
            SELECT id, name, email, avatar_url, bio, theme_preference, created_at, updated_at 
            FROM users WHERE id = :id LIMIT 1
        ");
        $stmt->execute(['id' => $id]);
        $user = $stmt->fetch();
        return $user ?: null;
    }

    public function searchByEmail(string $query, int $excludeUserId): array {
        $stmt = $this->db->prepare("
            SELECT id, name, email, avatar_url 
            FROM users 
            WHERE email LIKE :query AND id != :exclude_id 
            LIMIT 10
        ");
        $stmt->execute([
            'query'      => '%' . trim($query) . '%',
            'exclude_id' => $excludeUserId
        ]);
        return $stmt->fetchAll();
    }

    public function updateProfile(int $id, string $name, string $email, ?string $bio = null, ?string $theme = 'dark'): bool {
        $stmt = $this->db->prepare("
            UPDATE users 
            SET name = :name, email = :email, bio = :bio, theme_preference = :theme, updated_at = NOW() 
            WHERE id = :id
        ");
        return $stmt->execute([
            'name'  => $name,
            'email' => strtolower(trim($email)),
            'bio'   => $bio,
            'theme' => $theme,
            'id'    => $id
        ]);
    }

    public function updatePassword(int $id, string $newPassword): bool {
        $hash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $this->db->prepare("UPDATE users SET password_hash = :hash, updated_at = NOW() WHERE id = :id");
        return $stmt->execute(['hash' => $hash, 'id' => $id]);
    }
}
