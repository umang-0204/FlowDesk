<?php
/**
 * Contact Controller (REST API)
 */

require_once __DIR__ . '/../models/Contact.php';
require_once __DIR__ . '/../models/Note.php';
require_once __DIR__ . '/../models/Tag.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/Logger.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ContactController {
    private Contact $contactModel;
    private Note $noteModel;
    private Tag $tagModel;

    public function __construct() {
        $this->contactModel = new Contact();
        $this->noteModel    = new Note();
        $this->tagModel     = new Tag();
    }

    public function index(): void {
        $user = AuthMiddleware::check();
        $search = $_GET['search'] ?? $_GET['q'] ?? null;
        $status = $_GET['status'] ?? null;

        $contacts = $this->contactModel->listAll($user['id'], $search, $status);

        // Attach tags to each contact for chip display
        foreach ($contacts as &$contact) {
            $contact['tags'] = $this->tagModel->getTagsForContact($contact['id']);
        }

        Response::success([
            'contacts' => $contacts,
            'total'    => count($contacts)
        ]);
    }

    public function create(): void {
        $user = AuthMiddleware::check();
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $validator = Validator::make($input)
            ->required('name', 'Contact name is required.')
            ->required('email', 'Email address is required.')
            ->email('email')
            ->required('company', 'Company name is required.');

        if ($validator->fails()) {
            Response::error('Validation failed', $validator->errors(), 400);
        }

        $status = strtolower($input['status'] ?? 'lead');
        if (!in_array($status, ['lead', 'active', 'churned'])) {
            $status = 'lead';
        }

        $phone = $input['phone'] ?? null;

        $contactId = $this->contactModel->create(
            $user['id'],
            $input['name'],
            $input['email'],
            $phone,
            $input['company'],
            $status
        );

        // Attach initial tags if provided
        if (!empty($input['tags']) && is_array($input['tags'])) {
            foreach ($input['tags'] as $tagName) {
                $tagId = $this->tagModel->create($tagName);
                $this->tagModel->attachToContact($contactId, $tagId);
            }
        }

        Logger::log($user['id'], 'CONTACT_CREATED', "Created new contact: {$input['name']} ({$input['company']})", $contactId);

        $contact = $this->contactModel->findById($contactId, $user['id']);
        $contact['tags'] = $this->tagModel->getTagsForContact($contactId);

        Response::success(['contact' => $contact], 'Contact created successfully', 201);
    }

    public function getDetails(int $id): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($id, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$id} not found.");
        }

        $contact['notes'] = $this->noteModel->getNotesForContact($id, $user['id']);
        $contact['tags']  = $this->tagModel->getTagsForContact($id);

        Response::success(['contact' => $contact]);
    }

    public function update(int $id): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($id, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$id} not found.");
        }

        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $oldStatus = $contact['status'];
        $updated = $this->contactModel->update($id, $user['id'], $input);

        if ($updated) {
            $updatedContact = $this->contactModel->findById($id, $user['id']);

            if (isset($input['status']) && $input['status'] !== $oldStatus) {
                Logger::log(
                    $user['id'], 
                    'STATUS_UPDATED', 
                    "Updated status for {$contact['name']} from '{$oldStatus}' to '{$input['status']}'", 
                    $id
                );
            } else {
                Logger::log($user['id'], 'CONTACT_UPDATED', "Updated details for contact {$contact['name']}", $id);
            }

            $updatedContact['tags'] = $this->tagModel->getTagsForContact($id);
            $updatedContact['notes'] = $this->noteModel->getNotesForContact($id, $user['id']);

            Response::success(['contact' => $updatedContact], 'Contact updated successfully');
        } else {
            Response::error('No fields updated or update failed', null, 400);
        }
    }

    public function delete(int $id): void {
        $user = AuthMiddleware::check();
        $contact = $this->contactModel->findById($id, $user['id']);

        if (!$contact) {
            Response::notFound("Contact with ID {$id} not found.");
        }

        $this->contactModel->delete($id, $user['id']);
        Logger::log($user['id'], 'CONTACT_DELETED', "Deleted contact: {$contact['name']} ({$contact['company']})");

        Response::success(null, 'Contact deleted successfully');
    }

    public function getStats(): void {
        $user = AuthMiddleware::check();
        $stats = $this->contactModel->getStats($user['id']);
        Response::success(['stats' => $stats]);
    }
}
