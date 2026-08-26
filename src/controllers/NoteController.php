<?php
/**
 * Note Controller (REST API)
 */

require_once __DIR__ . '/../models/Note.php';
require_once __DIR__ . '/../models/Contact.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/Logger.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class NoteController {
    private Note $noteModel;
    private Contact $contactModel;

    public function __construct() {
        $this->noteModel    = new Note();
        $this->contactModel = new Contact();
    }

    public function addNote(int $contactId): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($contactId, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$contactId} not found.");
        }

        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $validator = Validator::make($input)
            ->required('content', 'Note content is required.');

        if ($validator->fails()) {
            Response::error('Validation failed', $validator->errors(), 400);
        }

        $noteId = $this->noteModel->create($contactId, $user['id'], trim($input['content']));
        Logger::log($user['id'], 'NOTE_ADDED', "Added note to {$contact['name']}: " . substr(trim($input['content']), 0, 40) . '...', $contactId);

        $note = $this->noteModel->findById($noteId, $user['id']);
        Response::success(['note' => $note], 'Note added successfully', 201);
    }

    public function deleteNote(int $id): void {
        $user = AuthMiddleware::check();
        $note = $this->noteModel->findById($id, $user['id']);

        if (!$note) {
            Response::notFound("Note with ID {$id} not found.");
        }

        $this->noteModel->delete($id, $user['id']);
        Logger::log($user['id'], 'NOTE_DELETED', "Deleted note from contact timeline", $note['contact_id']);

        Response::success(null, 'Note deleted successfully');
    }
}
