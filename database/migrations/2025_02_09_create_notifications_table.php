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
        Schema::create('notifications', function (Blueprint $table) {
            $table->id('notification_id');
            $table->unsignedBigInteger('user_id');
            $table->string('type'); // 'request_submitted', 'request_approved', 'request_rejected', 'announcement_published'
            $table->string('title');
            $table->text('message');
            $table->string('icon')->nullable(); // 'check', 'x', 'clock', 'bell', etc.
            $table->string('action_url')->nullable(); // Link to the resource
            $table->string('related_type')->nullable(); // 'request', 'announcement'
            $table->unsignedBigInteger('related_id')->nullable(); // ID of the related request or announcement
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();

            // Indexes for performance
            $table->index(['user_id', 'is_read']);
            $table->index(['user_id', 'created_at']);
            $table->index(['type']);
        });

        // Create email_notification_logs table to track email delivery
        Schema::create('email_notification_logs', function (Blueprint $table) {
            $table->id('email_log_id');
            $table->unsignedBigInteger('user_id');
            $table->string('recipient_email');
            $table->string('type'); // Same as notification types
            $table->string('subject');
            $table->text('body');
            $table->string('status')->default('pending'); // 'pending', 'sent', 'delivered', 'bounced', 'failed'
            $table->integer('retry_count')->default(0);
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->text('error_message')->nullable();
            $table->string('related_type')->nullable();
            $table->unsignedBigInteger('related_id')->nullable();
            $table->timestamps();

            // Foreign keys
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();

            // Indexes
            $table->index(['user_id', 'status']);
            $table->index(['status', 'created_at']);
            $table->index(['type']);
        });

        // Create notification_preferences table
        Schema::create('notification_preferences', function (Blueprint $table) {
            $table->id('preference_id');
            $table->unsignedBigInteger('user_id')->unique();
            $table->boolean('in_app_enabled')->default(true);
            $table->boolean('email_enabled')->default(true);

            // Per-event-type preferences
            $table->boolean('request_submitted')->default(true);
            $table->boolean('request_approved')->default(true);
            $table->boolean('request_rejected')->default(true);
            $table->boolean('announcement_published')->default(true);
            $table->boolean('overdue_approval')->default(true);

            // Email-specific preferences
            $table->boolean('email_request_submitted')->default(true);
            $table->boolean('email_request_approved')->default(true);
            $table->boolean('email_request_rejected')->default(true);
            $table->boolean('email_announcement_published')->default(true);
            $table->boolean('email_overdue_approval')->default(true);

            $table->timestamps();

            // Foreign key
            $table->foreign('user_id')->references('id')->on('users')->cascadeOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notification_preferences');
        Schema::dropIfExists('email_notification_logs');
        Schema::dropIfExists('notifications');
    }
};
