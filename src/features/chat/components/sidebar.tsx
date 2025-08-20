'use client';

import React from 'react';
import { Thread } from '@/types';
import { IconPlus, IconHamburger, IconTrash } from '@/components/ui/icons';

interface SidebarProps {
  threads: Thread[];
  activeThreadId: string;
  onThreadSelect: (threadId: string) => void;
  onNewThread: () => void;
  onDeleteThread: (threadId: string) => void;
}

export function Sidebar({ threads, activeThreadId, onThreadSelect, onNewThread, onDeleteThread }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24 * 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  if (isCollapsed) {
    return (
      <div className="w-16 bg-white/80 backdrop-blur border-r border-rose-200/60 flex flex-col items-center py-4">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IconHamburger />
        </button>
        <button
          onClick={onNewThread}
          className="mt-4 p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <IconPlus />
        </button>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white/80 backdrop-blur border-r border-rose-200/60 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-rose-200/60">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Conversations</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={onNewThread}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="New conversation"
            >
              <IconPlus />
            </button>
            <button
              onClick={() => setIsCollapsed(true)}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="Collapse sidebar"
            >
              <IconHamburger />
            </button>
          </div>
        </div>
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-y-auto">
        {threads.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <p>No conversations yet</p>
            <button
              onClick={onNewThread}
              className="mt-2 text-sm text-[#aa4673] hover:text-[#ca0277] font-medium"
            >
              Start your first chat
            </button>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {threads.map((thread) => (
              <div
                key={thread.id}
                className={`group relative rounded-lg transition-colors ${
                  thread.id === activeThreadId
                    ? 'bg-gradient-to-r from-[#aa4673]/10 to-[#ca0277]/10 border border-[#aa4673]/20'
                    : 'hover:bg-gray-100'
                }`}
              >
                <button
                  onClick={() => onThreadSelect(thread.id)}
                  className="w-full text-left p-3 rounded-lg"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">
                        {thread.title}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {thread.messages.length} message{thread.messages.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">
                      {formatDate(thread.updatedAt)}
                    </span>
                  </div>
                </button>
                
                {/* Delete button - only show on hover and if there's more than one thread */}
                {threads.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('Are you sure you want to delete this conversation?')) {
                        onDeleteThread(thread.id);
                      }
                    }}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete conversation"
                  >
                    <IconTrash />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}