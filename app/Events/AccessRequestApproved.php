<?php

namespace App\Events;

use App\Models\AccessRequest;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AccessRequestApproved
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $accessRequest;
    public $approverIds;

    public function __construct(AccessRequest $accessRequest, array $approverIds = [])
    {
        $this->accessRequest = $accessRequest;
        $this->approverIds = $approverIds;
    }
}
