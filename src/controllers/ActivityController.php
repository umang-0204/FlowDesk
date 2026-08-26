<?php
/**
 * Activity Controller (REST API)
 */

require_once __DIR__ . '/../models/ActivityLog.php';
require_once __DIR__ . '/../helpers/Response.php';
require_once __DIR__ . '/../middleware/AuthMiddleware.php';

class ActivityController {
    private ActivityLog $activityModel;

    public function __construct() {
        $this->activityModel = new ActivityLog();
    }

    public function list(): void {
        $user = AuthMiddleware::check();
        $limit = isset($_GET['limit']) ? min((int)$_GET['limit'], 50) : 20;

        $logs = $this->activityModel->getRecent($user['id'], $limit);
        Response::success(['activities' => $logs]);
    }
}
