<?php

namespace App\Events;

use App\Models\AccessRequest;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AccessRequestRejected
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $accessRequest;
    public $reason;

    public function __construct(AccessRequest $accessRequest, $reason = null)
    {
        $this->accessRequest = $accessRequest;
        $this->reason = $reason;
    }
}
