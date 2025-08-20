"use client";

import { IconChevronDown } from "@/components/ui/icons";
import { MODEL_CONFIGS } from "@/config/models";
import React, { useState, useRef, useEffect } from "react";

interface ModelSelectorProps {
  selectedModel: string;
  onModelSelect: (model: string) => void;
}

export function ModelSelector({
  selectedModel,
  onModelSelect,
}: ModelSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);

  const filteredModels = MODEL_CONFIGS.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleModelSelect = (modelId: string) => {
    onModelSelect(modelId);
    setIsOpen(false);
    setSearchQuery("");
  };

  const selectedModelConfig = MODEL_CONFIGS.find((m) => m.id === selectedModel);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full ${
              selectedModelConfig?.provider === "openai"
                ? "bg-green-500"
                : selectedModelConfig?.provider === "anthropic"
                ? "bg-orange-500"
                : selectedModelConfig?.provider === "google"
                ? "bg-blue-500"
                : selectedModelConfig?.provider === "groq"
                ? "bg-purple-500"
                : "bg-gray-500"
            }`}
          />
          <span className="text-sm font-medium text-gray-900">
            {selectedModelConfig?.name || selectedModel}
          </span>
        </div>
        <IconChevronDown />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
          <div className="p-3 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#aa4673] focus:border-transparent"
            />
          </div>

          <div className="max-h-80 overflow-y-auto">
            {filteredModels.length === 0 ? (
              <div className="p-4 text-center text-gray-500 text-sm">
                No models found
              </div>
            ) : (
              <div className="py-2">
                {filteredModels.map((model) => (
                  <button
                    key={model.id}
                    onClick={() => handleModelSelect(model.id)}
                    className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                      model.id === selectedModel ? "bg-[#aa4673]/10" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          model.provider === "openai"
                            ? "bg-green-500"
                            : model.provider === "anthropic"
                            ? "bg-orange-500"
                            : model.provider === "google"
                            ? "bg-blue-500"
                            : model.provider === "groq"
                            ? "bg-purple-500"
                            : "bg-gray-500"
                        }`}
                      />
                      <div>
                        <div className="font-medium text-gray-900 text-sm">
                          {model.name}
                        </div>
                        <div className="text-xs text-gray-500 capitalize">
                          {model.provider}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
