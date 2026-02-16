<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AuditLogController extends Controller
{
    /**
     * Display audit log list.
     */
    public function index(Request $request)
    {
        $query = AuditLog::with('user')->orderBy('timestamp', 'desc');

        // Filter by action
        if ($request->filled('action')) {
            $query->where('action', $request->action);
        }

        // Filter by entity
        if ($request->filled('entity')) {
            $query->where('entity', $request->entity);
        }

        // Filter by user
        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        // Filter by date range
        if ($request->filled('date_from')) {
            $query->whereDate('timestamp', '>=', $request->date_from);
        }

        if ($request->filled('date_to')) {
            $query->whereDate('timestamp', '<=', $request->date_to);
        }

        // Search
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('entity', 'like', "%{$search}%")
                    ->orWhere('action', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search) {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        $auditLogs = $query->paginate(20)->through(fn ($log) => [
            'audit_id' => $log->audit_id,
            'user_id' => $log->user_id,
            'user_name' => $log->user?->name ?? 'System',
            'user_email' => $log->user?->email,
            'action' => $log->action,
            'entity' => $log->entity,
            'entity_id' => $log->entity_id,
            'old_values' => $log->old_values,
            'new_values' => $log->new_values,
            'ip_address' => $log->ip_address,
            'user_agent' => $log->user_agent,
            'timestamp' => $log->timestamp?->format('Y-m-d H:i:s'),
            'formatted_date' => $log->timestamp?->format('M d, Y'),
            'formatted_time' => $log->timestamp?->format('h:i A'),
        ]);

        // Get unique actions and entities for filters
        $actions = AuditLog::distinct()->pluck('action')->filter()->values();
        $entities = AuditLog::distinct()->pluck('entity')->filter()->values();

        return Inertia::render('management/audit-logs', [
            'auditLogs' => $auditLogs,
            'actions' => $actions,
            'entities' => $entities,
            'filters' => $request->only(['search', 'action', 'entity', 'user_id', 'date_from', 'date_to']),
        ]);
    }

    /**
     * Show audit log details.
     */
    public function show(AuditLog $auditLog)
    {
        $auditLog->load('user');

        return Inertia::render('management/audit-logs', [
            'auditLogs' => AuditLog::with('user')->orderBy('timestamp', 'desc')->paginate(20)->through(fn ($log) => [
                'audit_id' => $log->audit_id,
                'user_id' => $log->user_id,
                'user_name' => $log->user?->name ?? 'System',
                'user_email' => $log->user?->email,
                'action' => $log->action,
                'entity' => $log->entity,
                'entity_id' => $log->entity_id,
                'old_values' => $log->old_values,
                'new_values' => $log->new_values,
                'ip_address' => $log->ip_address,
                'user_agent' => $log->user_agent,
                'timestamp' => $log->timestamp?->format('Y-m-d H:i:s'),
                'formatted_date' => $log->timestamp?->format('M d, Y'),
                'formatted_time' => $log->timestamp?->format('h:i A'),
            ]),
            'actions' => AuditLog::distinct()->pluck('action')->filter()->values(),
            'entities' => AuditLog::distinct()->pluck('entity')->filter()->values(),
            'filters' => [],
            'selectedAuditLog' => [
                'audit_id' => $auditLog->audit_id,
                'user_id' => $auditLog->user_id,
                'user_name' => $auditLog->user?->name ?? 'System',
                'user_email' => $auditLog->user?->email,
                'action' => $auditLog->action,
                'entity' => $auditLog->entity,
                'entity_id' => $auditLog->entity_id,
                'old_values' => $auditLog->old_values,
                'new_values' => $auditLog->new_values,
                'ip_address' => $auditLog->ip_address,
                'user_agent' => $auditLog->user_agent,
                'timestamp' => $auditLog->timestamp?->format('Y-m-d H:i:s'),
            ],
        ]);
    }
}
