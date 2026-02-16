import { usePage } from '@inertiajs/react';
import { MessageCircle, X, Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    suggestions?: string[];
}

interface AIResponse {
    success: boolean;
    response: string;
    type: string;
    suggestions: string[];
    role: string;
}

export default function AIAssistantChat() {
    const { auth } = usePage<{ auth: { user: { name?: string; role?: { role_name?: string } } } }>().props;
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showWelcome, setShowWelcome] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const userRole = auth?.user?.role?.role_name || 'Employee';

    const getRoleConfig = () => {
        switch (userRole) {
            case 'System Admin':
                return {
                    title: 'Technical Assistant',
                    color: 'from-purple-500 to-purple-600',
                    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
                    icon: '🔧',
                };
            case 'HR Admin':
                return {
                    title: 'HR Operations Assistant',
                    color: 'from-green-500 to-green-600',
                    bgColor: 'bg-green-100 dark:bg-green-900/30',
                    icon: '📋',
                };
            case 'Manager':
                return {
                    title: 'Decision Support Assistant',
                    color: 'from-blue-500 to-blue-600',
                    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
                    icon: '👥',
                };
            default:
                return {
                    title: 'Personal Assistant',
                    color: 'from-indigo-500 to-indigo-600',
                    bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
                    icon: '💬',
                };
        }
    };

    const roleConfig = getRoleConfig();

    const scrollToBottom = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    const sendMessage = async (messageText: string) => {
        if (!messageText.trim() || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: messageText.trim(),
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setShowWelcome(false);
        setIsLoading(true);

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            
            const response = await fetch('/api/ai/query', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrfToken || '',
                },
                body: JSON.stringify({
                    query: messageText.trim(),
                    context: {},
                }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }
            
            const data: AIResponse = await response.json();

            const assistantMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.response || 'No response received.',
                timestamp: new Date(),
                suggestions: data.suggestions || [],
            };

            setMessages((prev) => [...prev, assistantMessage]);
        } catch (error) {
            console.error('AI Assistant error:', error);
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                timestamp: new Date(),
                suggestions: ['Try again', 'Ask for help'],
            };
            setMessages((prev) => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(input);
    };

    const handleSuggestionClick = (suggestion: string) => {
        sendMessage(suggestion);
    };

    const formatMessage = (content: string | undefined) => {
        // Handle undefined or null content
        if (!content) return '<p>No response available.</p>';
        
        // Convert markdown-like formatting to HTML
        return content
            .split('\n')
            .map((line) => {
                // Bold text
                line = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                // Handle bullet points
                if (line.startsWith('- ') || line.startsWith('• ')) {
                    return `<li class="ml-4">${line.substring(2)}</li>`;
                }
                if (line.startsWith('1. ') || line.startsWith('2. ') || line.startsWith('3. ') || line.startsWith('4. ')) {
                    return `<li class="ml-4">${line.substring(3)}</li>`;
                }
                return line ? `<p>${line}</p>` : '<br/>';
            })
            .join('');
    };

    return (
        <>
            {/* Floating Chat Button */}
            <div className="fixed bottom-6 right-6 z-50">
                {!isOpen && (
                    <Button
                        onClick={() => setIsOpen(true)}
                        className={`h-14 w-14 rounded-full shadow-lg bg-gradient-to-r ${roleConfig.color} hover:shadow-xl transition-all duration-300 hover:scale-105`}
                    >
                        <MessageCircle className="h-6 w-6 text-white" />
                    </Button>
                )}
            </div>

            {/* Chat Window */}
            {isOpen && (
                <div className="fixed bottom-6 right-6 z-50 w-96 max-w-[calc(100vw-3rem)]">
                    <Card className="shadow-2xl border-0 overflow-hidden">
                        {/* Header */}
                        <CardHeader className={`bg-gradient-to-r ${roleConfig.color} text-white py-4 px-4`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                        <Bot className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-base font-semibold text-white">
                                            ESS AI Assistant
                                        </CardTitle>
                                        <p className="text-xs text-white/80">
                                            {roleConfig.title}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setIsOpen(false)}
                                    className="h-8 w-8 text-white hover:bg-white/20"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardHeader>

                        {/* Messages Area */}
                        <CardContent className="p-0">
                            <div
                                ref={scrollRef}
                                className="h-80 p-4 overflow-y-auto"
                            >
                                {/* Welcome Message */}
                                {showWelcome && messages.length === 0 && (
                                    <div className="text-center py-6">
                                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${roleConfig.bgColor} mb-4`}>
                                            <Sparkles className="h-8 w-8 text-primary" />
                                        </div>
                                        <h3 className="font-semibold text-lg mb-2">
                                            Hello, {auth?.user?.name?.split(' ')[0] || 'there'}! 👋
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            I'm your {roleConfig.title}. How can I help you today?
                                        </p>
                                        <div className="flex flex-wrap gap-2 justify-center">
                                            {userRole === 'Employee' && (
                                                <>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('Leave policy')}
                                                    >
                                                        📋 Leave Policy
                                                    </Badge>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('How to submit request')}
                                                    >
                                                        📝 Submit Request
                                                    </Badge>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('My pending requests')}
                                                    >
                                                        ⏳ My Requests
                                                    </Badge>
                                                </>
                                            )}
                                            {userRole === 'Manager' && (
                                                <>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('Pending approvals')}
                                                    >
                                                        📋 Pending Approvals
                                                    </Badge>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('Team summary')}
                                                    >
                                                        👥 Team Summary
                                                    </Badge>
                                                </>
                                            )}
                                            {userRole === 'HR Admin' && (
                                                <>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('Draft announcement')}
                                                    >
                                                        📢 Draft Announcement
                                                    </Badge>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('Pending requests overview')}
                                                    >
                                                        📊 Request Overview
                                                    </Badge>
                                                </>
                                            )}
                                            {userRole === 'System Admin' && (
                                                <>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('System status')}
                                                    >
                                                        🔧 System Status
                                                    </Badge>
                                                    <Badge 
                                                        variant="outline" 
                                                        className="cursor-pointer hover:bg-primary hover:text-white transition-colors"
                                                        onClick={() => handleSuggestionClick('View audit logs')}
                                                    >
                                                        📋 Audit Logs
                                                    </Badge>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Messages */}
                                <div className="space-y-4">
                                    {messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                        >
                                            <div
                                                className={`max-w-[85%] rounded-2xl px-4 py-2 ${
                                                    message.role === 'user'
                                                        ? `bg-gradient-to-r ${roleConfig.color} text-white`
                                                        : 'bg-slate-100 dark:bg-slate-800 text-foreground'
                                                }`}
                                            >
                                                <div
                                                    className="text-sm prose prose-sm dark:prose-invert max-w-none"
                                                    dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }}
                                                />
                                                {message.suggestions && message.suggestions.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                                                        {message.suggestions.map((suggestion, idx) => (
                                                            <Badge
                                                                key={idx}
                                                                variant="secondary"
                                                                className="cursor-pointer hover:bg-primary hover:text-white text-xs transition-colors"
                                                                onClick={() => handleSuggestionClick(suggestion)}
                                                            >
                                                                {suggestion}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}

                                    {/* Loading indicator */}
                                    {isLoading && (
                                        <div className="flex justify-start">
                                            <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                                    <span className="text-sm text-muted-foreground">Thinking...</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Input Area */}
                            <div className="p-4 border-t bg-slate-50 dark:bg-slate-900">
                                <form onSubmit={handleSubmit} className="flex gap-2">
                                    <Input
                                        ref={inputRef}
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        placeholder="Type your question..."
                                        className="flex-1 bg-white dark:bg-slate-800"
                                        disabled={isLoading}
                                    />
                                    <Button
                                        type="submit"
                                        size="icon"
                                        disabled={!input.trim() || isLoading}
                                        className={`bg-gradient-to-r ${roleConfig.color}`}
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </form>
                                <p className="text-xs text-muted-foreground mt-2 text-center">
                                    AI responses are limited to your role's access scope
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </>
    );
}
