<?php

namespace App\Repositories;

use App\Models\SystemLog;
use Illuminate\Database\Eloquent\Collection;
use Carbon\Carbon;

class SystemLogRepository
{
    protected $model;

    public function __construct(SystemLog $model)
    {
        $this->model = $model;
    }

    public function create(array $data): SystemLog
    {
        return $this->model->create($data);
    }

    public function findById($id): ?SystemLog
    {
        return $this->model->find($id);
    }

    public function getUserLogs($userId, $limit = 50): Collection
    {
        return $this->model
            ->where('user_id', $userId)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getRecentLogs($limit = 100): Collection
    {
        return $this->model
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getLogsByEvent($event, $limit = 50): Collection
    {
        return $this->model
            ->where('event', $event)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getLogsBetweenDates(Carbon $start, Carbon $end)
    {
        return $this->model
            ->whereBetween('created_at', [$start, $end])
            ->orderBy('created_at', 'desc')
            ->paginate(25);
    }

    public function paginate($perPage = 25)
    {
        return $this->model->orderBy('created_at', 'desc')->paginate($perPage);
    }

    public function deleteOlderThan(Carbon $date): int
    {
        return $this->model->where('created_at', '<', $date)->delete();
    }
}
