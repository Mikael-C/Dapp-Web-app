# Eraser.io Architecture Diagram (up-to-date)

## Goal
Document the implemented multi-tier architecture (backend API, frontend portal, dApp off-chain signing flow, and audit logging), and separately list the future AI extension.

---

## Diagram Nodes (what to place in eraser.io)

### Frontend (Client Portal)
- `frontend/src/App.js`
  - React Router + sidebar navigation + page layout
- `frontend/src/components/ProtectedRoute.js`
  - route guard using Redux `auth.token` and user `roles[].permissions[]`
- `frontend/src/pages/AccessRequestWizard.js`
  - multi-step request creation + signing + approval
- `frontend/src/pages/DappDemo.js`
  - dApp signing/approval demonstration page
- `frontend/src/pages/AuditLog.js`
  - audit log feed
- `frontend/src/api/api.js`
  - axios API client attaches `Authorization: Bearer <token>`
- Redux state:
  - `frontend/src/store/slices/authSlice.js`
  - `frontend/src/store/slices/requestSlice.js`
  - `frontend/src/store/slices/logSlice.js`

### Backend (Laravel API)
- `backend/routes/api.php`
  - public auth + public request submission
  - protected group (`auth:api`) for all other flows
- Controllers:
  - `backend/app/Http/Controllers/Api/AuthController.php`
  - `backend/app/Http/Controllers/Api/RequestController.php`
  - `backend/app/Http/Controllers/Api/DappController.php`
  - `backend/app/Http/Controllers/Api/LogController.php`
- Middleware:
  - `backend/app/Http/Middleware/JwtMiddleware.php`
  - `backend/app/Http/Middleware/RateLimitSensitiveOperations.php`
  - (helpers) `backend/app/Http/Middleware/CheckPermission.php`, `CheckRole.php`
- Services:
  - `backend/app/Services/AuthService.php`
  - `backend/app/Services/PermissionService.php`
  - `backend/app/Services/AccessRequestService.php`
  - `backend/app/Services/LogService.php`
- Repositories:
  - `backend/app/Repositories/UserRepository.php`
  - `backend/app/Repositories/PermissionRepository.php`
  - `backend/app/Repositories/RoleRepository.php`
  - `backend/app/Repositories/AccessRequestRepository.php`
  - `backend/app/Repositories/SystemLogRepository.php`
- Models:
  - `backend/app/Models/User.php`
  - `backend/app/Models/Role.php`
  - `backend/app/Models/Permission.php`
  - `backend/app/Models/AccessRequest.php`
  - `backend/app/Models/SystemLog.php`
- Events/Listeners:
  - Events: `AccessRequestCreated`, `AccessRequestApproved`, `AccessRequestRejected`
  - Listeners: `LogAccessRequestCreated`, `LogAccessRequestApproved`, `LogAccessRequestRejected`

### dApp (Off-chain signing + simulated contract interaction)
- `frontend/src/dapp/mockSigner.js`
- Solidity stub: `backend/contracts/PermissionAccess.sol`
- API endpoints:
  - `POST /api/dapp/generate-signing-request/{requestId}`
  - `POST /api/dapp/approve`
  - `GET /api/dapp/verify/{requestId}`

### Data Store (tables)
- `users`
- `roles`
- `permissions`
- `role_user` (join)
- `permission_role` (join)
- `access_requests`
- `system_logs`

---

## Relationships & Data Flow (paste as eraser.io text)

```
[Client Portal: React App]
  -> [axios API client: frontend/src/api/api.js]
  -> [Laravel API: backend/routes/api.php]

[Auth UI]
  -> [AuthController]
  -> [AuthService]
  -> [UserRepository]
  -> [User model]
  -> [users]
  -> [roles via role_user]
  -> [permissions via permission_role]

[AccessRequestWizard]
  -> POST /api/requests (RequestController@store)
  -> [AccessRequestService]
  -> [AccessRequestRepository]
  -> [access_requests]
  -> emits [AccessRequestCreated]
  -> [LogAccessRequestCreated listener]
  -> [LogService]
  -> [SystemLogRepository]
  -> [system_logs]

[Admin Pending Reviews]
  -> GET /api/requests/pending (RequestController@getPending)
  -> permission gate: approve_request (PermissionService)

[Admin Approve/Reject]
  -> POST /api/requests/{id}/approve (RequestController@approve)
  -> [AccessRequestService@approveRequest]
  -> [AccessRequestRepository@approve] updates status=approved
  -> emits [AccessRequestApproved]
  -> [LogAccessRequestApproved listener]
  -> [LogService] -> [system_logs]

  -> POST /api/requests/{id}/reject (RequestController@reject)
  -> [AccessRequestService@rejectRequest]
  -> [AccessRequestRepository@reject] updates status=rejected + metadata.rejection_reason
  -> emits [AccessRequestRejected]
  -> [LogAccessRequestRejected listener]
  -> [LogService] -> [system_logs]

[dApp Off-chain Signing]
  -> POST /api/dapp/generate-signing-request/{requestId} (DappController@generateSigningRequest)
  -> returns signing_payload (mock nonce)
  -> [frontend/src/dapp/mockSigner.js]
  -> POST /api/dapp/approve (DappController@approve)
  -> verifies mock signature format
  -> updates [access_requests] (status=approved + signature/signed_at/approved_at + metadata merge)
  -> LogService.logAccessRequest(user_id, 'dapp_signed', access_request_id)
  -> returns contract_interaction (simulated)

[Audit Log UI]
  -> GET /api/logs/recent (LogController@recent)
  -> [LogService@getRecentLogs]
  -> [SystemLogRepository]
  -> [system_logs]

[Middleware]
  -> [JwtMiddleware] (JWT auth)
  -> [RateLimitSensitiveOperations] (sensitive op throttling)

[Future AI Extension (design only)]
  -> Risk scoring engine
  -> Permission evaluator (ABAC augmentation)
  -> Log anomaly detection
  -> Admin recommendation assistant
```

---

## Implemented vs Future
- Implemented: everything described under Frontend, Backend, dApp off-chain mock signing, middleware, events/listeners, and the actual DB tables.
- Future (design-only): AI risk scoring / anomaly detection / recommendation assistant (not present as executable code).

