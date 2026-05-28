<?php

namespace App\Listeners;

use App\Events\AccessRequestApproved;
use App\Services\LogService;

class LogAccessRequestApproved
{
    protected $logService;

    public function __construct(LogService $logService)
    {
        $this->logService = $logService;
    }

    public function handle(AccessRequestApproved $event)
    {
        $this->logService->logAccessRequest(
            $event->accessRequest->user_id,
            'approved',
            $event->accessRequest->id
        );

        // Log for each approver
        foreach ($event->approverIds as $approverId) {
            $this->logService->logEvent($approverId, 'access_request_approved', [
                'request_id' => $event->accessRequest->id,
                'target_user_id' => $event->accessRequest->user_id
            ]);
        }
    }
}
