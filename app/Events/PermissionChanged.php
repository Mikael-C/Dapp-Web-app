<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PermissionChanged
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $userId;
    public $action;
    public $permission;
    public $metadata;

    public function __construct($userId, $action, $permission, $metadata = [])
    {
        $this->userId = $userId;
        $this->action = $action;
        $this->permission = $permission;
        $this->metadata = $metadata;
    }
}
