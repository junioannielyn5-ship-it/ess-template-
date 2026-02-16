<?php

namespace App\Services;

use App\Models\EmailNotificationLog;
use App\Models\Notification;
use App\Models\NotificationPreference;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NotificationService
{
    /**
     * Create an in-app notification
     */
    public function createNotification(
        int $userId,
        string $type,
        string $title,
        string $message,
        ?string $icon = null,
        ?string $actionUrl = null,
        ?string $relatedType = null,
        ?int $relatedId = null
    ): ?Notification {
        // Check user preferences
        $preferences = NotificationPreference::firstOrCreate(['user_id' => $userId]);

        if (! $preferences->isInAppEnabled($type)) {
            Log::info("In-app notification disabled for user {$userId} and type {$type}");

            return null;
        }

        $notification = Notification::create([
            'user_id' => $userId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'icon' => $icon ?? Notification::$iconMap[$type] ?? 'bell',
            'action_url' => $actionUrl,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
        ]);

        return $notification;
    }

    /**
     * Create in-app notifications for multiple users
     */
    public function createNotificationsForUsers(
        array $userIds,
        string $type,
        string $title,
        string $message,
        ?string $icon = null,
        ?string $actionUrl = null,
        ?string $relatedType = null,
        ?int $relatedId = null
    ): array {
        $notifications = [];
        foreach ($userIds as $userId) {
            $notification = $this->createNotification(
                $userId,
                $type,
                $title,
                $message,
                $icon,
                $actionUrl,
                $relatedType,
                $relatedId
            );
            if ($notification) {
                $notifications[] = $notification;
            }
        }

        return $notifications;
    }

    /**
     * Send an email notification
     */
    public function sendEmailNotification(
        User $user,
        string $type,
        string $subject,
        string $template,
        array $data = [],
        ?string $relatedType = null,
        ?int $relatedId = null
    ): ?EmailNotificationLog {
        // Check user preferences
        $preferences = NotificationPreference::firstOrCreate(['user_id' => $user->id]);

        if (! $preferences->isEmailEnabled($type)) {
            Log::info("Email notification disabled for user {$user->id} and type {$type}");

            return null;
        }

        // Create log record
        $emailLog = EmailNotificationLog::create([
            'user_id' => $user->id,
            'recipient_email' => $user->email,
            'type' => $type,
            'subject' => $subject,
            'body' => $this->renderTemplate($template, $data),
            'status' => EmailNotificationLog::STATUS_PENDING,
            'related_type' => $relatedType,
            'related_id' => $relatedId,
        ]);

        try {
            // Send email (using Laravel's mailable)
            Mail::html($emailLog->body, function ($message) use ($user, $subject) {
                $message
                    ->to($user->email)
                    ->subject($subject);
            });

            $emailLog->markAsSent();
            Log::info("Email sent to {$user->email} for notification type {$type}");
        } catch (\Exception $e) {
            $emailLog->markAsFailed($e->getMessage());
            Log::error("Failed to send email to {$user->email}: {$e->getMessage()}");
        }

        return $emailLog;
    }

    /**
     * Send email notifications to multiple users
     */
    public function sendEmailNotificationsToUsers(
        array $users,
        string $type,
        string $subject,
        string $template,
        array $data = [],
        ?string $relatedType = null,
        ?int $relatedId = null
    ): array {
        $logs = [];
        foreach ($users as $user) {
            $log = $this->sendEmailNotification(
                $user,
                $type,
                $subject,
                $template,
                $data,
                $relatedType,
                $relatedId
            );
            if ($log) {
                $logs[] = $log;
            }
        }

        return $logs;
    }

    /**
     * Send notification when a request is submitted
     */
    public function notifyRequestSubmitted($request): void
    {
        $employee = $request->employee;
        $user = $employee?->user;
        if (!$employee || !$user) {
            return;
        }

        // Create in-app notification for the requestor
        $this->createNotification(
            $user->id,
            Notification::TYPE_REQUEST_SUBMITTED,
            'Request Submitted',
            "Your request '{$request->subject}' has been submitted successfully.",
            'send',
            route('requests.show', $request->request_id),
            'request',
            $request->request_id
        );

        // Send email confirmation to requestor
        $this->sendEmailNotification(
            $user,
            Notification::TYPE_REQUEST_SUBMITTED,
            'Your Request Has Been Submitted',
            'request_submitted',
            [
                'employee_name' => $employee->first_name.' '.$employee->last_name,
                'request_id' => $request->request_id,
                'request_type' => $request->request_type?->type_name ?? 'General',
                'subject' => $request->subject,
                'action_url' => route('requests.show', $request->request_id),
            ],
            'request',
            $request->request_id
        );

        // Notify approvers
        $approvers = $this->getApproversForRequest($request);
        if (! empty($approvers)) {
            // In-app notifications for approvers
            $this->createNotificationsForUsers(
                array_map(fn ($u) => $u->id, $approvers),
                Notification::TYPE_REQUEST_PENDING,
                'Request Pending Your Approval',
                "Request from {$employee->first_name} {$employee->last_name} is pending your approval.",
                'clock',
                route('requests.approval-queue'),
                'request',
                $request->request_id
            );

            // Email notifications for approvers
            $this->sendEmailNotificationsToUsers(
                $approvers,
                Notification::TYPE_REQUEST_PENDING,
                'New Request Pending Your Approval',
                'request_pending',
                [
                    'request_id' => $request->request_id,
                    'request_type' => $request->request_type?->type_name ?? 'General',
                    'subject' => $request->subject,
                    'employee_name' => $employee->first_name.' '.$employee->last_name,
                    'department' => $employee->department?->department_name ?? 'N/A',
                    'submitted_date' => $request->submitted_at ? $request->submitted_at->format('M d, Y H:i') : 'N/A',
                    'action_url' => route('requests.approval-queue'),
                ],
                'request',
                $request->request_id
            );
        }
    }

    /**
     * Send notification when a request is approved
     */
    public function notifyRequestApproved($request, string $approvalNotes = ''): void
    {
        $employee = $request->employee;
        $user = $employee?->user;
        if (!$employee || !$user) {
            return;
        }

        // Notify requestor
        $this->createNotification(
            $user->id,
            Notification::TYPE_REQUEST_APPROVED,
            'Request Approved',
            "Your request '{$request->subject}' has been approved.",
            'check-circle',
            route('requests.show', $request->request_id),
            'request',
            $request->request_id
        );

        $this->sendEmailNotification(
            $user,
            Notification::TYPE_REQUEST_APPROVED,
            'Your Request Has Been Approved',
            'request_approved',
            [
                'employee_name' => $employee->first_name.' '.$employee->last_name,
                'request_id' => $request->request_id,
                'request_type' => $request->request_type?->type_name ?? 'General',
                'subject' => $request->subject,
                'approval_notes' => $approvalNotes ?: 'Your request has been approved and is being processed.',
                'action_url' => route('requests.show', $request->request_id),
            ],
            'request',
            $request->request_id
        );
    }

    /**
     * Send notification when a request is rejected
     */
    public function notifyRequestRejected($request, string $rejectionRemarks): void
    {
        $employee = $request->employee;
        $user = $employee?->user;
        if (!$employee || !$user) {
            return;
        }

        // Notify requestor
        $this->createNotification(
            $user->id,
            Notification::TYPE_REQUEST_REJECTED,
            'Request Rejected',
            "Your request '{$request->subject}' has been rejected.",
            'x-circle',
            route('requests.show', $request->request_id),
            'request',
            $request->request_id
        );

        $this->sendEmailNotification(
            $user,
            Notification::TYPE_REQUEST_REJECTED,
            'Your Request Has Been Rejected',
            'request_rejected',
            [
                'employee_name' => $employee->first_name.' '.$employee->last_name,
                'request_id' => $request->request_id,
                'request_type' => $request->request_type?->type_name ?? 'General',
                'subject' => $request->subject,
                'rejection_remarks' => $rejectionRemarks,
                'action_url' => route('requests.show', $request->request_id),
            ],
            'request',
            $request->request_id
        );
    }

    /**
     * Send notification when an announcement is published
     */
    public function notifyAnnouncementPublished($announcement): void
    {
        // Get all users
        $users = User::all();

        foreach ($users as $user) {
            // Create in-app notification
            $this->createNotification(
                $user->id,
                Notification::TYPE_ANNOUNCEMENT_PUBLISHED,
                'New Announcement',
                $announcement->title,
                'bell',
                route('announcements.show', $announcement->announcement_id),
                'announcement',
                $announcement->announcement_id
            );

            // Send email notification
            $this->sendEmailNotification(
                $user,
                Notification::TYPE_ANNOUNCEMENT_PUBLISHED,
                'New Announcement: '.$announcement->title,
                'announcement_published',
                [
                    'announcement_title' => $announcement->title,
                    'announcement_preview' => substr($announcement->message, 0, 200).'...',
                    'action_url' => route('announcements.show', $announcement->announcement_id),
                ],
                'announcement',
                $announcement->announcement_id
            );
        }
    }

    /**
     * Get approvers for a request
     */
    private function getApproversForRequest($request): array
    {
        // Get managers and HR users
        return User::whereHas('role', function ($query) {
            $query->whereIn('role_name', ['Manager', 'HR Admin', 'System Admin']);
        })->get()->all();
    }

    /**
     * Render email template with data
     */
    private function renderTemplate(string $template, array $data): string
    {
        $html = $this->getEmailTemplate($template);

        foreach ($data as $key => $value) {
            $html = str_replace('{{'.$key.'}}', htmlspecialchars((string) $value), $html);
            $html = str_replace('{{ '.$key.' }}', htmlspecialchars((string) $value), $html);
        }

        return $html;
    }

    /**
     * Get email template HTML
     */
    private function getEmailTemplate(string $template): string
    {
        $templates = [
            'request_submitted' => $this->getRequestSubmittedTemplate(),
            'request_approved' => $this->getRequestApprovedTemplate(),
            'request_rejected' => $this->getRequestRejectedTemplate(),
            'request_pending' => $this->getRequestPendingTemplate(),
            'announcement_published' => $this->getAnnouncementPublishedTemplate(),
        ];

        return $templates[$template] ?? $this->getDefaultTemplate();
    }

    /**
     * Email templates
     */
    private function getRequestSubmittedTemplate(): string
    {
        return file_exists(resource_path('email-templates/request-submitted.html'))
            ? file_get_contents(resource_path('email-templates/request-submitted.html'))
            : $this->getDefaultTemplate();
    }

    private function getRequestApprovedTemplate(): string
    {
        return $this->getDefaultTemplate();
    }

    private function getRequestRejectedTemplate(): string
    {
        return $this->getDefaultTemplate();
    }

    private function getRequestPendingTemplate(): string
    {
        return $this->getDefaultTemplate();
    }

    private function getAnnouncementPublishedTemplate(): string
    {
        return $this->getDefaultTemplate();
    }

    private function getDefaultTemplate(): string
    {
        return <<<'HTML'
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .email-wrapper { background-color: #f5f5f5; padding: 20px; border-radius: 8px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; text-align: center; }
        .content { padding: 30px; background-color: #fff; border: 1px solid #e0e0e0; border-radius: 0 0 8px 8px; }
        .footer { background-color: #f5f5f5; padding: 20px; text-align: center; font-size: 12px; color: #666; border-top: 1px solid #e0e0e0; margin-top: 20px; border-radius: 8px; }
        .button { display: inline-block; padding: 12px 30px; background-color: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; font-weight: bold; }
        .button:hover { background-color: #764ba2; }
        h2 { margin-top: 0; color: #333; }
        p { margin: 10px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="email-wrapper">
            <div class="header">
                <h1>Employee Self-Service Portal</h1>
            </div>
            <div class="content">
                {{ message }}
            </div>
            <div class="footer">
                <p>This is an automated notification from the Employee Self-Service Portal.</p>
                <p>&copy; 2026. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
HTML;
    }
}
