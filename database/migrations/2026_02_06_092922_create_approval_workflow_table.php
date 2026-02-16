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
        Schema::create('approval_workflow', function (Blueprint $table) {
            $table->id('approval_id');
            $table->foreignId('request_id')->constrained('requests', 'request_id')->onDelete('cascade');
            $table->foreignId('approver_id')->constrained('employees', 'employee_id')->onDelete('cascade');
            $table->integer('approval_level');
            $table->enum('action', ['pending', 'approved', 'rejected', 'returned'])->default('pending');
            $table->text('comments')->nullable();
            $table->timestamp('action_date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('approval_workflow');
    }
};
