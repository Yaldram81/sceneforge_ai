'use client';

import { useState, useRef, useEffect, useCallback, type FormEvent, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trash2, Send, Bot, User, Film, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { ChatMessage } from '@/lib/types';

// Quick prompt suggestions
const QUICK_PROMPTS = [
  'Suggest a plot twist for my script',
  'How should I light a night scene?',
  'What camera angles work for chase scenes?',
  "Help me develop my antagonist's motivation",
];

// Typing indicator component with bouncing dots
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex items-start gap-3 px-4 py-2"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/20">
        <Bot className="h-4 w-4 text-amber-400" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-border/50 bg-card px-4 py-3">
        <motion.span
          className="h-2 w-2 rounded-full bg-amber-400/70"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
        />
        <motion.span
          className="h-2 w-2 rounded-full bg-amber-400/70"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
        />
        <motion.span
          className="h-2 w-2 rounded-full bg-amber-400/70"
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
        />
      </div>
    </motion.div>
  );
}

// Markdown message renderer
function MarkdownMessage({ content }: { content: string }) {
  return (
    <ReactMarkdown
      components={{
        code({ className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          const inline = !match;
          if (inline) {
            return (
              <code
                className="rounded bg-amber-500/10 px-1.5 py-0.5 text-sm text-amber-300 font-mono"
                {...props}
              >
                {children}
              </code>
            );
          }
          return (
            <div className="my-2 overflow-hidden rounded-lg border border-border/30">
              <div className="flex items-center justify-between bg-zinc-900 px-3 py-1.5 text-xs text-muted-foreground">
                <span>{match[1]}</span>
              </div>
              <SyntaxHighlighter
                style={oneDark}
                language={match[1]}
                PreTag="div"
                customStyle={{
                  margin: 0,
                  borderRadius: 0,
                  fontSize: '0.8125rem',
                  background: 'rgb(24 24 27)',
                }}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            </div>
          );
        },
        p({ children }) {
          return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
        },
        ul({ children }) {
          return <ul className="mb-2 ml-4 list-disc space-y-1">{children}</ul>;
        },
        ol({ children }) {
          return <ol className="mb-2 ml-4 list-decimal space-y-1">{children}</ol>;
        },
        li({ children }) {
          return <li className="leading-relaxed">{children}</li>;
        },
        h1({ children }) {
          return <h1 className="mb-2 mt-3 text-lg font-bold first:mt-0">{children}</h1>;
        },
        h2({ children }) {
          return <h2 className="mb-2 mt-3 text-base font-bold first:mt-0">{children}</h2>;
        },
        h3({ children }) {
          return <h3 className="mb-1.5 mt-2 text-sm font-bold first:mt-0">{children}</h3>;
        },
        blockquote({ children }) {
          return (
            <blockquote className="my-2 border-l-2 border-amber-500/40 pl-3 italic text-muted-foreground">
              {children}
            </blockquote>
          );
        },
        strong({ children }) {
          return <strong className="font-semibold text-amber-200">{children}</strong>;
        },
        a({ href, children }) {
          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-400 underline underline-offset-2 hover:text-amber-300 transition-colors"
            >
              {children}
            </a>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

// Chat message bubble
function ChatBubble({ message, index }: { message: ChatMessage; index: number }) {
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3, delay: index * 0.02, ease: 'easeOut' }}
      className={`flex items-start gap-3 px-4 py-2 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
          isUser
            ? 'bg-gradient-to-br from-amber-500 to-amber-600 border-amber-400/30'
            : 'bg-amber-500/10 border-amber-500/20'
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" />
        ) : (
          <Bot className="h-4 w-4 text-amber-400" />
        )}
      </div>

      {/* Message bubble */}
      <div
        className={`max-w-[80%] rounded-2xl border px-4 py-3 text-sm ${
          isUser
            ? 'bg-gradient-to-br from-amber-500/90 to-amber-600/90 border-amber-400/30 text-white rounded-tr-sm'
            : 'bg-card border-border/50 text-card-foreground rounded-tl-sm'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        ) : (
          <div className="prose-invert text-sm">
            <MarkdownMessage content={message.content} />
          </div>
        )}
      </div>
    </motion.div>
  );
}

// Empty state component
function EmptyState({ onPromptClick }: { onPromptClick: (prompt: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/10 to-rose-500/10 border border-amber-500/20"
      >
        <Film className="h-10 w-10 text-amber-400" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="text-center"
      >
        <h3 className="text-lg font-semibold text-foreground">
          Ask me anything about film production
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          I&apos;m your AI production assistant — from scriptwriting to shot lists
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg"
      >
        {QUICK_PROMPTS.map((prompt, i) => (
          <button
            key={i}
            onClick={() => onPromptClick(prompt)}
            className="group flex items-center gap-2 rounded-xl border border-border/50 bg-card/50 px-3 py-2.5 text-left text-xs text-muted-foreground transition-all hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-200"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500/50 group-hover:text-amber-400 transition-colors" />
            <span className="line-clamp-2">{prompt}</span>
          </button>
        ))}
      </motion.div>
    </div>
  );
}

export default function AIAssistantView() {
  const [input, setInput] = useState('');
  const [isResponding, setIsResponding] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { aiChatMessages, addChatMessage, clearChat, currentProject } = useAppStore();

  // Auto-scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [aiChatMessages, isResponding, scrollToBottom]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
    }
  }, [input]);

  // Build project context for the AI
  const getProjectContext = useCallback(() => {
    if (!currentProject) return undefined;
    let context = `Project: "${currentProject.title}"`;
    if (currentProject.genre) context += `\nGenre: ${currentProject.genre}`;
    if (currentProject.logline) context += `\nLogline: ${currentProject.logline}`;
    if (currentProject.description) context += `\nDescription: ${currentProject.description}`;
    return context;
  }, [currentProject]);

  // Send message to AI
  const sendMessage = useCallback(
    async (messageContent?: string) => {
      const content = (messageContent || input).trim();
      if (!content || isResponding) return;

      // Add user message
      const userMessage: ChatMessage = { role: 'user', content };
      addChatMessage(userMessage);
      setInput('');
      setIsResponding(true);

      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }

      try {
        // Build messages array for the API
        const allMessages: ChatMessage[] = [
          ...aiChatMessages,
          userMessage,
        ];

        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: allMessages,
            context: getProjectContext(),
          }),
        });

        if (!res.ok) {
          throw new Error('Failed to get AI response');
        }

        const data = await res.json();
        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: data.message || data.response || 'I apologize, but I was unable to generate a response. Please try again.',
        };
        addChatMessage(assistantMessage);
      } catch (error) {
        console.error('Chat error:', error);
        const errorMessage: ChatMessage = {
          role: 'assistant',
          content: 'I encountered an error processing your request. Please check your connection and try again.',
        };
        addChatMessage(errorMessage);
      } finally {
        setIsResponding(false);
      }
    },
    [input, isResponding, aiChatMessages, addChatMessage, getProjectContext]
  );

  // Handle form submit
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage();
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Handle quick prompt click
  const handleQuickPrompt = (prompt: string) => {
    sendMessage(prompt);
  };

  // Handle clear chat
  const handleClearChat = () => {
    clearChat();
  };

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between border-b border-border/50 px-4 py-3 sm:px-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500/15 to-rose-500/15 border border-amber-500/20">
            <Sparkles className="h-4.5 w-4.5 text-amber-400" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              AI Production Assistant
            </h2>
            {currentProject && (
              <p className="text-xs text-muted-foreground">
                Context: {currentProject.title}
              </p>
            )}
          </div>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={handleClearChat}
          disabled={aiChatMessages.length === 0 || isResponding}
          className="text-muted-foreground hover:text-destructive transition-colors gap-1.5"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Clear Chat</span>
        </Button>
      </motion.div>

      {/* Messages Area */}
      {aiChatMessages.length === 0 && !isResponding ? (
        <EmptyState onPromptClick={handleQuickPrompt} />
      ) : (
        <ScrollArea className="flex-1 min-h-0">
          <div className="py-4 space-y-1">
            <AnimatePresence mode="popLayout">
              {aiChatMessages.map((message, index) => (
                <ChatBubble key={index} message={message} index={index} />
              ))}
            </AnimatePresence>

            {isResponding && <TypingIndicator />}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      )}

      {/* Input Area */}
      <div className="border-t border-border/50 bg-background/80 backdrop-blur-sm">
        {/* Quick prompts when chat has messages */}
        {aiChatMessages.length > 0 && !isResponding && (
          <div className="flex gap-2 overflow-x-auto px-4 pt-3 pb-1 scrollbar-hide">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleQuickPrompt(prompt)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-border/50 bg-card/50 px-3 py-1.5 text-xs text-muted-foreground transition-all hover:border-amber-500/30 hover:bg-amber-500/5 hover:text-amber-200"
              >
                <Sparkles className="h-3 w-3 text-amber-500/50" />
                {prompt}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-end gap-2 px-4 py-3">
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isResponding}
              placeholder={
                isResponding
                  ? 'Waiting for response...'
                  : 'Ask about film production...'
              }
              rows={1}
              className="w-full resize-none rounded-xl border border-border/50 bg-card/50 px-4 py-3 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-amber-500/50 focus:outline-none focus:ring-2 focus:ring-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              style={{ maxHeight: '160px' }}
            />
          </div>

          <Button
            type="submit"
            disabled={!input.trim() || isResponding}
            size="icon"
            className="h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-white border-0 disabled:opacity-40 transition-all shadow-lg shadow-amber-500/20"
          >
            {isResponding ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>

        <p className="px-4 pb-2 text-[10px] text-muted-foreground/50 text-center">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
