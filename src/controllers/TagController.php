<?php
/**
 * Tag Controller (REST API)
 */

require_once __DIR__ . '/../models/Tag.php';
require_once __DIR__ . '/../models/Contact.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/Logger.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class TagController {
    private Tag $tagModel;
    private Contact $contactModel;

    public function __construct() {
        $this->tagModel     = new Tag();
        $this->contactModel = new Contact();
    }

    public function listAll(): void {
        AuthMiddleware::check();
        $tags = $this->tagModel->listAll();
        Response::success(['tags' => $tags]);
    }

    public function createTag(): void {
        AuthMiddleware::check();
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $validator = Validator::make($input)
            ->required('name', 'Tag name is required.');

        if ($validator->fails()) {
            Response::error('Validation failed', $validator->errors(), 400);
        }

        $color = $input['color'] ?? '#3b82f6';
        $tagId = $this->tagModel->create($input['name'], $color);
        $tag   = $this->tagModel->findById($tagId);

        Response::success(['tag' => $tag], 'Tag created successfully', 201);
    }

    public function attachTag(int $contactId): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($contactId, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$contactId} not found.");
        }

        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $tagId = null;
        $tagName = null;

        if (!empty($input['tag_id'])) {
            $tagId = (int)$input['tag_id'];
            $tag = $this->tagModel->findById($tagId);
            if ($tag) {
                $tagName = $tag['name'];
            }
        } elseif (!empty($input['name'])) {
            $tagName = trim($input['name']);
            $color = $input['color'] ?? '#3b82f6';
            $tagId = $this->tagModel->create($tagName, $color);
        }

        if (!$tagId) {
            Response::error('Tag name or valid tag_id is required.', null, 400);
        }

        $this->tagModel->attachToContact($contactId, $tagId);
        Logger::log($user['id'], 'TAG_ATTACHED', "Attached tag '{$tagName}' to contact {$contact['name']}", $contactId);

        $tags = $this->tagModel->getTagsForContact($contactId);
        Response::success(['tags' => $tags], 'Tag attached successfully');
    }

    public function detachTag(int $contactId, int $tagId): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($contactId, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$contactId} not found.");
        }

        $tag = $this->tagModel->findById($tagId);
        $tagName = $tag ? $tag['name'] : "ID {$tagId}";

        $this->tagModel->detachFromContact($contactId, $tagId);
        Logger::log($user['id'], 'TAG_REMOVED', "Removed tag '{$tagName}' from contact {$contact['name']}", $contactId);

        $tags = $this->tagModel->getTagsForContact($contactId);
        Response::success(['tags' => $tags], 'Tag removed successfully');
    }
}
