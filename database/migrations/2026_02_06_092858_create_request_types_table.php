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
        Schema::create('request_types', function (Blueprint $table) {
            $table->id('request_type_id');
            $table->string('type_name', 100)->unique();
            $table->text('description')->nullable();
            $table->boolean('requires_approval')->default(true);
            $table->integer('approval_levels')->default(1);
            $table->json('form_fields')->nullable(); // Store form configuration
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('request_types');
    }
};
