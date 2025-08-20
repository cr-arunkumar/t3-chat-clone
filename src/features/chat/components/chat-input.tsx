'use client';

import { IconArrowUp, IconPaperclip, IconChevronDown, IconTools } from '@/components/ui/icons';
import React, { useState, useRef, KeyboardEvent } from 'react';

interface ChatInputProps {
  onSendMessage: (message: string) => Promise<void>;
  onStopGeneration?: () => void;
  isLoading: boolean;
  selectedModel: string;
  onModelSelect: (model: string) => void;
  selectedTools: string[];
  onToolsChange: (tools: string[]) => void;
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

export function ChatInput({ 
  onSendMessage, 
  onStopGeneration,
  isLoading, 
  selectedModel, 
  onModelSelect,
  selectedTools,
  onToolsChange 
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isToolsModalOpen, setIsToolsModalOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelDropdownRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;
    
    const message = input.trim();
    setInput('');
    setAttachments([]);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    
    await onSendMessage(message);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(event.target as Node)) {
        setIsModelDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-3">
      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="flex flex-wrap gap-2 animate-in slide-in-from-bottom-2 duration-200">
          {attachments.map((file, index) => (
            <div
              key={index}
              className="flex items-center gap-2 px-3 py-1.5 bg-rose-100 text-rose-800 rounded-full text-sm animate-in fade-in-0 slide-in-from-bottom-1 duration-200"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="truncate max-w-[200px]">{file.name}</span>
              <button
                onClick={() => removeAttachment(index)}
                className="hover:text-rose-600 transition-colors"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Area */}
      <div className="relative">
        {/* Main Input Container */}
        <div className="relative bg-white rounded-3xl border border-gray-200 shadow-lg hover:shadow-xl focus-within:shadow-xl focus-within:border-gray-300">
          {/* Top Controls Bar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
            <div className="flex items-center gap-2">
              {/* Model Selector */}
              <div className="relative" ref={modelDropdownRef}>
                <button
                  onClick={() => setIsModelDropdownOpen(!isModelDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg"
                  disabled={isLoading}
                >
                  <span className="truncate max-w-[120px]">{selectedModel}</span>
                  <IconChevronDown />
                </button>

                {isModelDropdownOpen && (
                  <div className="absolute top-full mt-1 left-0 w-64 bg-white rounded-xl border border-gray-200 shadow-lg z-50">
                    <div className="p-2 max-h-64 overflow-y-auto">
                      {AVAILABLE_MODELS.map((model) => (
                        <button
                          key={model}
                          onClick={() => {
                            onModelSelect(model);
                            setIsModelDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                            selectedModel === model
                              ? 'bg-blue-50 text-blue-900 font-medium'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          {model}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tools Button */}
              <button
                onClick={() => setIsToolsModalOpen(true)}
                className={`flex items-center gap-1 px-3 py-1.5 text-sm font-medium rounded-lg ${
                  selectedTools.length > 0
                    ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
                disabled={isLoading}
                title="Select tools"
              >
                <IconTools />
                {selectedTools.length > 0 && (
                  <span className="bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {selectedTools.length}
                  </span>
                )}
              </button>
            </div>

            {/* File Upload */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-lg"
              disabled={isLoading}
              title="Attach files"
            >
              <IconPaperclip />
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
          </div>

          {/* Text Input Area */}
          <div className="flex items-end gap-3 p-4">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Message ChatGPT..."
              className="flex-1 resize-none border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-0 min-h-[24px] max-h-[200px] text-base leading-6"
              rows={1}
              disabled={isLoading}
            />

            {/* Send/Stop Button */}
            {isLoading ? (
              <button
                onClick={onStopGeneration}
                className="p-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg"
                title="Stop generating"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!input.trim()}
                className="p-2 bg-black hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-lg"
                title="Send message"
              >
                <IconArrowUp />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Tools Modal */}
      {isToolsModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in-0 duration-200">
          <div className="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden animate-in fade-in-0 slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Select Tools</h2>
              <button
                onClick={() => setIsToolsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-2xl transition-colors"
              >
                ×
              </button>
            </div>
            <div className="p-6">
              <p className="text-gray-600 text-center">Tools integration coming soon...</p>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={() => setIsToolsModalOpen(false)}
                className="px-6 py-2 bg-gradient-to-r from-[#aa4673] to-[#ca0277] text-white rounded-lg hover:from-[#9a3f66] hover:to-[#b8026b] transition-all duration-200"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}