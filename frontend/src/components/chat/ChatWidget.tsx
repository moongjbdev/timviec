'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { chatbotApi, type ChatResponseData } from '@/lib/api/chatbot';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    MessageCircle, X, Send, Loader2, Bot, User,
    MapPin, DollarSign, Building2, Sparkles, Minimize2
} from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import type { Job } from '@/types';

interface ChatMessage {
    id: string;
    role: 'USER' | 'ASSISTANT';
    content: string;
    jobs?: Job[] | null;
    intent?: string;
    timestamp: Date;
}

const WELCOME_MESSAGE: ChatMessage = {
    id: 'welcome',
    role: 'ASSISTANT',
    content: '👋 Xin chào! Tôi là **Jobify AI**, trợ lý tìm việc của bạn.\n\nTôi có thể giúp bạn:\n- 🔍 Tìm việc theo kỹ năng, vị trí, mức lương\n- 📋 Xem chi tiết job cụ thể\n- 💡 Tư vấn CV, phỏng vấn\n\nHãy thử hỏi: *"Tìm việc React ở HCM lương trên 15 triệu"*',
    timestamp: new Date(),
};

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | undefined>(undefined);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Focus input when chat opens
    useEffect(() => {
        if (isOpen && !isMinimized) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [isOpen, isMinimized]);

    const handleSend = useCallback(async () => {
        const message = inputValue.trim();
        if (!message || isLoading) return;

        // Add user message
        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            role: 'USER',
            content: message,
            timestamp: new Date(),
        };
        setMessages(prev => [...prev, userMsg]);
        setInputValue('');
        setIsLoading(true);

        try {
            const response: ChatResponseData = await chatbotApi.chat(message, sessionId);

            // Save sessionId
            if (response.sessionId && !sessionId) {
                setSessionId(response.sessionId);
            }

            // Add AI response
            const aiMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'ASSISTANT',
                content: response.message,
                jobs: response.jobs,
                intent: response.intent,
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, aiMsg]);

        } catch (error) {
            const errorMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                role: 'ASSISTANT',
                content: '❌ Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    }, [inputValue, isLoading, sessionId]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary/80 text-white shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center group"
                aria-label="Mở chatbot"
            >
                <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
            </button>
        );
    }

    if (isMinimized) {
        return (
            <div
                className="fixed bottom-6 right-6 z-50 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden cursor-pointer hover:shadow-2xl transition-shadow"
                onClick={() => setIsMinimized(false)}
            >
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                        <Bot className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-semibold text-gray-900">Jobify AI</span>
                    <button
                        onClick={(e) => { e.stopPropagation(); setIsOpen(false); setIsMinimized(false); }}
                        className="text-gray-400 hover:text-gray-600 ml-2"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 w-[400px] h-[600px] max-h-[80vh] flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-primary/90 px-5 py-4 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
                        <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h3 className="text-white font-bold text-sm">Jobify AI</h3>
                        <p className="text-white/70 text-xs">Trợ lý tìm việc thông minh</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={() => setIsMinimized(true)} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                        <Minimize2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-gray-50/50">
                {messages.map((msg) => (
                    <div key={msg.id}>
                        <MessageBubble message={msg} />
                        {msg.jobs && msg.jobs.length > 0 && (
                            <div className="mt-2 ml-10 space-y-2">
                                {msg.jobs.map((job) => (
                                    <JobCard key={job.id} job={job} />
                                ))}
                            </div>
                        )}
                    </div>
                ))}

                {isLoading && (
                    <div className="flex items-start gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shrink-0">
                            <Bot className="w-3.5 h-3.5 text-white" />
                        </div>
                        <div className="bg-white rounded-2xl rounded-tl-md px-4 py-3 shadow-sm border border-gray-100">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Đang suy nghĩ...</span>
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 border-t border-gray-100 bg-white shrink-0">
                <div className="flex items-end gap-2">
                    <textarea
                        ref={inputRef}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Nhập tin nhắn..."
                        rows={1}
                        className="flex-1 resize-none rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 max-h-24 transition-colors"
                        disabled={isLoading}
                    />
                    <Button
                        onClick={handleSend}
                        disabled={!inputValue.trim() || isLoading}
                        size="sm"
                        className="rounded-xl h-10 w-10 p-0 shrink-0"
                    >
                        <Send className="w-4 h-4" />
                    </Button>
                </div>
                <p className="text-[10px] text-gray-400 mt-1.5 text-center">
                    Powered by Gemini AI • Enter để gửi
                </p>
            </div>
        </div>
    );
}

// ═══ Sub-components ═══

function MessageBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'USER';

    return (
        <div className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isUser
                    ? 'bg-gray-200'
                    : 'bg-gradient-to-br from-primary to-primary/80'
                }`}>
                {isUser
                    ? <User className="w-3.5 h-3.5 text-gray-600" />
                    : <Bot className="w-3.5 h-3.5 text-white" />
                }
            </div>

            {/* Bubble */}
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${isUser
                    ? 'bg-primary text-white rounded-tr-md'
                    : 'bg-white text-gray-800 rounded-tl-md shadow-sm border border-gray-100'
                }`}>
                <div
                    className="whitespace-pre-wrap [&_strong]:font-semibold [&_em]:italic"
                    dangerouslySetInnerHTML={{
                        __html: formatMarkdown(message.content)
                    }}
                />
            </div>
        </div>
    );
}

function JobCard({ job }: { job: Job }) {
    return (
        <Link href={`/jobs/${job.slug || job.id}`} target="_blank">
            <div className="p-3 rounded-xl border border-gray-200 bg-white hover:border-primary/30 hover:shadow-sm transition-all duration-200 group cursor-pointer">
                <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
                        {job.companyLogo ? (
                            <img src={job.companyLogo} alt="" className="w-6 h-6 object-contain" />
                        ) : (
                            <Building2 className="w-4 h-4 text-gray-300" />
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h5 className="text-xs font-semibold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">
                            {job.title}
                        </h5>
                        <p className="text-[10px] text-gray-500 mt-0.5">{job.companyName}</p>
                        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400">
                            <span className="flex items-center gap-0.5">
                                <MapPin className="w-2.5 h-2.5" /> {job.location}
                            </span>
                            {(job.salaryMin || job.salaryMax) && (
                                <span className="flex items-center gap-0.5">
                                    <DollarSign className="w-2.5 h-2.5" />
                                    {job.salaryMin && job.salaryMax
                                        ? `${formatCurrency(job.salaryMin)} - ${formatCurrency(job.salaryMax)}`
                                        : 'Thỏa thuận'}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}

// Simple markdown formatter (bold, italic, line breaks)
function formatMarkdown(text: string): string {
    return text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br/>');
}
