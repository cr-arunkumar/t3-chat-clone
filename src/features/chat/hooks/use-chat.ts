'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChatMessage, Thread } from '@/types';
import { storageService } from '@/lib/storage';
import { apiClient } from '@/lib/api-client';
import { DEFAULT_MODEL } from '@/config/models';
import { getTimestamp } from '@/lib/utils';

export interface UseChatOptions {
  initialThreads?: Thread[];
  initialActiveThreadId?: string;
  initialModel?: string;
}

export interface UseChatReturn {
  // State
  threads: Thread[];
  activeThread: Thread | null;
  selectedModel: string;
  selectedTools: string[];
  isLoading: boolean;
  
  // Actions
  sendMessage: (text: string, retryFromMessage?: ChatMessage) => Promise<void>;
  stopGeneration: () => void;
  createNewThread: () => void;
  setActiveThread: (threadId: string) => void;
  setSelectedModel: (model: string) => void;
  setSelectedTools: (tools: string[]) => void;
  retryMessage: (message: ChatMessage) => Promise<void>;
  branchFromMessage: (message: ChatMessage, newModel?: string) => void;
  deleteThread: (threadId: string) => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');
  const [selectedModel, setSelectedModelState] = useState<string>(DEFAULT_MODEL);
  const [selectedTools, setSelectedToolsState] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const messageStartTimeRef = useRef<number | null>(null);
  const firstTokenTimeRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Initialize from storage
  useEffect(() => {
    const storedThreads = storageService.getThreads();
    const storedActiveThreadId = storageService.getActiveThreadId();
    const storedModel = storageService.getSelectedModel();
    const storedTools = storageService.getSelectedTools();

    if (storedThreads.length > 0) {
      setThreads(storedThreads);
    } else if (options.initialThreads) {
      setThreads(options.initialThreads);
    } else {
      // Create default thread
      const defaultThread: Thread = {
        id: crypto.randomUUID(),
        title: 'New Chat',
        messages: [],
        createdAt: getTimestamp(),
        updatedAt: getTimestamp(),
      };
      setThreads([defaultThread]);
      setActiveThreadId(defaultThread.id);
    }

    if (storedActiveThreadId) {
      setActiveThreadId(storedActiveThreadId);
    } else if (options.initialActiveThreadId) {
      setActiveThreadId(options.initialActiveThreadId);
    }

    if (storedModel) {
      setSelectedModelState(storedModel);
    } else if (options.initialModel) {
      setSelectedModelState(options.initialModel);
    }

    if (storedTools.length > 0) {
      setSelectedToolsState(storedTools);
    }
  }, [options.initialThreads, options.initialActiveThreadId, options.initialModel]);

  // Persist to storage
  useEffect(() => {
    if (threads.length > 0) {
      storageService.saveThreads(threads);
    }
  }, [threads]);

  useEffect(() => {
    if (activeThreadId) {
      storageService.saveActiveThreadId(activeThreadId);
    }
  }, [activeThreadId]);

  useEffect(() => {
    storageService.saveSelectedModel(selectedModel);
  }, [selectedModel]);

  useEffect(() => {
    storageService.saveSelectedTools(selectedTools);
  }, [selectedTools]);

  // Ensure valid active thread
  useEffect(() => {
    if (!activeThreadId && threads.length > 0) {
      setActiveThreadId(threads[0].id);
    }
  }, [threads, activeThreadId]);

  const activeThread = threads.find(t => t.id === activeThreadId) || threads[0] || null;

  const updateThread = useCallback((threadId: string, updater: (thread: Thread) => Thread) => {
    setThreads(prev => prev.map(thread => 
      thread.id === threadId ? updater(thread) : thread
    ));
  }, []);

  const sendMessage = useCallback(async (text: string, retryFromMessage?: ChatMessage) => {
    if (!text.trim() || !activeThread) return;

    let targetMessages: ChatMessage[];
    if (retryFromMessage) {
      const msgIndex = activeThread.messages.findIndex(m => m.id === retryFromMessage.id);
      targetMessages = activeThread.messages.slice(0, msgIndex);
    } else {
      targetMessages = activeThread.messages;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text.trim(),
      timestamp: getTimestamp(),
    };

    // Optimistic update
    updateThread(activeThread.id, thread => ({
      ...thread,
      title: targetMessages.length === 0 ? text.slice(0, 40) || thread.title : thread.title,
      messages: [...targetMessages, userMessage],
      updatedAt: getTimestamp(),
    }));

    setIsLoading(true);
    messageStartTimeRef.current = getTimestamp();
    firstTokenTimeRef.current = null;

    try {
      // Create abort controller for this request
      abortControllerRef.current = new AbortController();
      
      const response = await apiClient.sendMessage({
        model: selectedModel,
        messages: [...targetMessages, userMessage],
        tools: selectedTools,
      }, abortControllerRef.current.signal);

      const contentType = response.headers.get('content-type') || '';
      
      if (contentType.includes('text/plain')) {
        await handleStreamResponse(response, userMessage.id);
      } else {
        await handleJsonResponse(response);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        // Request was cancelled
        return;
      }
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, something went wrong.',
        model: selectedModel,
        timestamp: getTimestamp(),
      };

      updateThread(activeThread.id, thread => ({
        ...thread,
        messages: [...thread.messages, errorMessage],
        updatedAt: getTimestamp(),
      }));
    } finally {
      setIsLoading(false);
      messageStartTimeRef.current = null;
      firstTokenTimeRef.current = null;
      abortControllerRef.current = null;
    }
  }, [activeThread, selectedModel, selectedTools, updateThread]);

  const handleStreamResponse = async (response: Response, userMessageId: string) => {
    if (!activeThread) return;

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    
    if (!reader) return;

    let accumulated = '';
    const streamMessageId = `stream-${userMessageId}`;
    
    // Add initial empty assistant message
    const initialMessage: ChatMessage = {
      id: streamMessageId,
      role: 'assistant',
      content: '',
      model: selectedModel,
      timestamp: getTimestamp(),
    };

    updateThread(activeThread.id, thread => ({
      ...thread,
      messages: [...thread.messages, initialMessage],
      updatedAt: getTimestamp(),
    }));

    let toolCalls: any[] = [];
    let toolResults: any[] = [];
    let totalChars = 0;
    const streamStartTime = getTimestamp();
    let firstChunkTime: number | null = null;

    try {
      let lastUpdateTime = streamStartTime;
      const updateThrottle = 100; // Update every 100ms for natural streaming speed
      let updateTimeout: NodeJS.Timeout | null = null;

      const scheduleUpdate = (cleanContent: string, toolCalls: any[], toolResults: any[], ttft?: number, tokensPerSecond?: number, totalTokens?: number) => {
        if (updateTimeout) return;
        
        updateTimeout = setTimeout(() => {
          updateThread(activeThread.id, thread => ({
            ...thread,
            messages: thread.messages.map(m =>
              m.id === streamMessageId
                ? {
                    ...m,
                    content: cleanContent,
                    toolCalls,
                    toolResults,
                    timeToFirstToken: ttft,
                    tokensPerSecond: tokensPerSecond > 0 ? tokensPerSecond : undefined,
                    totalTokens: totalTokens > 0 ? totalTokens : undefined,
                  }
                : m
            ),
            updatedAt: getTimestamp(),
          }));
          updateTimeout = null;
        }, 50);
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;

        if (!firstChunkTime && chunk.trim().length > 0) {
          firstChunkTime = getTimestamp();
        }

        totalChars += chunk.length;

        // Parse tool data
        const { cleanContent, newToolCalls, newToolResults } = parseToolData(accumulated, toolCalls, toolResults);
        toolCalls = newToolCalls;
        toolResults = newToolResults;

        // Calculate metrics
        const currentTime = getTimestamp();
        const elapsedTime = (currentTime - streamStartTime) / 1000;
        const estimatedTokens = Math.ceil(cleanContent.length / 3.5);
        const tokensPerSecond = estimatedTokens > 0 && elapsedTime > 0.1 ? estimatedTokens / elapsedTime : 0;
        const ttft = firstChunkTime && messageStartTimeRef.current ? firstChunkTime - messageStartTimeRef.current : undefined;

        // Natural streaming updates
        if (currentTime - lastUpdateTime >= updateThrottle || done) {
          lastUpdateTime = currentTime;
          scheduleUpdate(cleanContent, toolCalls, toolResults, ttft, tokensPerSecond, estimatedTokens);
        }
      }

      // Cleanup
      if (updateTimeout) {
        clearTimeout(updateTimeout);
      }
    } catch (error) {
      // Handle streaming error
      const errorMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Sorry, streaming failed.',
        model: selectedModel,
        timestamp: getTimestamp(),
      };

      updateThread(activeThread.id, thread => ({
        ...thread,
        messages: thread.messages.map(m => m.id === streamMessageId ? errorMessage : m),
        updatedAt: getTimestamp(),
      }));
    }
  };

  const handleJsonResponse = async (response: Response) => {
    if (!activeThread) return;

    const data = await response.json();
    const assistantMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: String(data.content ?? ''),
      model: selectedModel,
      timestamp: getTimestamp(),
      timeToFirstToken: firstTokenTimeRef.current || undefined,
    };

    updateThread(activeThread.id, thread => ({
      ...thread,
      messages: [...thread.messages, assistantMessage],
      updatedAt: getTimestamp(),
    }));
  };

  const parseToolData = (content: string, existingCalls: any[], existingResults: any[]) => {
    let cleanContent = content;
    const newToolCalls = [...existingCalls];
    const newToolResults = [...existingResults];

    // Extract tool calls
    const toolCallMatches = cleanContent.matchAll(/__TOOL_CALL__(.*?)__TOOL_CALL__/g);
    for (const match of toolCallMatches) {
      try {
        const toolCall = JSON.parse(match[1]);
        if (!newToolCalls.find(tc => tc.toolCallId === toolCall.toolCallId)) {
          newToolCalls.push(toolCall);
        }
        cleanContent = cleanContent.replace(match[0], '');
      } catch {
        // Ignore parsing errors
      }
    }

    // Extract tool results
    const toolResultMatches = cleanContent.matchAll(/__TOOL_RESULT__(.*?)__TOOL_RESULT__/g);
    for (const match of toolResultMatches) {
      try {
        const toolResult = JSON.parse(match[1]);
        if (!newToolResults.find(tr => tr.toolCallId === toolResult.toolCallId)) {
          newToolResults.push(toolResult);
        }
        cleanContent = cleanContent.replace(match[0], '');
      } catch {
        // Ignore parsing errors
      }
    }

    return {
      cleanContent: cleanContent.trim(),
      newToolCalls,
      newToolResults,
    };
  };

  const createNewThread = useCallback(() => {
    const newThread: Thread = {
      id: crypto.randomUUID(),
      title: 'New Chat',
      messages: [],
      createdAt: getTimestamp(),
      updatedAt: getTimestamp(),
    };

    setThreads(prev => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
  }, []);

  const setActiveThread = useCallback((threadId: string) => {
    setActiveThreadId(threadId);
  }, []);

  const setSelectedModel = useCallback((model: string) => {
    setSelectedModelState(model);
  }, []);

  const setSelectedTools = useCallback((tools: string[]) => {
    setSelectedToolsState(tools);
  }, []);

  const retryMessage = useCallback(async (message: ChatMessage) => {
    if (message.role === 'user') {
      await sendMessage(message.content, message);
    }
  }, [sendMessage]);

  const branchFromMessage = useCallback((message: ChatMessage, newModel?: string) => {
    if (!activeThread) return;

    const messageIndex = activeThread.messages.findIndex(m => m.id === message.id);
    const messagesUpToPoint = activeThread.messages.slice(0, messageIndex + 1);

    const newThread: Thread = {
      id: crypto.randomUUID(),
      title: `${activeThread.title} (Branch)`,
      messages: messagesUpToPoint,
      createdAt: getTimestamp(),
      updatedAt: getTimestamp(),
    };

    setThreads(prev => [newThread, ...prev]);
    setActiveThreadId(newThread.id);

    if (newModel) {
      setSelectedModelState(newModel);
    }
  }, [activeThread]);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsLoading(false);
    }
  }, []);

  const deleteThread = useCallback((threadId: string) => {
    setThreads(prev => {
      const updatedThreads = prev.filter(thread => thread.id !== threadId);
      
      // If we're deleting the active thread, switch to another one
      if (threadId === activeThreadId) {
        const remainingThreads = updatedThreads;
        if (remainingThreads.length > 0) {
          setActiveThreadId(remainingThreads[0].id);
        } else {
          // Create a new thread if no threads remain
          const newThread: Thread = {
            id: crypto.randomUUID(),
            title: 'New Chat',
            messages: [],
            createdAt: getTimestamp(),
            updatedAt: getTimestamp(),
          };
          setActiveThreadId(newThread.id);
          return [newThread];
        }
      }
      
      return updatedThreads;
    });
    
    // Also delete from storage
    storageService.deleteThread(threadId);
  }, [activeThreadId]);

  return {
    threads,
    activeThread,
    selectedModel,
    selectedTools,
    isLoading,
    sendMessage,
    stopGeneration,
    createNewThread,
    setActiveThread,
    setSelectedModel,
    setSelectedTools,
    retryMessage,
    branchFromMessage,
    deleteThread,
  };
}