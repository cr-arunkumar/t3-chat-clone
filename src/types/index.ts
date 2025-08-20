// Core domain types
export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  model?: string;
  tokensPerSecond?: number;
  totalTokens?: number;
  timeToFirstToken?: number;
  timestamp?: number;
}

export interface Thread {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export interface ToolCall {
  type: 'tool-call';
  toolName: string;
  toolCallId: string;
  args: Record<string, any>;
}

export interface ToolResult {
  type: 'tool-result';
  toolCallId: string;
  toolName: string;
  result: Record<string, any>;
}

export interface Toolkit {
  slug: string;
  name: string;
  meta: {
    description: string;
    logo: string;
    tools_count: number;
    categories: Array<{ id: string; name: string }>;
  };
  tools?: Tool[];
}

export interface Tool {
  name: string;
  slug: string;
  description: string;
  displayName: string;
}

export type ModelProvider = "openai" | "anthropic" | "google" | "groq";

export interface ModelConfig {
  id: string;
  name: string;
  provider: ModelProvider;
  apiKey?: string;
}

export type Category = "create" | "explore" | "code" | "learn";

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  tools?: string[];
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  name: string;
  size: number;
  type: string;
  content?: string;
}