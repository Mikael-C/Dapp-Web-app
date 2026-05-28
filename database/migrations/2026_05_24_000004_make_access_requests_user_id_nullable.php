<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('access_requests')) {
            return;
        }

        $driver = DB::getDriverName();

        if ($driver === 'sqlite') {
            Schema::disableForeignKeyConstraints();

            DB::statement(<<<'SQL'
CREATE TABLE access_requests_new (
    id integer primary key autoincrement,
    user_id integer null,
    resource_type varchar(255) not null,
    resource_id varchar(255) null,
    requested_permission varchar(255) not null,
    reason text null,
    metadata text null,
    status varchar(255) not null default 'pending',
    signature varchar(255) null,
    signed_at datetime null,
    approved_at datetime null,
    created_at datetime null,
    updated_at datetime null,
    foreign key(user_id) references users(id) on delete set null
)
SQL
            );

            DB::statement(<<<'SQL'
INSERT INTO access_requests_new (
    id, user_id, resource_type, resource_id, requested_permission,
    reason, metadata, status, signature, signed_at, approved_at,
    created_at, updated_at
)
SELECT
    id, user_id, resource_type, resource_id, requested_permission,
    reason, metadata, status, signature, signed_at, approved_at,
    created_at, updated_at
FROM access_requests
SQL
            );

            Schema::drop('access_requests');
            Schema::rename('access_requests_new', 'access_requests');
            Schema::enableForeignKeyConstraints();
        } else {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->dropForeign(['user_id']);
            });

            Schema::table('access_requests', function (Blueprint $table) {
                $table->unsignedBigInteger('user_id')->nullable()->change();
                $table->foreign('user_id')->references('id')->on('users')->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (!Schema::hasTable('access_requests')) {
            return;
        }

        $driver = DB::getDriverName();

        if ($driver === 'sqlite') {
            Schema::disableForeignKeyConstraints();

            DB::statement(<<<'SQL'
CREATE TABLE access_requests_old (
    id integer primary key autoincrement,
    user_id integer not null,
    resource_type varchar(255) not null,
    resource_id varchar(255) null,
    requested_permission varchar(255) not null,
    reason text null,
    metadata text null,
    status varchar(255) not null default 'pending',
    signature varchar(255) null,
    signed_at datetime null,
    approved_at datetime null,
    created_at datetime null,
    updated_at datetime null,
    foreign key(user_id) references users(id) on delete cascade
)
SQL
            );

            DB::statement(<<<'SQL'
INSERT INTO access_requests_old (
    id, user_id, resource_type, resource_id, requested_permission,
    reason, metadata, status, signature, signed_at, approved_at,
    created_at, updated_at
)
SELECT
    id, user_id, resource_type, resource_id, requested_permission,
    reason, metadata, status, signature, signed_at, approved_at,
    created_at, updated_at
FROM access_requests
WHERE user_id IS NOT NULL
SQL
            );

            Schema::drop('access_requests');
            Schema::rename('access_requests_old', 'access_requests');
            Schema::enableForeignKeyConstraints();
        } else {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->dropForeign(['user_id']);
            });

            Schema::table('access_requests', function (Blueprint $table) {
                $table->unsignedBigInteger('user_id')->nullable(false)->change();
                $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
            });
        }
    }
};
