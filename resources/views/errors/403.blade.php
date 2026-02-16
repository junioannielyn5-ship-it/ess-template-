<!DOCTYPE html>
<html lang="en" class="h-full">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Access Denied - 403</title>
    <style>
        *, ::before, ::after {
            box-sizing: border-box;
            border-width: 0;
            border-style: solid;
            border-color: #e5e7eb;
        }
        
        html {
            line-height: 1.5;
            -webkit-text-size-adjust: 100%;
            font-family: ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji";
        }
        
        body {
            margin: 0;
            line-height: inherit;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            background: linear-gradient(to bottom right, #f8fafc, #ffffff, #f1f5f9);
            padding: 1.5rem;
        }
        
        .container {
            text-align: center;
            max-width: 28rem;
        }
        
        .icon-container {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 5rem;
            height: 5rem;
            border-radius: 9999px;
            background-color: #fef2f2;
            margin-bottom: 1.5rem;
        }
        
        .icon {
            width: 2.5rem;
            height: 2.5rem;
            color: #ef4444;
        }
        
        .status-code {
            font-size: 4rem;
            font-weight: 700;
            color: #1e293b;
            line-height: 1;
            margin-bottom: 0.5rem;
        }
        
        .title {
            font-size: 1.5rem;
            font-weight: 600;
            color: #334155;
            margin-bottom: 1rem;
        }
        
        .message {
            color: #64748b;
            margin-bottom: 2rem;
            line-height: 1.625;
        }
        
        .button {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 0.75rem 1.5rem;
            font-size: 0.875rem;
            font-weight: 500;
            color: #ffffff;
            background-color: #0f172a;
            border-radius: 0.5rem;
            text-decoration: none;
            transition: background-color 0.15s ease;
        }
        
        .button:hover {
            background-color: #1e293b;
        }
        
        .secondary-link {
            display: inline-block;
            margin-top: 1rem;
            font-size: 0.875rem;
            color: #64748b;
            text-decoration: none;
        }
        
        .secondary-link:hover {
            color: #334155;
            text-decoration: underline;
        }
        
        .roles-container {
            margin-top: 1.5rem;
            padding: 1rem;
            background-color: #f8fafc;
            border-radius: 0.5rem;
            border: 1px solid #e2e8f0;
        }
        
        .roles-label {
            font-size: 0.75rem;
            font-weight: 500;
            color: #94a3b8;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-bottom: 0.5rem;
        }
        
        .roles-list {
            display: flex;
            flex-wrap: wrap;
            justify-content: center;
            gap: 0.5rem;
        }
        
        .role-badge {
            display: inline-flex;
            padding: 0.25rem 0.75rem;
            font-size: 0.75rem;
            font-weight: 500;
            color: #475569;
            background-color: #e2e8f0;
            border-radius: 9999px;
        }

        @media (prefers-color-scheme: dark) {
            body {
                background: linear-gradient(to bottom right, #0f172a, #1e293b, #0f172a);
            }
            
            .icon-container {
                background-color: rgba(239, 68, 68, 0.2);
            }
            
            .status-code {
                color: #f1f5f9;
            }
            
            .title {
                color: #e2e8f0;
            }
            
            .message {
                color: #94a3b8;
            }
            
            .roles-container {
                background-color: #1e293b;
                border-color: #334155;
            }
            
            .roles-label {
                color: #64748b;
            }
            
            .role-badge {
                color: #cbd5e1;
                background-color: #334155;
            }
            
            .secondary-link {
                color: #94a3b8;
            }
            
            .secondary-link:hover {
                color: #e2e8f0;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="icon-container">
            <svg class="icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
        </div>
        
        <div class="status-code">403</div>
        
        <h1 class="title">Access Denied</h1>
        
        <p class="message">
            {{ $message ?? 'You do not have permission to access this page. This action requires elevated privileges.' }}
        </p>
        
        @if(isset($required_roles) && count($required_roles) > 0)
        <div class="roles-container">
            <div class="roles-label">Required Role(s)</div>
            <div class="roles-list">
                @foreach($required_roles as $role)
                <span class="role-badge">{{ $role }}</span>
                @endforeach
            </div>
        </div>
        @endif
        
        <a href="{{ route('dashboard') }}" class="button">
            Go to Dashboard
        </a>
        
        <a href="{{ url()->previous() }}" class="secondary-link">
            ← Go Back
        </a>
    </div>
</body>
</html>
