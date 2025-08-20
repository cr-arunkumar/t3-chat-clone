import { ChatRequest, Toolkit, Tool } from '@/types';

// API client following Single Responsibility Principle
export class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = '/api') {
    this.baseUrl = baseUrl;
  }

  // Chat API
  async sendMessage(request: ChatRequest, signal?: AbortSignal): Promise<Response> {
    const response = await fetch(`${this.baseUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Chat API error: ${response.status}`);
    }

    return response;
  }

  // Toolkits API
  async getToolkits(category?: string, limit: number = 20): Promise<{ items: Toolkit[] }> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    params.append('limit', limit.toString());

    const response = await fetch(`${this.baseUrl}/toolkits?${params}`);
    
    if (!response.ok) {
      throw new Error(`Toolkits API error: ${response.status}`);
    }

    return response.json();
  }

  async getToolkitTools(slug: string): Promise<{ items: Tool[] }> {
    const response = await fetch(`${this.baseUrl}/toolkits/${slug}/tools`);
    
    if (!response.ok) {
      throw new Error(`Toolkit tools API error: ${response.status}`);
    }

    return response.json();
  }
}

// Singleton instance
export const apiClient = new ApiClient();