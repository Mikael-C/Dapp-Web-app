<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\LogService;
use Illuminate\Http\Request;

class LogController extends Controller
{
    protected $logService;

    public function __construct(LogService $logService)
    {
        $this->logService = $logService;
    }

    public function recent(Request $request)
    {
        try {
            $limit = $request->query('limit', 50);
            $logs = $this->logService->getRecentLogs($limit);

            return response()->json([
                'logs' => $logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'user_id' => $log->user_id,
                        'event' => $log->event,
                        'meta' => $log->meta,
                        'created_at' => $log->created_at,
                        'user' => $log->user ? $log->user->only(['id', 'name', 'email']) : null,
                    ];
                })
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function getMyLogs(Request $request)
    {
        try {
            $limit = $request->query('limit', 50);
            $logs = $this->logService->getUserLogs(auth()->id(), $limit);

            return response()->json([
                'logs' => $logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'event' => $log->event,
                        'meta' => $log->meta,
                        'created_at' => $log->created_at,
                    ];
                })
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function getByEvent(Request $request, $event)
    {
        try {
            $limit = $request->query('limit', 50);
            $logs = $this->logService->getLogsByEvent($event, $limit);

            return response()->json([
                'event' => $event,
                'logs' => $logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'user_id' => $log->user_id,
                        'event' => $log->event,
                        'meta' => $log->meta,
                        'created_at' => $log->created_at,
                        'user' => $log->user ? $log->user->only(['id', 'name', 'email']) : null,
                    ];
                })
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }

    public function paginate(Request $request)
    {
        try {
            $perPage = $request->query('per_page', 25);
            $logs = $this->logService->paginate($perPage);

            return response()->json([
                'data' => $logs->map(function ($log) {
                    return [
                        'id' => $log->id,
                        'user_id' => $log->user_id,
                        'event' => $log->event,
                        'meta' => $log->meta,
                        'created_at' => $log->created_at,
                        'user' => $log->user ? $log->user->only(['id', 'name', 'email']) : null,
                    ];
                }),
                'pagination' => [
                    'total' => $logs->total(),
                    'per_page' => $logs->perPage(),
                    'current_page' => $logs->currentPage(),
                    'last_page' => $logs->lastPage(),
                ]
            ], 200);
        } catch (\Exception $e) {
            return response()->json(['message' => $e->getMessage()], 500);
        }
    }
}
