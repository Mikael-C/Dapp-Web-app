# Modular Access & Resource Management System Architecture

## Overview

This project is a multi-tier application that combines:
- a secure PHP backend API (`backend`)
- a React client portal (`frontend`)
- a simulated dApp off-chain approval flow (mock signing)
- a future AI extension (design-only)

The design uses layered separation of concerns (controllers → services → repositories → Eloquent models) and permission-driven authorization.

---

## Backend Architecture (Laravel)

### Request lifecycle & layering

**Controllers** (`backend/app/Http/Controllers/Api/*`)
- Accept HTTP input, run validation (Laravel `$request->validate()` / `Validator::make()`), and return JSON responses.
- Delegate business logic to **Services**.

**Services** (`backend/app/Services/*`)
- `AuthService`: register/login/logout/refresh.
- `PermissionService`: permission + role checks.
- `AccessRequestService`: access request create/approve/reject.
- `LogService`: persist audit/security logs.

**Repositories** (`backend/app/Repositories/*`)
- Abstract persistence with simple CRUD/queries over Eloquent models.

**Models** (`backend/app/Models/*`)
- `User`, `Role`, `Permission`, `AccessRequest`, `SystemLog` and their relationships.

**Events/Listeners**
- Access request state changes fire domain events.
- Listeners asynchronously (Laravel events) write audit logs via `LogService`.

**Middleware**
- JWT authentication: `JwtMiddleware` (used by route group via `auth:api`).
- Sensitive-operation rate limit: `RateLimitSensitiveOperations` (rate limiter keyed by user id + IP).
- Optional RBAC helpers: `CheckPermission`, `CheckRole` (service-driven permission/role checks).

---

## Implemented Backend APIs (mapped to routes)

> All endpoints listed here come from `backend/routes/api.php`.

### Public routes

1) `POST /api/auth/register`
- Controller: `AuthController@register`
- Validation:
  - `name` required string
  - `email` required email unique
  - `password` required string min 6 + confirmed
- Service: `AuthService@register`
  - Hashes password
  - Creates user
  - Assigns default role: `user`
  - Returns `token` + `user` (with roles.permissions)

2) `POST /api/auth/login`
- Controller: `AuthController@login`
- Validation: `email`, `password`
- Service: `AuthService@login`
  - Uses `JWTAuth::attempt()`
  - Loads user with roles.permissions
- Audit:
  - On success: `LogService@logLogin`
  - On failure: `LogService@logSecurityEvent` with `login_failed`

3) `POST /api/requests`
- Controller: `RequestController@store`
- Authorization behavior:
  - If the request is authenticated AND the user lacks `create_request` → 403.
  - Otherwise, submission is allowed (anonymous submission is explicitly allowed by the controller comment).
- Validation:
  - `resource_type` required string
  - `resource_id` nullable string
  - `requested_permission` required string
  - `reason` nullable string
  - `metadata` nullable array
- Service: `AccessRequestService@createRequest`
  - Creates an `access_requests` record with `status=pending`
  - Stores `metadata` as JSON
  - Fires `AccessRequestCreated` event (listener writes audit log)

### Protected routes (`middleware(['auth:api'])`)

1) `POST /api/auth/logout`
- Controller: `AuthController@logout`
- Service: `AuthService@logout`
- Audit: `LogService@logLogout`

2) `POST /api/auth/refresh`
- Controller: `AuthController@refresh`
- Service: `AuthService@refreshToken`

3) `GET /api/auth/me`
- Controller: `AuthController@me`
- Service: `AuthService@getCurrentUser`

4) Access request administration

- `GET /api/requests/my`
  - Controller: `RequestController@getMyRequests`
  - Service: `AccessRequestService@getMyRequests(auth()->id())`

- `GET /api/requests/pending`
  - Controller: `RequestController@getPending`
  - Permission gate (controller-level check):
    - requires `approve_request`
  - Service: `AccessRequestService@getPendingRequests()`

- `POST /api/requests/{id}/approve`
  - Controller: `RequestController@approve`
  - Permission gate: requires `approve_request`
  - Service: `AccessRequestService@approveRequest($id, [auth()->id()])`
    - Repository updates request status to `approved`
    - Fires `AccessRequestApproved` event

- `POST /api/requests/{id}/reject`
  - Controller: `RequestController@reject`
  - Permission gate: requires `approve_request`
  - Validation: optional `reason`
  - Service: `AccessRequestService@rejectRequest($id, $reason)`
    - Repository updates status to `rejected` and writes `metadata.rejection_reason`
    - Fires `AccessRequestRejected` event

5) dApp off-chain signing module

- `POST /api/dapp/generate-signing-request/{requestId}`
  - Controller: `DappController@generateSigningRequest`
  - Looks up request from `GET /api/requests/my` scope:
    - `AccessRequestService->getMyRequests(auth()->id())` then filters by id
  - Creates a nonce (mock)
  - Returns `signing_payload` with:
    - `request_id`, `user_id`, `resource_type`, `resource_id`, `permission`, `timestamp`, `nonce`

- `POST /api/dapp/approve`
  - Controller: `DappController@approve`
  - Validation:
    - `request_id` integer
    - `signature` string
    - `signed_data` nullable array
  - Authorization behavior:
    - Request must belong to the authenticated user (`getMyRequests(...)->where('id', ...)`)
    - Request must be `pending`
  - Signature verification:
    - Mock format check in `verifySignature()`
  - Writes to access request:
    - sets `status=approved`
    - stores `signature`, `signed_at`, `approved_at`
    - merges `metadata` with `signed_data`
  - Audit:
    - `LogService@logAccessRequest(auth()->id(), 'dapp_signed', accessRequest.id)`
  - Returns `contract_interaction` payload from `generateContractCall()`

- `GET /api/dapp/verify/{requestId}`
  - Controller: `DappController@verifyRequest`
  - Permission gate: requires `verify_dapp`
  - Currently returns simulated contract verification response.

6) Audit log APIs

- `GET /api/logs/recent?limit=50`
  - Controller: `LogController@recent`
  - Service: `LogService@getRecentLogs($limit)`
  - Returns log items with embedded `user` when available.

- `GET /api/logs/my?limit=50`
  - Controller: `LogController@getMyLogs`
  - Service: `LogService@getUserLogs(auth()->id(), $limit)`

- `GET /api/logs/event/{event}?limit=50`
  - Controller: `LogController@getByEvent`

- `GET /api/logs?per_page=25`
  - Controller: `LogController@paginate`
  - Service: `LogService@paginate($perPage)`

---

## Access Control Model (RBAC)

### Data

- User ↔ Role: many-to-many via `role_user`
- Role ↔ Permission: many-to-many via `permission_role`

### Authorization checks used in the implementation

- `PermissionService@userHasPermission(userId, permissionName)`
  - checks whether any role attached to the user includes a permission with matching `name`

- Controller-level gates:
  - `create_request` (only enforced for authenticated users in `RequestController@store`)
  - `approve_request` (required for pending list, approve, reject)
  - `verify_dapp` (required for `/dapp/verify/{requestId}`)

- Frontend route gates:
  - `ProtectedRoute` checks permissions from `user.roles[].permissions[]` loaded into Redux auth state.

---

## Audit Logging & Eventing

### Events
- `AccessRequestCreated`
- `AccessRequestApproved`
- `AccessRequestRejected`

### Listeners
- `LogAccessRequestCreated`
  - writes `LogService->logAccessRequest(user_id, 'created', access_request.id)`

- `LogAccessRequestApproved`
  - writes `logAccessRequest(user_id, 'approved', access_request.id)`
  - and writes an additional event log per approver via:
    - `logEvent(approverId, 'access_request_approved', { request_id, target_user_id })`

- `LogAccessRequestRejected`
  - writes `logAccessRequest(user_id, 'rejected', access_request.id)`

### SystemLog persistence
- Model: `SystemLog` → table `system_logs`
- Stored fields: `user_id`, `event`, `meta` (meta is JSON/string as produced by `LogService`).

---

## Data Model Summary (actual tables/columns)

### Auth / identity
- `users`
- `roles` (`name`, `label`)
- `permissions` (`name`, `label`)
- Join tables:
  - `role_user` (user_id, role_id)
  - `permission_role` (permission_id, role_id)

### Access workflow
- `access_requests`
  - `user_id` (nullable with null-on-delete in migrations)
  - `resource_type` (string, non-null)
  - `resource_id` (nullable string)
  - `requested_permission` (string)
  - `reason` (nullable text)
  - `metadata` (json)
  - `status` (`pending` default; later updated to `approved` / `rejected`)
  - `signature` (nullable)
  - `signed_at` (nullable timestamp)
  - `approved_at` (nullable timestamp)

### Audit trail
- `system_logs`
  - `user_id` (nullable)
  - `event` (string)
  - `meta` (text, nullable)

---

## Frontend Architecture (React)

### Routing and guards

- `frontend/src/App.js`
  - uses React Router `Routes` and `ProtectedRoute`
  - protected pages:
    - `/dashboard`
    - `/request` (AccessRequestWizard)
    - `/dapp` (DappDemo)
    - `/audit` (AuditLog)
    - `/requests/pending` gated with `permission="approve_request"`

- `frontend/src/components/ProtectedRoute.js`
  - if no `token` → redirect to `/login`
  - if `permission` prop is provided → checks whether the current user has a role containing a permission with `perm.name === permission`

### State management

- Redux Toolkit slices:
  - `authSlice.js`: stores `token` + `user` in localStorage; user includes roles.permissions loaded from backend.
  - `requestSlice.js`: contains thunks for `POST /requests`, `GET /requests/my`, `GET /requests/pending`.
  - `logSlice.js`: contains thunk for `GET /logs/recent`.

### API client
- `frontend/src/api/api.js`
  - axios instance with `baseURL = REACT_APP_API_URL || http://localhost:8000/api`
  - `Authorization: Bearer <token>` from `localStorage`.
  - On 401: clears token/user from localStorage.

---

## Implemented Frontend Workflows

### 1) Access Request Wizard
- Component: `frontend/src/pages/AccessRequestWizard.js`
- Steps:
  1. **Request Details**: select `resource_type`, `resource_id`, `requested_permission`, `reason`
  2. **Submit Request**: calls `POST /requests`
     - expects `response.data.request.id`
  3. **Sign & Approve**:
     - calls `POST /dapp/generate-signing-request/{requestId}`
     - signs payload locally using `frontend/src/dapp/mockSigner.js` (`signPayload()`)
     - calls `POST /dapp/approve` with `{ request_id, signature, signed_data: signingPayload }`
  4. **Complete**: shows returned `contract_interaction` and stored signature.

### 2) dApp Demo page
- Component: `frontend/src/pages/DappDemo.js`
- Uses the same core dApp endpoints as above (generate signing request + approve) and displays signing/contract interaction.

### 3) Audit log page
- Component: `frontend/src/pages/AuditLog.js`
- Calls `GET /logs/recent`.

### 4) Pending reviews UI
- Page entry in `App.js`: `/requests/pending`
- UI is currently a placeholder card, but the route is permission-gated via `ProtectedRoute permission="approve_request"`.

---

## dApp Off-Chain Mock Signing Module

- `backend/contracts/PermissionAccess.sol`: Solidity stub (not invoked on-chain; contract interaction is simulated).
- `frontend/src/dapp/mockSigner.js`: local mock signing engine.
- dApp flow is mediated by `DappController`:
  - `/dapp/generate-signing-request/{requestId}` returns payload
  - `/dapp/approve` validates mock signature format and updates `access_requests`
  - returns simulated `contract_interaction` data

---

## AI Extension (Design Only)

The AI extension is not implemented in code; it is a documented future architecture.

Proposed modules:
- Risk scoring engine: compute risk per request (metadata/user context)
- Permission evaluator: augment RBAC using contextual signals
- Anomaly detection: analyze audit logs
- Admin assistant: recommend approvals/rejections with explanations

