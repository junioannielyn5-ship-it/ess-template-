<?php

namespace App\Http\Controllers;

use App\Services\AIAssistantService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AIAssistantController extends Controller
{
    protected AIAssistantService $aiService;

    public function __construct(AIAssistantService $aiService)
    {
        $this->aiService = $aiService;
    }

    /**
     * Process an AI query from the chat interface
     */
    public function query(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'query' => ['required', 'string', 'max:1000'],
            'context' => ['nullable', 'array'],
        ]);

        $user = $request->user();

        try {
            $response = $this->aiService->processQuery(
                $user,
                $validated['query'],
                $validated['context'] ?? []
            );

            return response()->json($response);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'response' => 'Sorry, I encountered an error. Please try again.',
                'type' => 'error',
                'suggestions' => ['Try again', 'Ask for help'],
            ], 500);
        }
    }

    /**
     * Get AI capabilities for the current user's role
     */
    public function capabilities(Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $user->role?->role_name ?? 'Employee';

        $capabilities = match ($role) {
            'System Admin' => [
                'title' => 'Technical Assistant',
                'description' => 'I can help with system diagnostics, configurations, and troubleshooting.',
                'features' => [
                    'System log analysis',
                    'Configuration guidance',
                    'Audit log insights',
                    'Permission mapping',
                ],
            ],
            'HR Admin' => [
                'title' => 'HR Operations Assistant',
                'description' => 'I can help draft announcements, generate reports, and identify bottlenecks.',
                'features' => [
                    'Draft announcements',
                    'Report summaries',
                    'Bottleneck detection',
                    'Process optimization',
                ],
            ],
            'Manager' => [
                'title' => 'Decision Support Assistant',
                'description' => 'I can summarize requests and help you manage team approvals.',
                'features' => [
                    'Request summaries',
                    'Team overview',
                    'Schedule conflict check',
                    'Approval suggestions',
                ],
            ],
            default => [
                'title' => 'Personal Assistant',
                'description' => 'I can help with policies, requests, and navigation.',
                'features' => [
                    'Policy FAQs',
                    'Request guidance',
                    'Status tracking',
                    'Self-service help',
                ],
            ],
        };

        return response()->json([
            'role' => $role,
            'capabilities' => $capabilities,
        ]);
    }
}
