<?php

namespace App\Services;

use App\Repositories\SystemLogRepository;

class LogService
{
    protected $logRepository;

    public function __construct(SystemLogRepository $logRepository)
    {
        $this->logRepository = $logRepository;
    }

    public function logEvent($userId, $event, $meta = null)
    {
        return $this->logRepository->create([
            'user_id' => $userId,
            'event' => $event,
            'meta' => is_array($meta) ? json_encode($meta) : $meta
        ]);
    }

    public function logLogin($userId)
    {
        return $this->logEvent($userId, 'user_login', ['ip' => request()->ip()]);
    }

    public function logLogout($userId)
    {
        return $this->logEvent($userId, 'user_logout', ['ip' => request()->ip()]);
    }

    public function logPermissionChange($userId, $action, $targetUserId, $permission)
    {
        return $this->logEvent($userId, 'permission_change', [
            'action' => $action,
            'target_user_id' => $targetUserId,
            'permission' => $permission,
            'ip' => request()->ip()
        ]);
    }

    public function logAccessRequest($userId, $action, $requestId)
    {
        return $this->logEvent($userId, 'access_request', [
            'action' => $action,
            'request_id' => $requestId,
            'ip' => request()->ip()
        ]);
    }

    public function logSecurityEvent($userId, $event, $details)
    {
        return $this->logEvent($userId, "security_$event", [
            'details' => $details,
            'ip' => request()->ip(),
            'user_agent' => request()->userAgent()
        ]);
    }

    public function getUserLogs($userId, $limit = 50)
    {
        return $this->logRepository->getUserLogs($userId, $limit);
    }

    public function getRecentLogs($limit = 100)
    {
        return $this->logRepository->getRecentLogs($limit);
    }

    public function getLogsByEvent($event, $limit = 50)
    {
        return $this->logRepository->getLogsByEvent($event, $limit);
    }

    public function paginate($perPage = 25)
    {
        return $this->logRepository->paginate($perPage);
    }

    public function analyzeLogsForAnomalies($userId, $hours = 24)
    {
        $logs = $this->getUserLogs($userId, 100);
        
        $anomalies = [];
        $failedLogins = $logs->where('event', 'user_login_failed')->count();
        
        if ($failedLogins > 5) {
            $anomalies[] = [
                'type' => 'suspicious_login_attempts',
                'severity' => 'high',
                'count' => $failedLogins
            ];
        }

        return $anomalies;
    }
}
