'use client';

import React from 'react';
import { ChatMessage } from '@/types';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { MessageActions } from './message-actions';
import { ToolCallComponent } from './tool-call';

interface MessageProps {
  message: ChatMessage;
  onCopy: () => void;
  onBranchOff: () => void;
  onRetry: () => void;
  onRegenerate?: (newModel?: string) => void;
  isStreaming?: boolean;
}

export function Message({ message, onCopy, onBranchOff, onRetry, onRegenerate, isStreaming = false }: MessageProps) {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'assistant';

  return (
    <div className={`group relative mb-6 w-full ${isUser ? 'flex justify-end' : 'flex justify-start'}`}>
      <div
        className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-gradient-to-br from-[#aa4673] to-[#ca0277] text-white max-w-[80%] shadow-sm'
            : 'bg-white border border-gray-200 shadow-sm w-full max-w-none'
        }`}
      >
        {/* Tool Calls */}
        {isAssistant && message.toolCalls && message.toolCalls.length > 0 && (
          <div className="mb-4 space-y-2">
            {message.toolCalls.map((toolCall) => {
              const toolResult = message.toolResults?.find(
                (result) => result.toolCallId === toolCall.toolCallId
              );
              return (
                <ToolCallComponent
                  key={toolCall.toolCallId}
                  toolCall={toolCall}
                  toolResult={toolResult}
                />
              );
            })}
          </div>
        )}

        {/* Message Content */}
        <div className="w-full">
          <div className={`prose prose-sm max-w-none message-content ${isUser ? 'prose-invert' : ''}`}>
            {isUser ? (
              <p className="mb-0 whitespace-pre-wrap">{message.content}</p>
            ) : (
              <div className="mb-0 min-h-[1.5rem]">
                {message.content ? (
                  <MarkdownRenderer>{message.content}</MarkdownRenderer>
                ) : isStreaming ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <div className="flex gap-1">
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                      <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                    <span className="text-sm">Generating response...</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          {/* Message Actions */}
          {isAssistant && message.content && (
            <MessageActions
              message={message}
              onCopy={onCopy}
              onBranchOff={onBranchOff}
              onRetry={onRetry}
              onRegenerate={onRegenerate}
            />
          )}
        </div>
      </div>
    </div>
  );
}