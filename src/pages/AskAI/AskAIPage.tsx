import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Bot,
  Check,
  Copy,
  Download,
  History,
  MessageSquarePlus,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Send,
  Settings2,
  Sparkles,
  Square,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { askAIConfig, ContextualPortfolioLink, inferContextualLinks } from '../../data/askAI';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { SafeMarkdown } from '../../components/Chat/SafeMarkdown';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
  failedPrompt?: string;
  contextualLinks?: ContextualPortfolioLink[];
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

interface AIStatusResponse {
  configured: boolean;
  provider: string | null;
  model: string | null;
  requiredEnvVars?: string[];
  reachable: boolean;
}

const SESSIONS_STORAGE_KEY = 'ajij-ai-sessions-v1';
const SAVED_STORAGE_KEY = 'ajij-ai-saved-answers-v1';

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function createInitialSession(): ChatSession {
  return {
    id: `session-${Date.now()}`,
    title: 'New Conversation',
    updatedAt: nowTime(),
    messages: [
      {
        id: 'welcome-msg',
        role: 'assistant',
        content: askAIConfig.welcomeMessage,
        timestamp: nowTime(),
        contextualLinks: [
          { label: 'Explore Projects', to: '/projects' },
          { label: 'Technical Skills', to: '/skills' },
        ],
      },
    ],
  };
}

export const AskAIPage: React.FC = () => {
  const [aiStatus, setAiStatus] = useState<AIStatusResponse>({
    configured: false,
    provider: null,
    model: null,
    reachable: false,
  });
  const [statusChecked, setStatusChecked] = useState(false);

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    if (typeof window === 'undefined') return [createInitialSession()];
    try {
      const saved = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatSession[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [createInitialSession()];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => sessions[0].id);
  const [savedAnswers, setSavedAnswers] = useState<ChatMessage[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });

  const [sidebarTab, setSidebarTab] = useState<'history' | 'saved'>('history');
  const [historySearch, setHistorySearch] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mobileDrawerRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const prefersReduced = useReducedMotion();

  useDialogA11y(mobileSidebarOpen, mobileDrawerRef, () => setMobileSidebarOpen(false));

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId],
  );

  useEffect(() => {
    let active = true;
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/ai/status');
        if (!res.ok) throw new Error('status error');
        const data = await res.json();
        if (active) {
          setAiStatus({
            configured: Boolean(data.configured),
            provider: data.provider || null,
            model: data.model || null,
            requiredEnvVars: data.requiredEnvVars,
            reachable: true,
          });
        }
      } catch {
        if (active) {
          setAiStatus({
            configured: false,
            provider: null,
            model: null,
            requiredEnvVars: ['AI_PROVIDER=gemini', 'GEMINI_API_KEY'],
            reachable: false,
          });
        }
      } finally {
        if (active) setStatusChecked(true);
      }
    };
    checkStatus();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const save = () => {
      try {
        window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
      } catch {
        // ignore storage quota errors
      }
    };
    if (!isLoading) {
      save();
      return undefined;
    }
    const timer = window.setTimeout(save, 400);
    return () => window.clearTimeout(timer);
  }, [sessions, isLoading]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedAnswers.slice(0, 30)));
    } catch {
      // ignore storage quota errors
    }
  }, [savedAnswers]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }, [activeSession.messages.length, isLoading, prefersReduced]);

  const updateActiveSession = (updater: (prev: ChatSession) => ChatSession) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === activeSession.id ? updater(s) : s)),
    );
  };

  const handleNewConversation = () => {
    const fresh = createInitialSession();
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setMobileSidebarOpen(false);
    setInputValue('');
  };

  const handleClearConversation = () => {
    updateActiveSession((prev) => ({
      ...prev,
      title: 'New Conversation',
      updatedAt: nowTime(),
      messages: [
        {
          id: `welcome-${Date.now()}`,
          role: 'assistant',
          content: askAIConfig.welcomeMessage,
          timestamp: nowTime(),
          contextualLinks: [
            { label: 'Explore Projects', to: '/projects' },
            { label: 'Technical Skills', to: '/skills' },
          ],
        },
      ],
    }));
  };

  const handleClearAllHistory = () => {
    const fresh = createInitialSession();
    setSessions([fresh]);
    setActiveSessionId(fresh.id);
    setMobileSidebarOpen(false);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const toggleSaveAnswer = (msg: ChatMessage) => {
    setSavedAnswers((prev) => {
      const exists = prev.some((m) => m.id === msg.id);
      return exists ? prev.filter((m) => m.id !== msg.id) : [msg, ...prev];
    });
  };

  const exportConversation = () => {
    const markdown = activeSession.messages
      .map(
        (m) =>
          `### ${m.role === 'user' ? 'Visitor' : askAIConfig.assistantName} (${m.timestamp})\n\n${m.content}`,
      )
      .join('\n\n---\n\n');
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ajij-ai-chat-${activeSession.id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const stopGeneration = () => {
    abortControllerRef.current?.abort();
  };

  const sendMessage = async (rawPrompt: string) => {
    const prompt = rawPrompt.trim();
    if (!prompt || isLoading || prompt.length > askAIConfig.maxMessageLength) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: nowTime(),
    };

    const historySnapshot = activeSession.messages
      .filter((m) => !m.isError && m.id !== 'welcome-msg')
      .map((m) => ({ role: m.role, content: m.content }));

    const assistantMsgId = `a-${Date.now() + 1}`;
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: nowTime(),
      contextualLinks: inferContextualLinks(prompt),
    };

    updateActiveSession((prev) => ({
      ...prev,
      title: prev.title === 'New Conversation' ? prompt.slice(0, 38) : prev.title,
      updatedAt: nowTime(),
      messages: [...prev.messages, userMsg, placeholderAssistant],
    }));

    setInputValue('');
    setIsLoading(true);
    let accumulatedText = '';

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: prompt,
          history: historySnapshot,
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        let errText =
          'The AI backend is unavailable right now. Please verify the Express API server (`npm run server`) and `.env` credentials.';
        try {
          const errJson = await res.json();
          if (errJson?.errorCode === 'AI_NOT_CONFIGURED') {
            errText =
              'No live LLM API key is configured on the backend yet (`AI_NOT_CONFIGURED`). Add your provider credentials in `.env` (`GEMINI_API_KEY` or `OPENAI_API_KEY`) and restart the server (`npm run server`).\n\nMeanwhile, you can explore Ajij\'s verified portfolio pages directly using the links below.';
          } else if (errJson?.message) {
            errText = errJson.message;
          }
        } catch {
          // fallback message already set
        }

        updateActiveSession((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: errText,
                  isError: true,
                  failedPrompt: prompt,
                  contextualLinks: inferContextualLinks(prompt),
                }
              : m,
          ),
        }));
        return;
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const jsonStr = trimmed.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const parsed = JSON.parse(jsonStr);
              if (parsed.delta) {
                accumulated += parsed.delta;
                accumulatedText = accumulated;
                updateActiveSession((prev) => ({
                  ...prev,
                  messages: prev.messages.map((m) =>
                    m.id === assistantMsgId
                      ? {
                          ...m,
                          content: accumulated,
                          contextualLinks: inferContextualLinks(`${prompt} ${accumulated}`),
                        }
                      : m,
                  ),
                }));
              }
            } catch {
              // ignore partial chunk
            }
          }
        }
      } else {
        const data = await res.json();
        const text = data.reply || data.message || 'No response received.';
        updateActiveSession((prev) => ({
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: text,
                  contextualLinks: inferContextualLinks(`${prompt} ${text}`),
                }
              : m,
          ),
        }));
      }
    } catch (err) {
      const isAborted = err instanceof DOMException && err.name === 'AbortError';
      updateActiveSession((prev) => ({
        ...prev,
        messages: prev.messages.map((m) =>
          m.id === assistantMsgId
            ? isAborted
              ? {
                  ...m,
                  content: accumulatedText || '_Generation stopped by user._',
                }
              : {
                  ...m,
                  content:
                    'Unable to reach the AI backend (`/api/ai/chat`). Start the backend server with `npm run server` and configure `.env` to enable live AI responses.',
                  isError: true,
                  failedPrompt: prompt,
                  contextualLinks: inferContextualLinks(prompt),
                }
            : m,
        ),
      }));
    } finally {
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputValue);
    }
  };

  const filteredSessions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q)),
    );
  }, [sessions, historySearch]);

  const statusBadge = !statusChecked
    ? { label: 'Checking AI Status...', tone: 'neutral' as const }
    : aiStatus.configured
      ? { label: `Connected (${aiStatus.provider})`, tone: 'connected' as const }
      : aiStatus.reachable
        ? { label: 'Setup Required (No API Key)', tone: 'warning' as const }
        : { label: 'Setup Required (Backend Offline)', tone: 'warning' as const };

  const SidebarContent = (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm font-bold text-[var(--color-text)]">Ajij AI</div>
            <div className="text-[11px] text-[var(--color-text-muted)]">
              {statusBadge.tone === 'connected' ? 'Live Provider' : 'Setup Needed'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="Close sidebar"
          className="rounded-lg p-1 text-[var(--color-text-muted)] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <button
        type="button"
        onClick={handleNewConversation}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-button)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-colors hover:bg-[var(--color-button-hover)]"
      >
        <MessageSquarePlus className="h-4 w-4" />
        <span>New Conversation</span>
      </button>

      {/* Tabs: History / Saved */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--color-section-bg)] p-1">
        <button
          type="button"
          onClick={() => setSidebarTab('history')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
            sidebarTab === 'history'
              ? 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs'
              : 'text-[var(--color-text-muted)]'
          }`}
        >
          <History className="h-3.5 w-3.5" />
          <span>History</span>
        </button>
        <button
          type="button"
          onClick={() => setSidebarTab('saved')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-colors ${
            sidebarTab === 'saved'
              ? 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs'
              : 'text-[var(--color-text-muted)]'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Saved ({savedAnswers.length})</span>
        </button>
      </div>

      {sidebarTab === 'history' ? (
        <>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="search"
              value={historySearch}
              onChange={(e) => setHistorySearch(e.target.value)}
              placeholder="Search chats..."
              aria-label="Search conversation history"
              className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pr-3 pl-8 text-xs text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto pr-1">
            {filteredSessions.map((session) => {
              const active = session.id === activeSession.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => {
                    setActiveSessionId(session.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`flex w-full flex-col rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? 'bg-[var(--color-mint)] text-[var(--color-primary)]'
                      : 'hover:bg-[var(--color-section-bg)]'
                  }`}
                >
                  <span className="truncate text-xs font-semibold">{session.title}</span>
                  <span className="text-[10px] text-[var(--color-text-muted)]">
                    {session.updatedAt}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleClearAllHistory}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-red-300 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear History</span>
          </button>
        </>
      ) : (
        <div className="flex-1 space-y-2 overflow-y-auto pr-1">
          {savedAnswers.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--color-text-muted)]">
              Bookmark any assistant response to keep it here for quick reference.
            </p>
          ) : (
            savedAnswers.map((ans) => (
              <div
                key={ans.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-3 text-xs"
              >
                <p className="line-clamp-3 text-[var(--color-text-secondary)]">{ans.content}</p>
                <button
                  type="button"
                  onClick={() => toggleSaveAnswer(ans)}
                  className="mt-2 font-semibold text-[var(--color-primary)] hover:underline"
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== COMPACT HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-10">
        <PageAmbientBackdrop preset="ai" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2">
                <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{askAIConfig.heroBadge}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                    statusBadge.tone === 'connected'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-700/40 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-700/40 dark:bg-amber-950/50 dark:text-amber-300'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      statusBadge.tone === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  <span>{statusBadge.label}</span>
                </span>
              </div>

              <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                Ask AI{' '}
                <span className="relative inline-block">
                  <GradientText>About Me</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)]">
                {askAIConfig.heroSubtitle}
              </p>
            </Reveal>

            {/* Mobile History Drawer Toggle */}
            <div className="flex items-center gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-text)]"
              >
                <PanelLeftOpen className="h-4 w-4 text-[var(--color-primary)]" />
                <span>Chats &amp; Saved</span>
              </button>
            </div>
          </div>
        </div>

        <WaveDivider variant="layered" className="mt-6" />
      </section>

      {/* ==================== CHAT WORKSPACE ==================== */}
      <section className="bg-[var(--color-section-bg)] py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Desktop Left Sidebar */}
            <aside className="hidden min-w-0 lg:col-span-3 lg:block">
              <div className="glass-frosted sticky top-20 h-[640px] rounded-3xl p-5">
                {SidebarContent}
              </div>
            </aside>

            {/* Main Chat Column */}
            <div className="min-w-0 lg:col-span-9 xl:col-span-6">
              <div className="glass-panel flex h-[580px] flex-col overflow-hidden rounded-3xl sm:h-[640px]">
                {/* Chat Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3.5 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#087443] to-[#064E3B] text-white shadow-[var(--shadow-emerald)]">
                      <Bot className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-[var(--color-text)] sm:text-base">
                        {askAIConfig.assistantName}
                      </h2>
                      <p className="truncate text-[11px] text-[var(--color-text-muted)]">
                        {askAIConfig.assistantSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={exportConversation}
                      title="Export conversation (.md)"
                      aria-label="Export conversation"
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNewConversation}
                      title="New Conversation"
                      aria-label="New conversation"
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      New
                    </button>
                    <button
                      type="button"
                      onClick={handleClearConversation}
                      title="Clear current chat"
                      aria-label="Clear current conversation"
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-red-300 hover:text-red-600"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Honest Provider Setup Banner (Shown whenever live LLM credentials aren't configured) */}
                {statusChecked && !aiStatus.configured && (
                  <div className="flex items-start gap-2.5 border-b border-amber-200/70 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-700/30 dark:bg-amber-950/35 dark:text-amber-200">
                    <Settings2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <p className="min-w-0 leading-relaxed break-words">
                      <strong>AI Provider Awaiting Configuration:</strong>{' '}
                      {aiStatus.reachable ? (
                        <>
                          Backend is online, but no API key is set in{' '}
                          <code className="font-mono font-semibold">.env</code> (
                          <code className="font-mono">GEMINI_API_KEY</code> or{' '}
                          <code className="font-mono">OPENAI_API_KEY</code>).
                        </>
                      ) : (
                        <>
                          Start the Express API (<code className="font-mono">npm run server</code>)
                          and configure <code className="font-mono">.env</code> (
                          <code className="font-mono">GEMINI_API_KEY</code> or{' '}
                          <code className="font-mono">OPENAI_API_KEY</code>) to enable live
                          streaming answers.
                        </>
                      )}
                    </p>
                  </div>
                )}

                {/* Messages Area */}
                <div
                  aria-live="polite"
                  className="flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-6"
                >
                  {activeSession.messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    const isSaved = savedAnswers.some((s) => s.id === msg.id);

                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
                      >
                        {!isUser && (
                          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                            {msg.isError ? (
                              <AlertCircle className="h-4 w-4 text-amber-600" />
                            ) : (
                              <Bot className="h-4 w-4" />
                            )}
                          </span>
                        )}

                        <div
                          className={`min-w-0 max-w-[85%] break-words rounded-2xl px-4 py-3 ${
                            isUser
                              ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-xs)]'
                              : msg.isError
                                ? 'border border-amber-200 bg-amber-50/80 dark:border-amber-700/40 dark:bg-amber-950/30'
                                : 'border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]'
                          }`}
                        >
                          {isUser ? (
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">
                              {msg.content}
                            </p>
                          ) : msg.content ? (
                            <SafeMarkdown content={msg.content} />
                          ) : (
                            /* Typing / Streaming Indicator */
                            <div className="flex items-center gap-1.5 py-1">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-primary)]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-primary)] [animation-delay:0.15s]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-primary)] [animation-delay:0.3s]" />
                            </div>
                          )}

                          {/* Contextual Portfolio Navigation Chips */}
                          {!isUser &&
                            msg.content &&
                            msg.contextualLinks &&
                            msg.contextualLinks.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[var(--color-border)] pt-2.5">
                                {msg.contextualLinks.map((lnk) => (
                                  <Link
                                    key={lnk.to}
                                    to={lnk.to}
                                    className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint)]"
                                  >
                                    <span>{lnk.label}</span>
                                    <ArrowRight className="h-3 w-3" />
                                  </Link>
                                ))}
                              </div>
                            )}

                          {/* Message Footer Actions */}
                          <div
                            className={`mt-2 flex items-center justify-between gap-3 text-[10px] ${
                              isUser ? 'text-emerald-50' : 'text-[var(--color-text-muted)]'
                            }`}
                          >
                            <span>{msg.timestamp}</span>

                            {!isUser && msg.content && (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleCopy(msg.id, msg.content)}
                                  className="inline-flex items-center gap-1 font-medium hover:text-[var(--color-primary)]"
                                >
                                  {copiedId === msg.id ? (
                                    <>
                                      <Check className="h-3 w-3 text-[var(--color-primary)]" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" />
                                      <span>Copy</span>
                                    </>
                                  )}
                                </button>

                                {!msg.isError && (
                                  <button
                                    type="button"
                                    onClick={() => toggleSaveAnswer(msg)}
                                    className="inline-flex items-center gap-1 font-medium hover:text-[var(--color-primary)]"
                                  >
                                    {isSaved ? (
                                      <>
                                        <BookmarkCheck className="h-3 w-3 text-[var(--color-primary)]" />
                                        <span>Saved</span>
                                      </>
                                    ) : (
                                      <>
                                        <Bookmark className="h-3 w-3" />
                                        <span>Save</span>
                                      </>
                                    )}
                                  </button>
                                )}

                                {msg.isError && msg.failedPrompt && (
                                  <button
                                    type="button"
                                    onClick={() => sendMessage(msg.failedPrompt!)}
                                    className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline"
                                  >
                                    <RotateCcw className="h-3 w-3" />
                                    <span>Retry</span>
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {isUser && (
                          <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--color-button)] text-white">
                            <User className="h-4 w-4" />
                          </span>
                        )}
                      </motion.div>
                    );
                  })}
                  <div ref={chatEndRef} />
                </div>

                {/* Suggested Prompt Chips */}
                <div className="border-t border-[var(--color-border)] bg-[var(--color-section-bg)]/70 px-4 py-2.5 sm:px-6">
                  <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
                    <span className="shrink-0 text-[11px] font-semibold text-[var(--color-primary)]">
                      Try asking:
                    </span>
                    {askAIConfig.suggestedQuestions.map((sq) => (
                      <button
                        key={sq.id}
                        type="button"
                        disabled={isLoading}
                        onClick={() => sendMessage(sq.question)}
                        className="shrink-0 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
                      >
                        {sq.question}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Area */}
                <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] p-3 sm:px-6 sm:py-4">
                  <div className="flex items-end gap-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)]/50 p-2 focus-within:border-[var(--color-primary)]">
                    <textarea
                      ref={textareaRef}
                      rows={1}
                      maxLength={askAIConfig.maxMessageLength}
                      disabled={isLoading}
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask anything about Ajij's skills, projects, education..."
                      aria-label="Message input"
                      className="max-h-28 w-full resize-none bg-transparent px-2 py-1.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none disabled:opacity-60"
                    />
                    {isLoading ? (
                      <button
                        type="button"
                        onClick={stopGeneration}
                        aria-label="Stop generating response"
                        title="Stop generating"
                        className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-amber-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" />
                        <span>Stop</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={!inputValue.trim()}
                        onClick={() => sendMessage(inputValue)}
                        aria-label="Send message"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--color-button)] text-white transition-colors hover:bg-[var(--color-button-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between px-1 text-[10px] text-[var(--color-text-muted)]">
                    <span>Enter to send • Shift+Enter for new line</span>
                    <span className="font-mono">
                      {inputValue.length}/{askAIConfig.maxMessageLength}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Info & Questions Panel */}
            <aside className="min-w-0 space-y-4 lg:col-span-12 xl:col-span-3">
              <div className="glass-card rounded-3xl p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                  <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>About This Assistant</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  Answers are grounded in Ajij&apos;s verified knowledge base (education, skills,
                  project concepts, DATA SPRINT 2026 achievement, and journey) with strict anti-fabrication rules.
                </p>
              </div>

              <div className="glass-card rounded-3xl p-5">
                <h3 className="text-sm font-bold text-[var(--color-text)]">
                  Suggested Questions
                </h3>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
                  {askAIConfig.sidebarQuickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={isLoading}
                      onClick={() => sendMessage(q)}
                      className="group flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-left text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:opacity-50"
                    >
                      <span>{q}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Mobile Sidebar Slide Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          >
            <motion.div
              ref={mobileDrawerRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="Conversation history and quick questions"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="h-full w-72 border-r border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-lg)]"
            >
              {SidebarContent}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
