'use client';

import React, { useState, useEffect } from 'react';
import { Toolkit, Tool } from '@/types';
import { apiClient } from '@/lib/api-client';

interface ToolsModalProps {
  selectedTools: string[];
  onToolsChange: (tools: string[]) => void;
  onClose: () => void;
}

export function ToolsModal({ selectedTools, onToolsChange, onClose }: ToolsModalProps) {
  const [toolkits, setToolkits] = useState<Toolkit[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedToolkit, setExpandedToolkit] = useState<string | null>(null);

  useEffect(() => {
    async function fetchToolkits() {
      try {
        const data = await apiClient.getToolkits();
        setToolkits(data.items || []);
      } catch (error) {
        console.error('Failed to fetch toolkits:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchToolkits();
  }, []);

  const toggleTool = (toolSlug: string) => {
    if (selectedTools.includes(toolSlug)) {
      onToolsChange(selectedTools.filter(t => t !== toolSlug));
    } else {
      onToolsChange([...selectedTools, toolSlug]);
    }
  };

  const expandToolkit = async (toolkit: Toolkit) => {
    if (expandedToolkit === toolkit.slug) {
      setExpandedToolkit(null);
      return;
    }

    if (!toolkit.tools) {
      try {
        const data = await apiClient.getToolkitTools(toolkit.slug);
        toolkit.tools = data.items || [];
        setToolkits([...toolkits]);
      } catch (error) {
        console.error('Failed to fetch toolkit tools:', error);
      }
    }
    
    setExpandedToolkit(toolkit.slug);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Select Tools</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#aa4673]"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {toolkits.map((toolkit) => (
                <div key={toolkit.slug} className="border border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => expandToolkit(toolkit)}
                    className="w-full p-4 text-left hover:bg-gray-50 flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      {toolkit.meta.logo && (
                        <img src={toolkit.meta.logo} alt={toolkit.name} className="w-8 h-8" />
                      )}
                      <div>
                        <h3 className="font-medium text-gray-900">{toolkit.name}</h3>
                        <p className="text-sm text-gray-500">{toolkit.meta.description}</p>
                        <p className="text-xs text-gray-400">{toolkit.meta.tools_count} tools</p>
                      </div>
                    </div>
                    <div className="text-gray-400">
                      {expandedToolkit === toolkit.slug ? '−' : '+'}
                    </div>
                  </button>
                  
                  {expandedToolkit === toolkit.slug && toolkit.tools && (
                    <div className="border-t border-gray-200 bg-gray-50">
                      <div className="p-4 space-y-2">
                        {toolkit.tools.map((tool) => (
                          <label 
                            key={tool.slug || tool.name} 
                            className="flex items-start space-x-3 p-2 hover:bg-white rounded cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={selectedTools.includes(tool.slug || tool.name)}
                              onChange={() => toggleTool(tool.slug || tool.name)}
                              className="mt-1 text-[#aa4673] focus:ring-[#aa4673]"
                            />
                            <div className="flex-1">
                              <div className="font-medium text-sm text-gray-900">
                                {tool.displayName || tool.name}
                              </div>
                              <div className="text-xs text-gray-500">{tool.description}</div>
                              <div className="text-xs text-gray-400 font-mono">
                                {tool.slug || tool.name}
                              </div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200">
          <div className="text-sm text-gray-600">
            {selectedTools.length} tool{selectedTools.length !== 1 ? 's' : ''} selected
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gradient-to-r from-[#aa4673] to-[#ca0277] text-white rounded-lg hover:from-[#9a3f66] hover:to-[#b8026b] transition-all"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}