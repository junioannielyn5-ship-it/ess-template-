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
        Schema::create('announcements', function (Blueprint $table) {
            $table->id('announcement_id');
            $table->string('title', 255);
            $table->text('message');
            $table->enum('target_type', ['all', 'department', 'role'])->default('all');
            $table->foreignId('target_department_id')->nullable()->constrained('departments', 'department_id')->onDelete('cascade');
            $table->foreignId('target_role_id')->nullable()->constrained('roles', 'role_id')->onDelete('cascade');
            $table->foreignId('published_by')->constrained('employees', 'employee_id')->onDelete('cascade');
            $table->timestamp('published_at')->useCurrent();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('announcements');
    }
};
