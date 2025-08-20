'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '@/types';
import { IconCopy, IconBranch, IconRefresh } from '@/components/ui/icons';

interface MessageActionsProps {
  message: ChatMessage;
  onCopy: () => void;
  onBranchOff: () => void;
  onRetry: () => void;
  onRegenerate?: (newModel?: string) => void;
}

const AVAILABLE_MODELS = [
  'Gemini 2.5 Pro',
  'Gemini 2.5 Flash', 
  'Gemini 2.0 Flash',
  'Gemini 2.0 Flash Thinking',
  'Claude 3.5 Sonnet',
  'Claude 3.5 Haiku',
  'GPT-4o',
  'GPT-4o Mini',
];

export function MessageActions({ message, onCopy, onBranchOff, onRetry, onRegenerate }: MessageActionsProps) {
  const [copied, setCopied] = useState(false);
  const [showRegenerateMenu, setShowRegenerateMenu] = useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowRegenerateMenu(false);
      }
    };

    if (showRegenerateMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showRegenerateMenu]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    onCopy();
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return null;
    return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)} sec`;
  };

  return (
    <div className="mt-3 flex items-center justify-between text-xs border-t border-rose-200/30 pt-2">
      <div className="flex items-center gap-1">
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md hover:bg-rose-100/40 transition-colors hover:text-[#432A78]"
          style={{ color: '#432A78' }}
          title={copied ? 'Copied!' : 'Copy message'}
        >
          <IconCopy />
        </button>

        <button
          onClick={onBranchOff}
          className="p-1.5 rounded-md hover:bg-rose-100/40 transition-colors hover:text-[#432A78]"
          style={{ color: '#432A78' }}
          title="Branch off to new conversation with different model"
        >
          <IconBranch />
        </button>

        <button
          onClick={onRetry}
          className="p-1.5 rounded-md hover:bg-rose-100/40 transition-colors hover:text-[#432A78]"
          style={{ color: '#432A78' }}
          title="Retry with same model"
        >
          <IconRefresh />
        </button>

        {/* Regenerate with different model */}
        {onRegenerate && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowRegenerateMenu(!showRegenerateMenu)}
              className="p-1.5 rounded-md hover:bg-rose-100/40 transition-colors hover:text-[#432A78] text-xs font-medium"
              style={{ color: '#432A78' }}
              title="Regenerate with different model"
            >
              Regenerate ↓
            </button>

            {showRegenerateMenu && (
              <div className="absolute bottom-full mb-2 left-0 w-48 bg-white rounded-lg border border-gray-200 shadow-lg z-50 animate-in fade-in-0 slide-in-from-bottom-2 duration-200">
                <div className="p-2 max-h-48 overflow-y-auto">
                  <div className="text-xs font-medium text-gray-700 px-2 py-1 mb-1">
                    Regenerate with:
                  </div>
                  {AVAILABLE_MODELS.map((model) => (
                    <button
                      key={model}
                      onClick={() => {
                        onRegenerate(model);
                        setShowRegenerateMenu(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded text-xs hover:bg-gray-100 text-gray-700 transition-colors ${
                        model === message.model ? 'bg-rose-50 text-rose-700' : ''
                      }`}
                    >
                      {model} {model === message.model ? '(current)' : ''}
                    </button>
                  ))}
                  <hr className="my-1" />
                  <button
                    onClick={() => {
                      onRegenerate();
                      setShowRegenerateMenu(false);
                    }}
                    className="w-full text-left px-2 py-1.5 rounded text-xs hover:bg-gray-100 text-gray-700 transition-colors font-medium"
                  >
                    🔄 Retry with same model
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 font-medium" style={{ color: '#432A78' }}>
        {message.model && <span className="text-xs">{message.model}</span>}
        {message.tokensPerSecond && (
          <span className="text-xs">{message.tokensPerSecond.toFixed(2)} tok/sec</span>
        )}
        {message.totalTokens && <span className="text-xs">{message.totalTokens} tokens</span>}
        {message.timeToFirstToken && (
          <span className="text-xs">Time-to-First: {formatDuration(message.timeToFirstToken)}</span>
        )}
      </div>
    </div>
  );
}