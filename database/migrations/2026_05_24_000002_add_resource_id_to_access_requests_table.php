<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (! Schema::hasColumn('access_requests', 'resource_id')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->string('resource_id')->nullable()->after('resource_type');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('access_requests', 'resource_id')) {
            Schema::table('access_requests', function (Blueprint $table) {
                $table->dropColumn('resource_id');
            });
        }
    }
};
