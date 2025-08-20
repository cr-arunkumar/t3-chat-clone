'use client';

import { ChatInput } from '@/features/chat/components/chat-input';
import { Message } from '@/features/chat/components/message/message';
import { Sidebar } from '@/features/chat/components/sidebar';
import { WelcomeScreen } from '@/features/chat/components/welcome-screen';
import { useChat } from '@/features/chat/hooks/use-chat';
import React, { useRef, useEffect } from 'react';

export function ChatInterface() {
  const chat = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.activeThread?.messages, chat.isLoading]);

  const showWelcome = 
    !chat.activeThread?.messages.length && 
    !chat.isLoading;

  const handleCopyMessage = () => {
    // Copy functionality is handled within MessageActions component
  };

  const handleBranchOff = (messageId: string) => {
    const message = chat.activeThread?.messages.find(m => m.id === messageId);
    if (message) {
      chat.branchFromMessage(message);
    }
  };

  const handleRetry = (messageId: string) => {
    const message = chat.activeThread?.messages.find(m => m.id === messageId);
    if (message) {
      chat.retryMessage(message);
    }
  };

  const handleRegenerate = (messageId: string, newModel?: string) => {
    const message = chat.activeThread?.messages.find(m => m.id === messageId);
    if (message && message.role === 'assistant') {
      // Find the user message that generated this response
      const messageIndex = chat.activeThread?.messages.findIndex(m => m.id === messageId) || 0;
      if (messageIndex > 0) {
        const userMessage = chat.activeThread?.messages[messageIndex - 1];
        if (userMessage?.role === 'user') {
          if (newModel) {
            chat.setSelectedModel(newModel);
          }
          chat.retryMessage(message);
        }
      }
    }
  };

  return (
    <div className="flex h-screen bg-gradient-to-br from-rose-50 via-pink-50 to-purple-50 relative">
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`${
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 fixed lg:relative z-50 lg:z-auto transition-transform duration-300 ease-in-out`}>
        <Sidebar
          threads={chat.threads}
          activeThreadId={chat.activeThread?.id || ''}
          onThreadSelect={chat.setActiveThread}
          onNewThread={chat.createNewThread}
          onDeleteThread={chat.deleteThread}
        />
      </div>

      {/* Main Chat Area - Full Width */}
      <div className="flex-1 flex flex-col w-full">
        {/* Header */}
        <div className="border-b border-rose-200/60 bg-white/80 backdrop-blur px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Sidebar Toggle */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <line x1="3" y1="12" x2="21" y2="12"></line>
                  <line x1="3" y1="18" x2="21" y2="18"></line>
                </svg>
              </button>
              <h1 className="text-xl font-semibold text-gray-900 truncate">
                {chat.activeThread?.title || 'New Chat'}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="hidden sm:inline">{chat.selectedModel}</span>
              {chat.selectedTools.length > 0 && (
                <span className="px-2 py-1 bg-rose-100 text-rose-700 rounded-full text-xs">
                  {chat.selectedTools.length} tools
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Messages Area - Full Width */}
        <div className="flex-1 overflow-y-auto px-4 lg:px-6 py-6">
          {showWelcome ? (
            <div className="max-w-4xl mx-auto">
              <WelcomeScreen onSuggestionClick={chat.sendMessage} />
            </div>
          ) : (
            <div className="w-full max-w-none space-y-4">
              {chat.activeThread?.messages.map((message, index) => (
                <div key={message.id} className="w-full">
                  <Message
                    message={message}
                    onCopy={handleCopyMessage}
                    onBranchOff={() => handleBranchOff(message.id)}
                    onRetry={() => handleRetry(message.id)}
                    onRegenerate={(newModel) => handleRegenerate(message.id, newModel)}
                    isStreaming={chat.isLoading && index === (chat.activeThread?.messages.length || 0) - 1}
                  />
                </div>
              ))}
              
              {chat.isLoading && (
                <div className="flex justify-start">
                  <div className="flex items-center gap-3 px-4 py-3 bg-white/80 backdrop-blur border border-gray-200 shadow-sm rounded-2xl max-w-xs">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-sm text-gray-600">ChatGPT is typing...</span>
                    <button
                      onClick={chat.stopGeneration}
                      className="ml-2 p-1 text-gray-400 hover:text-gray-600 rounded"
                      title="Stop generating"
                    >
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Chat Input - Full Width */}
        <div className="border-t border-rose-200/60 bg-white/80 backdrop-blur p-4 lg:p-6">
          <div className="w-full max-w-4xl mx-auto">
            <ChatInput
              onSendMessage={chat.sendMessage}
              onStopGeneration={chat.stopGeneration}
              isLoading={chat.isLoading}
              selectedModel={chat.selectedModel}
              onModelSelect={chat.setSelectedModel}
              selectedTools={chat.selectedTools}
              onToolsChange={chat.setSelectedTools}
            />
          </div>
        </div>
      </div>
    </div>
  );
}