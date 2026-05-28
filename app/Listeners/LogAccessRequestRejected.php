<?php

namespace App\Listeners;

use App\Events\AccessRequestRejected;
use App\Services\LogService;

class LogAccessRequestRejected
{
    protected $logService;

    public function __construct(LogService $logService)
    {
        $this->logService = $logService;
    }

    public function handle(AccessRequestRejected $event)
    {
        $this->logService->logAccessRequest(
            $event->accessRequest->user_id,
            'rejected',
            $event->accessRequest->id
        );
    }
}
