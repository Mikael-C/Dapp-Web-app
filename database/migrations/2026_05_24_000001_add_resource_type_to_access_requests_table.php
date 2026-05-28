<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (! Schema::hasColumn('access_requests', 'resource_type')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->string('resource_type')->nullable()->after('user_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('access_requests', 'resource_type')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->dropColumn('resource_type');
            });
        }
    }
};
