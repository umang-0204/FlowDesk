<?php
/**
 * Safe File Upload & Storage Helper
 */

class FileHelper {
    /**
     * Validates an uploaded PDF file safely on the server side.
     */
    public static function validatePdfUpload(array $file): array {
        if (!isset($file['error']) || is_array($file['error'])) {
            return ['valid' => false, 'error' => 'Invalid upload parameters.'];
        }

        switch ($file['error']) {
            case UPLOAD_ERR_OK:
                break;
            case UPLOAD_ERR_INI_SIZE:
            case UPLOAD_ERR_FORM_SIZE:
                return ['valid' => false, 'error' => 'File exceeds maximum upload size limit.'];
            case UPLOAD_ERR_PARTIAL:
                return ['valid' => false, 'error' => 'File was only partially uploaded.'];
            case UPLOAD_ERR_NO_FILE:
                return ['valid' => false, 'error' => 'No file was uploaded.'];
            default:
                return ['valid' => false, 'error' => 'Unknown file upload error.'];
        }

        // File size check
        if ($file['size'] > MAX_UPLOAD_SIZE) {
            $maxMb = round(MAX_UPLOAD_SIZE / (1024 * 1024));
            return ['valid' => false, 'error' => "File exceeds maximum size of {$maxMb}MB."];
        }

        // File extension check
        $originalName = basename($file['name']);
        $ext = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
        if ($ext !== 'pdf') {
            return ['valid' => false, 'error' => 'Only PDF files (.pdf) are allowed.'];
        }

        // MIME Type validation using finfo
        if (function_exists('finfo_open')) {
            $finfo = finfo_open(FILEINFO_MIME_TYPE);
            $mimeType = finfo_file($finfo, $file['tmp_name']);
            finfo_close($finfo);

            if ($mimeType !== 'application/pdf') {
                return ['valid' => false, 'error' => 'File contents do not match valid PDF MIME type.'];
            }
        }

        return ['valid' => true, 'error' => null];
    }

    /**
     * Saves an uploaded file securely into UPLOAD_DIR with a randomized filename.
     */
    public static function storeUploadedFile(array $file): ?array {
        $uploadDir = UPLOAD_DIR;
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $originalFilename = self::sanitizeFilename($file['name']);
        $uniqueHex = bin2hex(random_bytes(16));
        $storedFilename = $uniqueHex . '.pdf';
        $destination = $uploadDir . '/' . $storedFilename;

        if (move_uploaded_file($file['tmp_name'], $destination)) {
            return [
                'original_filename' => $originalFilename,
                'stored_filename'   => $storedFilename,
                'file_path'         => $destination,
                'file_size'         => $file['size'],
                'mime_type'         => 'application/pdf'
            ];
        }

        return null;
    }

    /**
     * Delete file from server storage.
     */
    public static function deleteStoredFile(string $filePath): bool {
        if (file_exists($filePath) && is_file($filePath)) {
            return @unlink($filePath);
        }
        return false;
    }

    /**
     * Sanitizes filename to prevent header injection or directory traversal.
     */
    public static function sanitizeFilename(string $filename): string {
        $filename = preg_replace('/[^a-zA-Z0-9_\.-]/', '_', $filename);
        return trim($filename, '.');
    }
}
