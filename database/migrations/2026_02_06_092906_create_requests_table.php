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
        Schema::create('requests', function (Blueprint $table) {
            $table->id('request_id');
            $table->foreignId('employee_id')->constrained('employees', 'employee_id')->onDelete('cascade');
            $table->foreignId('request_type_id')->constrained('request_types', 'request_type_id')->onDelete('cascade');
            $table->string('subject', 255);
            $table->text('description')->nullable();
            $table->enum('status', ['draft', 'submitted', 'pending', 'approved', 'rejected', 'returned', 'completed'])->default('draft');
            $table->integer('current_approval_level')->default(0);
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('last_updated_at')->useCurrent();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('requests');
    }
};
