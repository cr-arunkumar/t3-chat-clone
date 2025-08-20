import { Composio } from "@composio/core";
import { VercelProvider } from "@composio/vercel";

// Composio service following Single Responsibility Principle
export class ComposioService {
  private composio: Composio<any> | null = null;

  constructor() {
    if (process.env.COMPOSIO_API_KEY) {
      this.composio = new Composio({
        apiKey: process.env.COMPOSIO_API_KEY,
        provider: new VercelProvider(),
      });
    }
  }

  isAvailable(): boolean {
    return this.composio !== null;
  }

  async getTools(
    userId: string,
    toolSlugs: string[]
  ): Promise<Record<string, any>> {
    if (!this.composio || toolSlugs.length === 0) {
      return {};
    }

    try {
      return await this.composio.tools.get(userId, {
        tools: toolSlugs,
      });
    } catch (error) {
      console.error("Failed to get Composio tools:", error);
      return {};
    }
  }

  async getToolkits(category?: string, limit: number = 20): Promise<any> {
    if (!this.composio) {
      throw new Error("Composio service not available");
    }

    const url = new URL("https://backend.composio.dev/api/v3/toolkits");
    if (category) url.searchParams.append("category", category);
    url.searchParams.append("limit", limit.toString());
    url.searchParams.append("sort_by", "usage");

    const response = await fetch(url.toString(), {
      headers: {
        "x-api-key": process.env.COMPOSIO_API_KEY!,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch toolkits: ${response.status}`);
    }

    return response.json();
  }

  async getToolkitTools(slug: string): Promise<any> {
    if (!this.composio) {
      throw new Error("Composio service not available");
    }

    const response = await fetch(
      `https://backend.composio.dev/api/v3/toolkits/${slug}/tools`,
      {
        headers: {
          "x-api-key": process.env.COMPOSIO_API_KEY!,
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch toolkit tools: ${response.status}`);
    }

    return response.json();
  }
}

// Singleton instance
export const composioService = new ComposioService();
