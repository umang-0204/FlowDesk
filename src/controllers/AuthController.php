<?php
/**
 * Auth & User Controller
 */

require_once __DIR__ . '/../models/User.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../helpers/Validator.php';
require_once __DIR__ . '/../helpers/Logger.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class AuthController {
    private User $userModel;

    public function __construct() {
        $this->userModel = new User();
    }

    public function register(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
        
        $validator = Validator::make($input)
            ->required('name', 'Full name is required.')
            ->required('email', 'Email address is required.')
            ->email('email')
            ->required('password', 'Password is required.')
            ->minLen('password', 6, 'Password must be at least 6 characters long.');

        if ($validator->fails()) {
            Response::error('Validation failed', $validator->errors(), 400);
        }

        $existing = $this->userModel->findByEmail($input['email']);
        if ($existing) {
            Response::error('An account with this email already exists.', ['email' => ['Email is already registered.']], 400);
        }

        $userId = $this->userModel->create($input['name'], $input['email'], $input['password']);
        $user = $this->userModel->findById($userId);

        // Auto login after registration
        $_SESSION['user_id']    = $user['id'];
        $_SESSION['user_name']  = $user['name'];
        $_SESSION['user_email'] = $user['email'];

        Logger::log($userId, 'USER_REGISTER', 'User registered new account');

        Response::success([
            'user' => $user
        ], 'Registration successful', 201);
    }

    public function login(): void {
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $validator = Validator::make($input)
            ->required('email', 'Email is required.')
            ->email('email')
            ->required('password', 'Password is required.');

        if ($validator->fails()) {
            Response::error('Validation failed', $validator->errors(), 400);
        }

        $user = $this->userModel->findByEmail($input['email']);
        if (!$user || !password_verify($input['password'], $user['password_hash'])) {
            Response::error('Invalid email or password credentials.', null, 401);
        }

        // Session fixation protection
        session_regenerate_id(true);
        $_SESSION['user_id']    = $user['id'];
        $_SESSION['user_name']  = $user['name'];
        $_SESSION['user_email'] = $user['email'];

        Logger::log($user['id'], 'USER_LOGIN', 'User logged in successfully');

        unset($user['password_hash']);

        Response::success([
            'user' => $user
        ], 'Login successful');
    }

    public function logout(): void {
        if (isset($_SESSION['user_id'])) {
            Logger::log($_SESSION['user_id'], 'USER_LOGOUT', 'User logged out');
        }
        $_SESSION = array();
        if (ini_get("session.use_cookies")) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000,
                $params["path"], $params["domain"],
                $params["secure"], $params["httponly"]
            );
        }
        session_destroy();

        Response::success(null, 'Logged out successfully');
    }

    public function me(): void {
        $sessionUser = AuthMiddleware::check();
        $user = $this->userModel->findById($sessionUser['id']);
        if (!$user) {
            Response::notFound('User profile not found.');
        }

        Response::success([
            'user' => $user
        ]);
    }

    public function searchUsers(): void {
        $currentUser = AuthMiddleware::check();
        $query = $_GET['q'] ?? '';

        if (strlen(trim($query)) < 2) {
            Response::success([]);
        }

        $users = $this->userModel->searchByEmail($query, $currentUser['id']);
        Response::success($users);
    }

    public function updateProfile(): void {
        $currentUser = AuthMiddleware::check();
        $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        $validator = Validator::make($input)
            ->required('name', 'Name is required.')
            ->required('email', 'Email is required.')
            ->email('email');

        if ($validator->fails()) {
            Response::error('Validation error', $validator->errors(), 400);
        }

        // Check if updating email to one that exists elsewhere
        $existing = $this->userModel->findByEmail($input['email']);
        if ($existing && (int)$existing['id'] !== $currentUser['id']) {
            Response::error('Email address is already in use by another user.', null, 400);
        }

        $this->userModel->updateProfile(
            $currentUser['id'],
            $input['name'],
            $input['email'],
            $input['bio'] ?? null,
            $input['theme_preference'] ?? 'dark'
        );

        // Update password if provided
        if (!empty($input['new_password'])) {
            if (strlen($input['new_password']) < 6) {
                Response::error('New password must be at least 6 characters long.', null, 400);
            }
            $this->userModel->updatePassword($currentUser['id'], $input['new_password']);
            Logger::log($currentUser['id'], 'USER_PASSWORD_CHANGE', 'User updated account password');
        }

        $_SESSION['user_name']  = $input['name'];
        $_SESSION['user_email'] = $input['email'];

        Logger::log($currentUser['id'], 'USER_PROFILE_UPDATE', 'User updated profile information');

        $updatedUser = $this->userModel->findById($currentUser['id']);
        Response::success(['user' => $updatedUser], 'Profile updated successfully');
    }
}
