<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\RequestController;
use App\Http\Controllers\Api\DappController;
use App\Http\Controllers\Api\LogController;

// Public routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Public routes
Route::post('/requests', [RequestController::class, 'store']);

// Protected routes with JWT middleware
Route::middleware(['auth:api'])->group(function () {
    // Auth routes
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);
    Route::get('/auth/me', [AuthController::class, 'me']);

    // Access Request routes
    Route::get('/requests/my', [RequestController::class, 'getMyRequests']);
    Route::get('/requests/pending', [RequestController::class, 'getPending']);
    Route::post('/requests/{id}/approve', [RequestController::class, 'approve']);
    Route::post('/requests/{id}/reject', [RequestController::class, 'reject']);

    // dApp routes
    Route::post('/dapp/generate-signing-request/{requestId}', [DappController::class, 'generateSigningRequest']);
    Route::post('/dapp/approve', [DappController::class, 'approve']);
    Route::get('/dapp/verify/{requestId}', [DappController::class, 'verifyRequest']);

    // Log routes
    Route::get('/logs/recent', [LogController::class, 'recent']);
    Route::get('/logs/my', [LogController::class, 'getMyLogs']);
    Route::get('/logs/event/{event}', [LogController::class, 'getByEvent']);
    Route::get('/logs', [LogController::class, 'paginate']);
});
