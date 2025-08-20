import { ModelConfig } from '@/types';

export const MODEL_CONFIGS: ModelConfig[] = [
  // OpenAI models (2025)
  { id: "o3", name: "o3", provider: "openai" },
  { id: "o4-mini", name: "o4-mini", provider: "openai" },
  { id: "gpt-5", name: "gpt-5", provider: "openai" },
  { id: "gpt-5-mini", name: "gpt-5-mini", provider: "openai" },
  { id: "gpt-5-nano", name: "gpt-5-nano", provider: "openai" },
  { id: "GPT-4.1", name: "GPT-4.1", provider: "openai" },
  { id: "GPT-4.1 Mini", name: "GPT-4.1 Mini", provider: "openai" },
  
  // Anthropic models (2025)
  { id: "Claude 4 Opus", name: "Claude 4 Opus", provider: "anthropic" },
  { id: "Claude 4 Sonnet", name: "Claude 4 Sonnet", provider: "anthropic" },
  { id: "Claude 3.5 Sonnet", name: "Claude 3.5 Sonnet", provider: "anthropic" },
  { id: "Claude 3.5 Haiku", name: "Claude 3.5 Haiku", provider: "anthropic" },
  
  // Google models (2025)
  { id: "Gemini 2.5 Pro", name: "Gemini 2.5 Pro", provider: "google" },
  { id: "Gemini 2.5 Flash", name: "Gemini 2.5 Flash", provider: "google" },
  { id: "Gemini 2.0 Flash", name: "Gemini 2.0 Flash", provider: "google" },
  { id: "Gemini 2.0 Flash Thinking", name: "Gemini 2.0 Flash Thinking", provider: "google" },
  
  // Groq models (2025)
  { id: "DeepSeek R1 Llama 70B", name: "DeepSeek R1 Llama 70B", provider: "groq" },
  { id: "Llama 3.3 70B", name: "Llama 3.3 70B", provider: "groq" },
];

export const DEFAULT_MODEL = "gpt-5-mini";

export const CATEGORY_PROMPTS = {
  create: [
    "Write a short story about time travel",
    "Design a logo concept for a tech startup",
    "Create a social media campaign for sustainability",
    "Generate ideas for a mobile app"
  ],
  explore: [
    "What are the latest developments in quantum computing?",
    "Explain the James Webb Space Telescope discoveries",
    "How do neural networks actually work?",
    "What's happening with climate change research?"
  ],
  code: [
    "Build a React component for a todo list",
    "Write a Python script to analyze CSV data",
    "Create a REST API endpoint with authentication",
    "Debug this JavaScript async function"
  ],
  learn: [
    "Teach me about machine learning fundamentals",
    "Explain blockchain technology simply",
    "How do I get started with data science?",
    "What are the basics of cybersecurity?"
  ]
} as const;