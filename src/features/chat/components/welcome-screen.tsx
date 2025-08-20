'use client';

import React, { useState } from 'react';
import { Category } from '@/types';
import { IconPlusSparkles, IconGlobe, IconCode, IconHat } from '@/components/ui/icons';
import { CATEGORY_PROMPTS } from '@/config/models';

interface WelcomeScreenProps {
  onSuggestionClick: (prompt: string) => Promise<void>;
}

const categoryIcons: Record<Category, React.ReactNode> = {
  create: <IconPlusSparkles />,
  explore: <IconGlobe />,
  code: <IconCode />,
  learn: <IconHat />,
};

const categoryLabels: Record<Category, string> = {
  create: 'Create',
  explore: 'Explore',
  code: 'Code',
  learn: 'Learn',
};

function ChipButton({ 
  icon, 
  label, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  onClick: () => void;
}) {
  return (
    <button 
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-rose-200/60 bg-white/70 px-4 py-2 text-sm font-medium text-rose-900 shadow-sm backdrop-blur transition hover:bg-white"
    >
      <span className="text-rose-500">{icon}</span>
      {label}
    </button>
  );
}

export function WelcomeScreen({ onSuggestionClick }: WelcomeScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category>('create');

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
      {/* Welcome Message */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-[#aa4673] to-[#ca0277] bg-clip-text text-transparent">
          Welcome to T3Chat
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl">
          Your AI-powered assistant with access to powerful tools and integrations. 
          Choose a category below to get started with suggested prompts.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-3">
        {(Object.keys(categoryLabels) as Category[]).map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all ${
              selectedCategory === category
                ? 'bg-gradient-to-r from-[#aa4673] to-[#ca0277] text-white shadow-lg'
                : 'border border-rose-200/60 bg-white/70 text-rose-900 hover:bg-white'
            }`}
          >
            <span className={selectedCategory === category ? 'text-white' : 'text-rose-500'}>
              {categoryIcons[category]}
            </span>
            {categoryLabels[category]}
          </button>
        ))}
      </div>

      {/* Suggestion Prompts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl w-full">
        {CATEGORY_PROMPTS[selectedCategory].map((prompt, index) => (
          <ChipButton
            key={index}
            icon={categoryIcons[selectedCategory]}
            label={prompt}
            onClick={() => onSuggestionClick(prompt)}
          />
        ))}
      </div>

      {/* Additional Info */}
      <div className="text-sm text-gray-500 max-w-2xl">
        <p>
          You can also type your own message or upload files to get started. 
          Use the tools button to enable integrations with external services.
        </p>
      </div>
    </div>
  );
}