<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Create positions table first
        Schema::create('positions', function (Blueprint $table) {
            $table->id('position_id');
            $table->string('position_name', 100)->unique();
            $table->text('description')->nullable();
            $table->string('salary_level', 50)->nullable(); // e.g., 'Level 1', 'Level 2', 'Manager', 'Director'
            $table->timestamps();
        });

        // Add position_id to employees table
        Schema::table('employees', function (Blueprint $table) {
            $table->foreignId('position_id')->nullable()->after('job_title')->constrained('positions', 'position_id')->onDelete('set null');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->dropForeign(['position_id']);
            $table->dropColumn('position_id');
        });

        Schema::dropIfExists('positions');
    }
};
