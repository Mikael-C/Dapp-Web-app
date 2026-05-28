<?php

namespace App\Listeners;

use App\Events\AccessRequestCreated;
use App\Services\LogService;

class LogAccessRequestCreated
{
    protected $logService;

    public function __construct(LogService $logService)
    {
        $this->logService = $logService;
    }

    public function handle(AccessRequestCreated $event)
    {
        $this->logService->logAccessRequest(
            $event->accessRequest->user_id,
            'created',
            $event->accessRequest->id
        );
    }
}
