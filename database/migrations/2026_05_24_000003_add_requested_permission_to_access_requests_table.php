<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (! Schema::hasColumn('access_requests', 'requested_permission')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->string('requested_permission')->nullable()->after('resource_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('access_requests', 'requested_permission')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->dropColumn('requested_permission');
            });
        }
    }
};
