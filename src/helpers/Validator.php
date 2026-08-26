<?php
/**
 * Input Validator & Sanitizer Helper
 */

class Validator {
    private array $data;
    private array $errors = [];

    public function __construct(array $data) {
        $this->data = $data;
    }

    public static function make(array $data): self {
        return new self($data);
    }

    public function required(string $field, string $customMessage = null): self {
        if (!isset($this->data[$field]) || trim((string)$this->data[$field]) === '') {
            $this->errors[$field][] = $customMessage ?: ucfirst($field) . ' is required.';
        }
        return $this;
    }

    public function email(string $field, string $customMessage = null): self {
        if (isset($this->data[$field]) && !empty($this->data[$field])) {
            if (!filter_var($this->data[$field], FILTER_VALIDATE_EMAIL)) {
                $this->errors[$field][] = $customMessage ?: 'Invalid email format.';
            }
        }
        return $this;
    }

    public function minLen(string $field, int $min, string $customMessage = null): self {
        if (isset($this->data[$field]) && strlen((string)$this->data[$field]) < $min) {
            $this->errors[$field][] = $customMessage ?: ucfirst($field) . " must be at least {$min} characters.";
        }
        return $this;
    }

    public function in(string $field, array $allowed, string $customMessage = null): self {
        if (isset($this->data[$field]) && !in_array($this->data[$field], $allowed, true)) {
            $this->errors[$field][] = $customMessage ?: ucfirst($field) . ' value is invalid.';
        }
        return $this;
    }

    public function fails(): bool {
        return !empty($this->errors);
    }

    public function errors(): array {
        return $this->errors;
    }

    public static function sanitize(string $input): string {
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }
}
