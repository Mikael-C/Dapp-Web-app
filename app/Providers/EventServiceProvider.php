<?php

namespace App\Providers;

use App\Events\AccessRequestCreated;
use App\Events\AccessRequestApproved;
use App\Events\AccessRequestRejected;
use App\Listeners\LogAccessRequestCreated;
use App\Listeners\LogAccessRequestApproved;
use App\Listeners\LogAccessRequestRejected;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        AccessRequestCreated::class => [
            LogAccessRequestCreated::class,
        ],
        AccessRequestApproved::class => [
            LogAccessRequestApproved::class,
        ],
        AccessRequestRejected::class => [
            LogAccessRequestRejected::class,
        ],
    ];

    public function boot(): void
    {
        // Event listening bootstrap
    }

    public function shouldDiscoverEvents(): bool
    {
        return false;
    }
}
